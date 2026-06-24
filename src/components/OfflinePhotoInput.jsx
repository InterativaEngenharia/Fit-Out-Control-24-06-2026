import React, { useState, useEffect } from 'react';
import { Loader2, WifiOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useOfflinePhoto } from '@/lib/useOfflinePhoto';

/**
 * Input de foto com suporte offline.
 * Quando offline: salva a imagem no IndexedDB (sem limite de 5MB do localStorage).
 * Quando online: faz upload normal.
 */
export default function OfflinePhotoInput({ onUpload, multiple = false, disabled = false, className = '' }) {
  const { uploadPhoto, isUploading, isOnline } = useOfflinePhoto();

  const handleChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    for (const file of files) {
      const result = await uploadPhoto(file);
      onUpload(result);
    }

    e.target.value = '';
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <Input
          type="file"
          accept="image/*"
          multiple={multiple}
          disabled={disabled || isUploading}
          onChange={handleChange}
          className={className}
        />
        {isUploading && <Loader2 className="w-4 h-4 animate-spin text-blue-500 shrink-0" />}
        {!isOnline && !isUploading && (
          <WifiOff className="w-4 h-4 text-amber-500 shrink-0" title="Offline: foto salva localmente" />
        )}
      </div>
      {!isOnline && (
        <p className="text-xs text-amber-600 flex items-center gap-1">
          <WifiOff className="w-3 h-3" />
          Sem conexão — foto salva e enviada quando voltar online.
        </p>
      )}
    </div>
  );
}

/**
 * Exibe uma foto que pode ser:
 * - URL real (https://...)
 * - base64 direto no state (data:image/...)
 * - ID offline (offline_xxx) → busca no IndexedDB
 */
export function OfflinePhoto({ url, base64, className = 'w-full h-20 object-cover rounded' }) {
  const { resolveDisplayUrl, loadOfflineBase64 } = useOfflinePhoto();
  const [src, setSrc] = useState(null);

  useEffect(() => {
    // Se já tem base64 no state local, usa direto
    if (base64) { setSrc(base64); return; }

    if (!url) { setSrc(null); return; }

    // URL real
    if (!url.startsWith('offline_')) { setSrc(url); return; }

    // Tenta mapa de resolvidos (síncrono)
    const resolved = resolveDisplayUrl(url);
    if (resolved) { setSrc(resolved); return; }

    // Busca no IndexedDB (assíncrono)
    loadOfflineBase64(url).then(b64 => {
      setSrc(b64 || null);
    });
  }, [url, base64]);

  if (!src) return null;

  return (
    <div className="relative">
      <img src={src} className={className} />
      {url?.startsWith('offline_') && (
        <div className="absolute bottom-0 left-0 right-0 bg-amber-500/80 text-white text-xs text-center py-0.5 rounded-b flex items-center justify-center gap-1">
          <WifiOff className="w-2.5 h-2.5" /> pendente
        </div>
      )}
    </div>
  );
}