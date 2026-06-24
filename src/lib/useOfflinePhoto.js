import { useState, useEffect, useCallback, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import localforage from 'localforage';
import { compressImage } from '@/utils/imageCompression';

// IndexedDB store dedicado para fotos offline (sem limite de 5MB do localStorage)
const photoStore = localforage.createInstance({ name: 'interativa_offline_photos' });

// localStorage só para metadados pequenos (lista de pendentes + mapa de URLs resolvidas)
const PENDING_PHOTOS_KEY = 'interativa_pending_photos';
const RESOLVED_URLS_KEY = 'interativa_resolved_urls';

const loadPendingPhotos = () => {
  try { return JSON.parse(localStorage.getItem(PENDING_PHOTOS_KEY) || '[]'); } catch { return []; }
};
const savePendingPhotos = (photos) => {
  localStorage.setItem(PENDING_PHOTOS_KEY, JSON.stringify(photos));
};

const loadResolvedUrls = () => {
  try { return JSON.parse(localStorage.getItem(RESOLVED_URLS_KEY) || '{}'); } catch { return {}; }
};
const saveResolvedUrls = (map) => {
  localStorage.setItem(RESOLVED_URLS_KEY, JSON.stringify(map));
};
const addResolvedUrls = (urlMap) => {
  const existing = loadResolvedUrls();
  saveResolvedUrls({ ...existing, ...urlMap });
};

// IndexedDB: salvar/carregar/remover base64 das fotos
const savePhotoData = async (id, base64) => {
  await photoStore.setItem(`photo_${id}`, base64);
};
const loadPhotoData = async (id) => {
  return await photoStore.getItem(`photo_${id}`);
};
const removePhotoData = async (id) => {
  await photoStore.removeItem(`photo_${id}`);
};

const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (err) => {
      console.error('[useOfflinePhoto] Erro ao converter arquivo:', err);
      reject(err);
    };
    reader.readAsDataURL(file);
  });

const base64ToFile = (base64, filename, mimeType) => {
  const arr = base64.split(',');
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new File([u8arr], filename, { type: mimeType });
};

/**
 * Normaliza URLs do Supabase Storage que podem vir duplicadas ou relativas.
 * Ex: /public/base44-prod/public/xxx → /public/base44-prod/xxx
 */
const normalizeUrl = (url) => {
  if (!url) return url;
  // Já é URL completa sem duplicação
  if (url.startsWith('http') && !url.includes('/public/base44-prod/public/')) return url;
  // Corrige duplicação /public/base44-prod/public/
  if (url.includes('/public/base44-prod/public/')) {
    return url.replace('/public/base44-prod/public/', '/public/base44-prod/');
  }
  return url;
};

/**
 * NÃO faz mais substituição direta no draft para evitar quebrar a UI.
 * Apenas dispara evento para que os componentes que escutam possam reagir.
 */
const notifySyncedUrls = (urlMap) => {
  window.dispatchEvent(new CustomEvent('offline-photos-synced', { detail: { urlMap } }));
};

// Resolve URLs offline_ em um objeto de dados recursivamente (para salvar no servidor)
const resolveOfflineUrlsInObject = (obj, urlMap, resolvedUrls) => {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(item => resolveOfflineUrlsInObject(item, urlMap, resolvedUrls));
  const result = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'base64') continue; // nunca salvar base64 no servidor
    if (typeof v === 'string' && v.startsWith('offline_')) {
      // Prioridade: novo urlMap → localStorage resolvedUrls → URL original
      const resolved = urlMap[v] || resolvedUrls[v];
      if (resolved) {
        console.log('[resolveOfflineUrlsInObject] Resolvido', v, '→', resolved);
        result[k] = resolved;
      } else {
        console.warn('[resolveOfflineUrlsInObject] Não resolvido:', v);
        result[k] = v; // mantém offline_ para erro posterior
      }
    } else if (typeof v === 'object' && v !== null) {
      result[k] = resolveOfflineUrlsInObject(v, urlMap, resolvedUrls);
    } else {
      result[k] = v;
    }
  }
  return result;
};

