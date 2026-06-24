import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { relatorioId, respostaId, tipo } = body;

    if (tipo === 'saida' && relatorioId) {
      const relatorio = await base44.asServiceRole.entities.RelatorioSaida.get(relatorioId);
      if (!relatorio) return Response.json({ error: 'Relatório não encontrado' }, { status: 404 });

      let fotosRaw = relatorio.fotos_secoes;
      if (typeof fotosRaw === 'string') { try { fotosRaw = JSON.parse(fotosRaw); } catch { fotosRaw = {}; } }

      const photos = [];
      if (typeof fotosRaw === 'object' && fotosRaw !== null) {
        Object.entries(fotosRaw).forEach(([chave, fotos]) => {
          if (Array.isArray(fotos)) {
            fotos.forEach((foto) => {
              if (foto && foto.url) photos.push({ ...foto, secao: chave });
            });
          }
        });
      }

      // Também incluir fotos das áreas de detalhamento
      let detalhamento = relatorio.detalhamento_adequacoes;
      if (typeof detalhamento === 'string') { try { detalhamento = JSON.parse(detalhamento); } catch { detalhamento = {}; } }
      if (detalhamento && typeof detalhamento === 'object') {
        Object.entries(detalhamento).forEach(([areaKey, areaData]) => {
          ['situacao_atual', 'situacao_adequada'].forEach((tipo) => {
            const d = areaData?.[tipo];
            if (d?.fotos && Array.isArray(d.fotos)) {
              d.fotos.forEach((foto) => {
                if (foto && foto.url) photos.push({ ...foto, secao: `${areaKey}_${tipo}` });
              });
            }
          });
        });
      }

      return Response.json({
        titulo: relatorio.nome_relatorio || 'Relatório de Saída',
        subtitulo: relatorio.locatario || '',
        photos
      });
    }

    if (respostaId) {
      const vistoria = await base44.asServiceRole.entities.RespostaVistoria.get(respostaId);
      if (!vistoria) return Response.json({ error: 'Vistoria não encontrada' }, { status: 404 });

      let fotosRaw = vistoria.fotos_secoes;
      if (typeof fotosRaw === 'string') { try { fotosRaw = JSON.parse(fotosRaw); } catch { fotosRaw = {}; } }

      const photos = [];
      if (typeof fotosRaw === 'object' && fotosRaw !== null) {
        Object.entries(fotosRaw).forEach(([chave, fotos]) => {
          if (Array.isArray(fotos)) {
            fotos.forEach((foto) => {
              if (foto && foto.url) photos.push({ ...foto, secao: chave });
            });
          }
        });
      }

      return Response.json({
        titulo: vistoria.nome_vistoria || 'Vistoria',
        subtitulo: '',
        photos
      });
    }

    return Response.json({ error: 'Parâmetros inválidos' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});