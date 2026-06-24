import React from 'react';
import { Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/**
 * Banner exibido quando há um rascunho salvo localmente.
 */
export default function DraftBanner({ draftSavedAt, hasDraft, onClearDraft }) {
  if (!draftSavedAt && !hasDraft) return null;

  const timeStr = draftSavedAt
    ? format(new Date(draftSavedAt), "dd/MM/yyyy 'às' HH:mm:ss", { locale: ptBR })
    : null;

  return (
    <div className="flex items-center justify-between bg-amber-50 border border-amber-300 rounded-lg px-4 py-2 mb-4 text-sm text-amber-800">
      <div className="flex items-center gap-2">
        <Save className="w-4 h-4 text-amber-600" />
        <span>
          {hasDraft && !draftSavedAt
            ? '📋 Rascunho restaurado automaticamente.'
            : `💾 Rascunho salvo automaticamente${timeStr ? ` em ${timeStr}` : ''}.`}
        </span>
      </div>
      {onClearDraft && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-amber-700 hover:text-red-600 hover:bg-red-50 h-7 text-xs"
          onClick={onClearDraft}
        >
          <Trash2 className="w-3 h-3 mr-1" />
          Descartar rascunho
        </Button>
      )}
    </div>
  );
}