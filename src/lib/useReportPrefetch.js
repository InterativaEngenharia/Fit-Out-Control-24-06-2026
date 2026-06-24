import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';

/**
 * Prefetches report data into the SW cache so reports are available offline.
 * Call this hook on pages where the user can navigate to reports (e.g. Empreendimento, Dashboard).
 * 
 * @param {string} empreendimentoId - Optional: prefetch data for a specific empreendimento
 */
export function useReportPrefetch(empreendimentoId = null) {
  useEffect(() => {
    if (!navigator.onLine) return;
    if (!('serviceWorker' in navigator)) return;

    const prefetch = async () => {
      try {
        // Entities to prefetch
        const fetches = [
          base44.entities.Empreendimento.list(),
          base44.entities.UnidadeEmpreendimento.list(),
        ];

        if (empreendimentoId) {
          fetches.push(
            base44.entities.RespostaVistoria.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.NaoConformidade.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.AtaReuniao.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.DiarioDeObra.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.AprovacaoAmostra.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.RelatorioSemanal.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.RelatorioPrimeirosServicos.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.InspecaoHidrantes.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.InspecaoSprinklers.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.InspecaoAlarmeIncendio.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.InspecaoArCondicionado.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.InspecaoControleAcesso.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.InspecaoCFTV.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.InspecaoSDAI.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.InspecaoEletrica.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.InspecaoGas.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.InspecaoHidraulica.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.RDO.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.ListaDocumentosReport.filter({ id_empreendimento: empreendimentoId }),
            base44.entities.VistoriaTerminalidade.filter({ id_empreendimento: empreendimentoId }),
          );
        }

        // Run all fetches in parallel - the SW cache intercepts and stores responses
        await Promise.allSettled(fetches);
        console.log('[PWA] Report data prefetched for offline use');
      } catch (err) {
        console.warn('[PWA] Prefetch error:', err);
      }
    };

    // Delay to avoid competing with page load
    const timer = setTimeout(prefetch, 3000);
    return () => clearTimeout(timer);
  }, [empreendimentoId]);
}