export function useOfflinePhoto() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isUploading, setIsUploading] = useState(false);
  const [pendingCount, setPendingCount] = useState(() => loadPendingPhotos().length);
  const syncTimerRef = useRef(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sync automático ao voltar online (delay de 2s para rede estabilizar)
  useEffect(() => {
    if (isOnline) {
      const pending = loadPendingPhotos();
      if (pending.length > 0) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = setTimeout(() => syncPendingPhotos(), 2000);
      }
    }
    return () => clearTimeout(syncTimerRef.current);
  }, [isOnline]);

  const uploadPhoto = useCallback(async (file) => {
    setIsUploading(true);
    try {
      const compressed = await compressImage(file, 1200, 0.7);
      const base64 = await fileToBase64(compressed);

      if (isOnline) {
        try {
          const { file_url } = await base44.integrations.Core.UploadFile({ file: compressed });
          const normalizedUrl = normalizeUrl(file_url);
          console.log('[useOfflinePhoto] uploadPhoto file_url:', file_url, '→', normalizedUrl);
          // Valida URL antes de usar
          if (normalizedUrl && normalizedUrl.startsWith('http') && !normalizedUrl.includes('undefined')) {
            return { url: normalizedUrl, isOffline: false };
          }
          console.warn('[useOfflinePhoto] URL inválida recebida, salvando offline:', file_url);
        } catch (uploadError) {
          console.warn('[useOfflinePhoto] Upload falhou, salvando offline:', uploadError?.message);
        }
      }

      // Modo offline: salva no IndexedDB e registra metadados no localStorage
      const tempId = `offline_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const entry = { id: tempId, filename: file.name, mimeType: file.type, savedAt: new Date().toISOString() };

      await savePhotoData(tempId, base64);
      // Só adiciona ao pending após confirmar save no IndexedDB
      const pending = loadPendingPhotos();
      pending.push(entry);
      savePendingPhotos(pending);
      setPendingCount(pending.length);

      return { url: tempId, isOffline: true, base64 };
    } finally {
      setIsUploading(false);
    }
  }, [isOnline]);

  const syncPendingPhotos = useCallback(async () => {
    const pending = loadPendingPhotos();
    if (pending.length === 0) return {};

    console.log('[useOfflinePhoto] Iniciando sync de', pending.length, 'foto(s)...');
    const urlMap = {};
    const stillPending = [];

    for (const entry of pending) {
      try {
        const base64 = await loadPhotoData(entry.id);
        if (!base64) {
          console.warn('[useOfflinePhoto] base64 não encontrado para', entry.id, '— removendo da fila');
          // Não tenta recuperar, remove da fila pois não tem dados para fazer upload
          continue;
        }

        console.log('[useOfflinePhoto] Fazendo upload de', entry.id, 'filename:', entry.filename, 'mimeType:', entry.mimeType);
        const file = base64ToFile(base64, entry.filename, entry.mimeType);
        const result = await base44.integrations.Core.UploadFile({ file });
        console.log('[useOfflinePhoto] Resultado completo do upload:', JSON.stringify(result));

        const file_url = result?.file_url;
        const normalizedUrl = normalizeUrl(file_url);

        console.log('[useOfflinePhoto] file_url:', file_url, '→ normalizado:', normalizedUrl);

        // Valida URL antes de aceitar
        if (!normalizedUrl || !normalizedUrl.startsWith('http') || normalizedUrl.includes('undefined')) {
          console.warn('[useOfflinePhoto] URL inválida para', entry.id, ':', normalizedUrl);
          stillPending.push(entry);
          continue;
        }

        urlMap[entry.id] = normalizedUrl;
        console.log('[useOfflinePhoto] Sync OK:', entry.id, '->', normalizedUrl);

        // Remove base64 do IndexedDB depois de 60s
        setTimeout(() => removePhotoData(entry.id), 60000);

      } catch (err) {
        console.warn('[useOfflinePhoto] Falha no sync de', entry.id, ':', err?.message);
        stillPending.push(entry);
      }
    }

    savePendingPhotos(stillPending);
    setPendingCount(stillPending.length);

    if (Object.keys(urlMap).length > 0) {
      addResolvedUrls(urlMap);
      // ✅ Não substitui no draft, só notifica para UI reagir
      notifySyncedUrls(urlMap);
    }

    return urlMap;
  }, []);

  /**
   * Resolve URL para exibição na UI.
   * Prioridade: URL real resolvida → base64 do IndexedDB (assíncrono via OfflinePhotoItem)
   * Retorna a URL real se já sincronizada, ou null para que o caller use o base64 assíncrono.
   */
  const resolveDisplayUrl = useCallback((url) => {
    if (!url) return url;
    if (!url.startsWith('offline_')) return url;

    // Verifica se já foi sincronizada
    const resolved = loadResolvedUrls();
    if (resolved[url]) return resolved[url];

    // Retorna null — o caller (OfflinePhotoGallery) carrega base64 do IndexedDB assincronamente
    return null;
  }, []);

  /**
   * Carrega base64 do IndexedDB para uma URL offline (assíncrono).
   */
  const loadOfflineBase64 = useCallback(async (url) => {
    if (!url || !url.startsWith('offline_')) return null;
    return await loadPhotoData(url);
  }, []);

  /**
   * Resolve todas as fotos pendentes MAIS data URLs comprimidas antes de salvar no servidor.
   * Lança erro 'FOTOS_PENDENTES' se ainda houver URLs offline_ não resolvidas.
   */
  const resolveDataForSave = useCallback(async (data) => {
    const pending = loadPendingPhotos();
    const urlMap = {};
    const stillPending = [];

    for (const entry of pending) {
      try {
        const base64 = await loadPhotoData(entry.id);
        if (!base64) continue;
        const file = base64ToFile(base64, entry.filename, entry.mimeType);
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        console.log('[useOfflinePhoto] resolveDataForSave file_url:', file_url);

        const normalizedUrl = normalizeUrl(file_url);

        // ✅ Valida URL
        if (!normalizedUrl || !normalizedUrl.startsWith('http') || normalizedUrl.includes('undefined')) {
          console.warn('[useOfflinePhoto] resolveDataForSave URL inválida:', file_url);
          stillPending.push(entry);
          continue;
        }

        urlMap[entry.id] = normalizedUrl;
        // ✅ Delay antes de remover base64
        setTimeout(() => removePhotoData(entry.id), 60000);

      } catch {
        stillPending.push(entry);
      }
    }

    savePendingPhotos(stillPending);
    setPendingCount(stillPending.length);

    // NOVO: Detecta e re-upload de data URLs comprimidas (data:image/jpeg;base64,...)
    const dataURLsToReupload = [];
    const findDataURLs = (obj, path = '') => {
      if (!obj || typeof obj !== 'object') return;
      if (Array.isArray(obj)) {
        obj.forEach((item, idx) => findDataURLs(item, `${path}[${idx}]`));
      } else {
        for (const [k, v] of Object.entries(obj)) {
          const newPath = path ? `${path}.${k}` : k;
          if (typeof v === 'string' && v.startsWith('data:image/')) {
            dataURLsToReupload.push({ path: newPath, dataUrl: v });
          } else if (typeof v === 'object' && v !== null) {
            findDataURLs(v, newPath);
          }
        }
      }
    };
    findDataURLs(data);

    // Re-upload cada data URL comprimida
    for (const { path, dataUrl } of dataURLsToReupload) {
      try {
        console.log('[useOfflinePhoto] Detectada data URL comprimida em', path, '— re-uploadando...');
        const blob = await fetch(dataUrl).then(res => res.blob());
        const file = new File([blob], `compressed-${Date.now()}.jpg`, { type: 'image/jpeg' });
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        const normalizedUrl = normalizeUrl(file_url);
        
        if (normalizedUrl && normalizedUrl.startsWith('http')) {
          // Substitui data URL pela URL real no objeto
          const keys = path.split('.');
          let obj = data;
          for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i].replace(/\[\d+\]/g, '');
            const match = keys[i].match(/\[(\d+)\]/);
            if (match) {
              obj = obj[key][parseInt(match[1])];
            } else {
              obj = obj[key];
            }
          }
          const lastKey = keys[keys.length - 1].replace(/\[\d+\]/g, '');
          const match = keys[keys.length - 1].match(/\[(\d+)\]/);
          if (match) {
            obj[lastKey][parseInt(match[1])] = normalizedUrl;
          } else {
            obj[lastKey] = normalizedUrl;
          }
          console.log('[useOfflinePhoto] Data URL re-uploadada:', normalizedUrl);
        }
      } catch (err) {
        console.warn('[useOfflinePhoto] Falha ao re-upload de data URL:', err?.message);
      }
    }

    if (Object.keys(urlMap).length > 0) {
      addResolvedUrls(urlMap);
      notifySyncedUrls(urlMap);
    }

    const resolvedUrls = loadResolvedUrls();
    const resolved = resolveOfflineUrlsInObject(data, urlMap, resolvedUrls);

    // Verifica se ainda existem URLs offline_ não resolvidas
    if (JSON.stringify(resolved).includes('"offline_')) {
      throw new Error('FOTOS_PENDENTES');
    }

    return resolved;
  }, []);

  return {
    uploadPhoto,
    isUploading,
    pendingCount,
    syncPendingPhotos,
    resolveDisplayUrl,
    loadOfflineBase64,
    resolveDataForSave,
    isOnline,
  };
}