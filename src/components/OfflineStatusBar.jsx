import React, { useState } from 'react';
import { useOffline } from '@/lib/OfflineSyncContext';
import { WifiOff, Wifi, RefreshCw, AlertTriangle, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

export default function OfflineStatusBar() {
  const {
    isOnline,
    pendingCount,
    conflictCount,
    isSyncing,
    syncResult,
    conflicts,
    resolveConflict,
    syncQueue,
  } = useOffline();

  const [showConflicts, setShowConflicts] = useState(false);

  // Don't show bar if everything is fine
  if (isOnline && pendingCount === 0 && conflictCount === 0 && !isSyncing && !syncResult) {
    return null;
  }

  return (
    <>
      {/* Status Bar */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-2 text-sm font-medium shadow-lg transition-all print:hidden ${
          !isOnline
            ? 'bg-red-600 text-white'
            : isSyncing
            ? 'bg-blue-600 text-white'
            : conflictCount > 0
            ? 'bg-yellow-500 text-white'
            : syncResult
            ? 'bg-green-600 text-white'
            : 'bg-orange-500 text-white'
        }`}
      >
        <div className="flex items-center gap-2">
          {!isOnline ? (
            <>
              <WifiOff className="w-4 h-4" />
              <span>Modo Offline — {pendingCount > 0 ? `${pendingCount} operação(ões) pendentes` : 'Dados em cache disponíveis'}</span>
            </>
          ) : isSyncing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Sincronizando dados offline...</span>
            </>
          ) : conflictCount > 0 ? (
            <>
              <AlertTriangle className="w-4 h-4" />
              <span>{conflictCount} conflito(s) detectado(s) — ação necessária</span>
            </>
          ) : syncResult ? (
            <>
              <Check className="w-4 h-4" />
              <span>
                Sincronização concluída: {syncResult.success} ok
                {syncResult.failed > 0 ? `, ${syncResult.failed} com erro` : ''}
                {syncResult.conflicts > 0 ? `, ${syncResult.conflicts} conflito(s)` : ''}
              </span>
            </>
          ) : (
            <>
              <Wifi className="w-4 h-4" />
              <span>{pendingCount} operação(ões) aguardando sincronização</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {conflictCount > 0 && (
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs border-white text-white hover:bg-white/20"
              onClick={() => setShowConflicts(true)}
            >
              Resolver Conflitos
            </Button>
          )}
          {isOnline && pendingCount > 0 && !isSyncing && (
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs border-white text-white hover:bg-white/20"
              onClick={syncQueue}
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              Sincronizar Agora
            </Button>
          )}
        </div>
      </div>

      {/* Conflict Resolution Dialog */}
      <Dialog open={showConflicts} onOpenChange={setShowConflicts}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-yellow-600">
              <AlertTriangle className="w-5 h-5" />
              Conflitos de Sincronização
            </DialogTitle>
          </DialogHeader>

          <p className="text-sm text-gray-600 mb-4">
            Os registros abaixo foram editados offline e também foram alterados no servidor enquanto você estava desconectado.
            Escolha qual versão manter para cada um.
          </p>

          <div className="space-y-4">
            {conflicts.map((conflict) => (
              <div key={conflict.id} className="border rounded-lg p-4 bg-gray-50">
                <div className="mb-3">
                  <span className="text-xs font-semibold text-gray-500 uppercase">
                    {conflict.op.entity} — editado em {new Date(conflict.op.timestamp).toLocaleString('pt-BR')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="border rounded p-3 bg-blue-50 border-blue-200">
                    <p className="text-xs font-bold text-blue-700 mb-2">📱 Versão Local (Offline)</p>
                    <pre className="text-xs text-gray-700 whitespace-pre-wrap overflow-auto max-h-32">
                      {JSON.stringify(conflict.localData, null, 2)}
                    </pre>
                  </div>
                  <div className="border rounded p-3 bg-green-50 border-green-200">
                    <p className="text-xs font-bold text-green-700 mb-2">☁️ Versão Servidor (Online)</p>
                    <pre className="text-xs text-gray-700 whitespace-pre-wrap overflow-auto max-h-32">
                      {JSON.stringify(conflict.serverRecord, null, 2)}
                    </pre>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 border-blue-400 text-blue-700 hover:bg-blue-50"
                    onClick={() => resolveConflict(conflict.id, 'local')}
                  >
                    Manter Versão Local
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 border-green-400 text-green-700 hover:bg-green-50"
                    onClick={() => resolveConflict(conflict.id, 'server')}
                  >
                    Manter Versão Servidor
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConflicts(false)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}