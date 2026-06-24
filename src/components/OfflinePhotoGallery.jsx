import React, { useState, useEffect } from 'react';
import { WifiOff, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOfflinePhoto } from '@/lib/useOfflinePhoto';

/**
 * Exibe uma única foto offline ou online.
 * Prioridade: syncedUrl (URL real após sync) → base64 direto → IndexedDB → URL real
 * Quando o sync acontece, ouve o evento 'offline-photos-synced' e atualiza o src.
 */
function OfflinePhotoItem({ foto, onRemove }) {
  const { loadOfflineBase64 } = useOfflinePhoto();

  const getInitialSrc = () => {
    // URL real direta (não offline)
    if (foto.url && !foto.url.startsWith('offline_')) return foto.url;
    // base64 em memória (foto recém-tirada)
    if (foto.base64) return foto.base64;
    return null;
  };

  const [src, setSrc] = useState(getInitialSrc);
  const [isOffline, setIsOffline] = useState(foto.url?.startsWith('offline_'));

  useEffect(() => {
    // URL real direta
    if (foto.url && !foto.url.startsWith('offline_')) {
      setSrc(foto.url);
      setIsOffline(false);
      return;
    }

    // base64 em memória (foto recém-tirada offline)
    if (foto.base64) {
      setSrc(foto.base64);
      setIsOffline(true);
      return;
    }

    // URL offline sem base64 em memória: busca no IndexedDB
    if (foto.url?.startsWith('offline_')) {
      setIsOffline(true);
      loadOfflineBase64(foto.url).then(b64 => {
        if (b64) setSrc(b64);
      });
    }
  }, [foto.url, foto.base64]);

  // Escuta evento de sync para atualizar src com URL real
  useEffect(() => {
    if (!foto.url?.startsWith('offline_')) return;

    const handleSynced = (e) => {
      const { urlMap } = e.detail || {};
      if (urlMap && urlMap[foto.url]) {
        setSrc(urlMap[foto.url]);
        setIsOffline(false);
      }
    };

    window.addEventListener('offline-photos-synced', handleSynced);
    return () => window.removeEventListener('offline-photos-synced', handleSynced);
  }, [foto.url]);

  if (!src) return null;

  return (
    <div className="relative">
      <img
        src={src}
        className="w-full h-20 object-cover rounded"
        onError={(e) => {
          // Se URL real quebrar, tenta fallback pro base64
          if (foto.base64 && e.target.src !== foto.base64) {
            e.target.src = foto.base64;
          } else if (foto.url?.startsWith('offline_')) {
            // Tenta recarregar do IndexedDB
            loadOfflineBase64(foto.url).then(b64 => {
              if (b64) setSrc(b64);
            });
          }
        }}
      />
      {isOffline && (
        <div className="absolute bottom-0 left-0 right-0 bg-amber-500/80 text-white text-xs text-center py-0.5 rounded-b flex items-center justify-center gap-1">
          <WifiOff className="w-2.5 h-2.5" /> pendente
        </div>
      )}
      {onRemove && (
        <Button
          type="button"
          variant="destructive"
          size="icon"
          className="absolute top-1 right-1 h-5 w-5"
          onClick={onRemove}
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      )}
    </div>
  );
}

/**
 * Galeria de fotos com suporte offline.
 * Recebe um array de { url, base64, legenda } e renderiza cada foto,
 * buscando automaticamente do IndexedDB quando necessário.
 */
export default function OfflinePhotoGallery({ fotos = [], onRemove }) {
  const validFotos = fotos.filter(f => f?.url || f?.base64);
  if (validFotos.length === 0) return null;

  return (
    <div className="grid grid-cols-3 gap-2 mt-2">
      {validFotos.map((foto, index) => (
        <OfflinePhotoItem
          key={foto.url || index}
          foto={foto}
          onRemove={onRemove ? () => onRemove(index) : null}
        />
      ))}
    </div>
  );
}