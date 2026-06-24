import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Hook de auto-save para formulários offline.
 * Salva o rascunho no localStorage automaticamente a cada mudança (sem base64).
 * Restaura o rascunho ao reabrir a página.
 * Escuta o evento 'offline-photos-synced' para atualizar URLs temporárias
 * de fotos offline assim que o upload real for concluído.
 */
export function useFormDraft(draftKey, initialData) {
  const STORAGE_KEY = `draft_${draftKey}`;

  const loadDraft = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const saved = loadDraft();
  const [formData, setFormDataState] = useState(saved?.data ?? initialData);
  const [draftSavedAt, setDraftSavedAt] = useState(saved?.savedAt ?? null);
  const [hasDraft] = useState(() => !!saved?.data);
  const debounceTimer = useRef(null);

  // Remove campos base64 antes de salvar no localStorage (ficam no IndexedDB via useOfflinePhoto)
  const stripBase64ForStorage = (data) => {
    try {
      return JSON.parse(JSON.stringify(data, (k, v) => {
        if (k === 'base64' && typeof v === 'string' && v.startsWith('data:')) return undefined;
        return v;
      }));
    } catch {
      return data;
    }
  };

  // Salva no localStorage com debounce de 500ms
  const setFormData = useCallback((updaterOrValue) => {
    setFormDataState(prev => {
      const next = typeof updaterOrValue === 'function' ? updaterOrValue(prev) : updaterOrValue;

      clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        const savedAt = new Date().toISOString();
        const dataToStore = stripBase64ForStorage(next);
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: dataToStore, savedAt }));
        setDraftSavedAt(savedAt);
      }, 500);

      return next;
    });
  }, [STORAGE_KEY]);

  // Substitui todas as ocorrências de offline_xxx por URL real no state atual
  const replaceOfflineUrlsInData = (data, urlMap) => {
    if (!data || typeof data !== 'object') return data;
    const str = JSON.stringify(data);
    let patched = str;
    for (const [tempId, realUrl] of Object.entries(urlMap)) {
      patched = patched.split(tempId).join(realUrl);
    }
    return JSON.parse(patched);
  };

  // Escuta o evento de sincronização de fotos offline.
  // Aplica o urlMap DIRETAMENTE no state React atual.
  useEffect(() => {
    const handlePhotosSynced = (e) => {
      clearTimeout(debounceTimer.current);
      const urlMap = e.detail?.urlMap || {};
      if (Object.keys(urlMap).length === 0) return;

      setFormDataState(prev => {
        const updated = replaceOfflineUrlsInData(prev, urlMap);
        const savedAt = new Date().toISOString();
        const dataToStore = stripBase64ForStorage(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: dataToStore, savedAt }));
        setDraftSavedAt(savedAt);
        return updated;
      });
    };

    window.addEventListener('offline-photos-synced', handlePhotosSynced);
    return () => window.removeEventListener('offline-photos-synced', handlePhotosSynced);
  }, [STORAGE_KEY]);

  const clearDraft = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setDraftSavedAt(null);
  }, [STORAGE_KEY]);

  useEffect(() => {
    return () => clearTimeout(debounceTimer.current);
  }, []);

  return { formData, setFormData, clearDraft, hasDraft, draftSavedAt };
}