/**
 * Sistema unificado de paginação para Vistoria Técnica
 *
 * Abordagem:
 * 1. Constrói blocos atômicos a partir de TODAS as seções do relatório
 * 2. Mede a altura real de cada bloco via DOM
 * 3. Distribui blocos pelas páginas respeitando o limite A4
 * 4. Previne órfãos (títulos sem conteúdo na mesma página)
 * 5. Repete cabeçalhos de tabela quando linhas continuam na próxima página
 */

// Dimensões A4 (96dpi)
const PAGE_HEIGHT_PX = 1122;
const HEADER_HEIGHT_PX = 80;
const FOOTER_HEIGHT_PX = 45;
const PAGE_PADDING_PX = 32; // p-4 top + bottom
const FOOTER_GUARD_PX = 10;
const USABLE_HEIGHT = PAGE_HEIGHT_PX - HEADER_HEIGHT_PX - FOOTER_HEIGHT_PX - PAGE_PADDING_PX - FOOTER_GUARD_PX;

// Configuração de fotos
const PHOTO_HEIGHT_PX = 120;
const PHOTO_CAPTION_PX = 14;
const PHOTO_GAP_PX = 8;
const PHOTO_ROW_HEIGHT = PHOTO_HEIGHT_PX + PHOTO_CAPTION_PX + PHOTO_GAP_PX;
const MAX_PHOTOS_PER_BLOCK = 6; // 2 linhas de 3
const MAX_PHOTOS_PER_HEADER = 6;

// Escape HTML
function escapeHtml(unsafe) {
    if (!unsafe && unsafe !== 0) return '';
    return String(unsafe)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Mede altura via DOM
function measureHeight(html) {
    if (typeof document === 'undefined' || !document.body) return null;
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.visibility = 'hidden';
    tempDiv.style.width = 'calc(210mm - 64px)';
    tempDiv.style.boxSizing = 'border-box';
    tempDiv.style.padding = '0';
    tempDiv.style.fontFamily = 'Inter, Poppins, sans-serif';
    tempDiv.style.fontSize = '12px';
    tempDiv.style.lineHeight = '1.35';
    tempDiv.innerHTML = html;
    document.body.appendChild(tempDiv);
    const height = tempDiv.offsetHeight + 6;
    document.body.removeChild(tempDiv);
    return height;
}

// Gera HTML para grid de fotos (medição)
function photoGridHtml(fotos) {
    if (!fotos || fotos.length === 0) return '';
    let html = '<div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px;">';
    fotos.forEach((foto) => {
        const legenda = foto && foto.legenda ? String(foto.legenda) : '';
        html += '<div style="text-align:center;">';
        html += `<div style="width:100%; height:${PHOTO_HEIGHT_PX}px; border:1px solid #ddd; box-sizing:border-box;"></div>`;
        if (legenda) {
            html += `<p style="font-size:9px; color:#4b5563; margin-top:2px; line-height:1.2;">${escapeHtml(legenda)}</p>`;
        }
        html += '</div>';
    });
    html += '</div>';
    return html;
}

// === BUILDERS DE BLOCOS ===

function buildDocumentacaoBlocks(relatorio, blocks) {
    const hasData = (relatorio?.lista_documentos?.length > 0) ||
        (relatorio?.normas_tecnicas?.length > 0) ||
        (relatorio?.itens_documentacao?.length > 0) ||
        (relatorio?.comentarios_documentacao?.trim());
    if (!hasData) return;

    blocks.push({ type: 'section_title', title: 'DOCUMENTAÇÃO E NORMAS', height: 44 });

    // Lista Mestra de Documentos
    if (relatorio.lista_documentos?.length > 0) {
        blocks.push({ type: 'doc_section_title', label: 'LISTA MESTRA DE DOCUMENTOS', height: 28 });
        blocks.push({ type: 'doc_table_header', tableId: 'lista_documentos', height: 28 });
        relatorio.lista_documentos.forEach((doc) => {
            const html = `<table style="width:100%; border-collapse:collapse; font-size:12px;"><tbody><tr>
                <td style="border:1px solid #000; padding:4px; text-align:center; width:40px;">${escapeHtml(doc.des || '')}</td>
                <td style="border:1px solid #000; padding:4px;">${escapeHtml(doc.descricao || '')}</td>
                <td style="border:1px solid #000; padding:4px; text-align:center; width:40px;">${escapeHtml(doc.rev || '')}</td>
                <td style="border:1px solid #000; padding:4px; text-align:center; width:60px;">${escapeHtml(doc.data || '')}</td>
            </tr></tbody></table>`;
            blocks.push({ type: 'doc_row', tableId: 'lista_documentos', data: doc, height: measureHeight(html) || 28 });
        });
    }

    // Normas Técnicas
    if (relatorio.normas_tecnicas?.length > 0) {
        blocks.push({ type: 'doc_section_title', label: 'NORMAS TÉCNICAS', height: 28 });
        blocks.push({ type: 'doc_table_header', tableId: 'normas_tecnicas', height: 28 });
        relatorio.normas_tecnicas.forEach((norma) => {
            const html = `<table style="width:100%; border-collapse:collapse; font-size:12px;"><tbody><tr>
                <td style="border:1px solid #000; padding:4px; font-weight:500; width:100px;">${escapeHtml(norma.norma || '')}</td>
                <td style="border:1px solid #000; padding:4px;">${escapeHtml(norma.descricao || '')}</td>
            </tr></tbody></table>`;
            blocks.push({ type: 'doc_row', tableId: 'normas_tecnicas', data: norma, height: measureHeight(html) || 28 });
        });
    }

    // Verificação de Documentação
    if (relatorio.itens_documentacao?.length > 0) {
        blocks.push({ type: 'doc_section_title', label: 'VERIFICAÇÃO DE DOCUMENTAÇÃO', height: 28 });
        blocks.push({ type: 'doc_table_header', tableId: 'itens_documentacao', height: 28 });
        relatorio.itens_documentacao.forEach((item) => {
            const html = `<table style="width:100%; border-collapse:collapse; font-size:12px;"><tbody><tr>
                <td style="border:1px solid #000; padding:4px;">${escapeHtml(item.descricao || '')}</td>
                <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:600; width:60px; color:${item.resultado === 'OK' ? '#16a34a' : '#dc2626'};">${escapeHtml(item.resultado || '')}</td>
                <td style="border:1px solid #000; padding:4px;">${escapeHtml(item.observacoes || '')}</td>
            </tr></tbody></table>`;
            blocks.push({ type: 'doc_row', tableId: 'itens_documentacao', data: item, height: measureHeight(html) || 28 });
        });
    }

    // Comentários
    if (relatorio.comentarios_documentacao?.trim()) {
        const text = relatorio.comentarios_documentacao;
        const html = `<div style="border:1px solid #000; padding:8px; font-size:12px; white-space:pre-wrap; word-break:break-word;"><strong>COMENTÁRIOS GERAIS</strong><br/>${escapeHtml(text)}</div>`;
        blocks.push({ type: 'doc_comments', text, height: measureHeight(html) || 60 });
    }
}

function buildLocaisBlocks(relatorio, blocks) {
    const locais = relatorio?.locais || [];
    if (locais.length === 0) return;

    blocks.push({ type: 'section_title', title: 'VISTORIA TÉCNICA – LOCAIS INSPECIONADOS', height: 44 });

    locais.forEach((local, localIdx) => {
        const allFotos = (local.fotos || []).filter(f => f && typeof f.url === 'string' && f.url.trim() !== '');
        const headerFotos = allFotos.slice(0, MAX_PHOTOS_PER_HEADER);
        const extraFotos = allFotos.slice(MAX_PHOTOS_PER_HEADER);

        // Cabeçalho do local
        let headerHtml = '<div style="border:1px solid #000; padding:8px; background:#f3f4f6; margin-bottom:4px;">';
        headerHtml += `<h2 style="font-weight:bold; font-size:14px;">${escapeHtml(local.nome_local_exibicao || local.nome_local || `Local ${localIdx + 1}`)}</h2>`;
        if (local.descricao_geral) {
            headerHtml += `<p style="font-size:12px; margin-top:4px; white-space:pre-wrap; word-break:break-word;">${escapeHtml(local.descricao_geral)}</p>`;
        }
        if (headerFotos.length > 0) {
            headerHtml += `<div style="margin-top:8px;">${photoGridHtml(headerFotos)}</div>`;
        }
        headerHtml += '</div>';

        blocks.push({
            type: 'local_header',
            local: { ...local, fotos: headerFotos },
            localIndex: localIdx,
            height: measureHeight(headerHtml) || 60,
        });

        // Fotos extras
        for (let i = 0; i < extraFotos.length; i += MAX_PHOTOS_PER_BLOCK) {
            const chunk = extraFotos.slice(i, i + MAX_PHOTOS_PER_BLOCK);
            const rows = Math.ceil(chunk.length / 3);
            blocks.push({ type: 'local_photos', fotos: chunk, height: rows * PHOTO_ROW_HEIGHT + 16 });
        }

        // Comentários gerais
        if (local.comentarios?.trim()) {
            const html = `<div style="border:1px solid #000; padding:8px; font-size:12px; white-space:pre-wrap; word-break:break-word; overflow-wrap:anywhere;"><strong>Comentários Gerais: </strong>${escapeHtml(local.comentarios)}</div>`;
            blocks.push({ type: 'local_comentario', text: local.comentarios, height: measureHeight(html) || 40 });
        }

        // Itens de inspeção
        for (const item of (local.itens_inspecao || [])) {
            if (item.tipo === 'topico') {
                blocks.push({ type: 'local_subtitulo', titulo: item.titulo || '', height: 28 });
                continue;
            }

            const statusColor = { 'OK': '#16a34a', 'PD': '#dc2626', 'SG': '#2563eb', 'N/OK': '#ea580c' }[item.resultado] || '#6b7280';
            let itemHtml = '<table style="width:100%; border-collapse:collapse; table-layout:fixed; font-size:12px;"><tbody>';
            itemHtml += '<tr>';
            itemHtml += `<td style="border:1px solid #000; padding:8px; vertical-align:top; font-weight:600; word-break:break-word; overflow-wrap:anywhere; white-space:pre-wrap;">${escapeHtml(item.descricao || '')}</td>`;
            itemHtml += `<td style="width:50px; border:1px solid #000; padding:8px; text-align:center; vertical-align:top; color:${statusColor}; font-weight:bold;">${escapeHtml(item.resultado || '')}</td>`;
            itemHtml += '</tr>';
            if (item.observacoes) {
                itemHtml += `<tr><td colspan="2" style="border:1px solid #000; padding:8px 12px; font-size:12px; background:#f9fafb; word-break:break-word; overflow-wrap:anywhere; white-space:pre-wrap;"><div style="font-weight:600; color:#6b7280; margin-bottom:4px;">Comentários:</div>${escapeHtml(item.observacoes)}</td></tr>`;
            }
            itemHtml += '</tbody></table>';

            const itemFotos = (item.fotos || []).filter(f => f && typeof f.url === 'string' && f.url.trim() !== '');

            blocks.push({ type: 'local_item', item: { ...item, fotos: [] }, height: measureHeight(itemHtml) || 40 });

            // Fotos do item
            for (let i = 0; i < itemFotos.length; i += MAX_PHOTOS_PER_BLOCK) {
                const chunk = itemFotos.slice(i, i + MAX_PHOTOS_PER_BLOCK);
                const rows = Math.ceil(chunk.length / 3);
                blocks.push({ type: 'local_photos', fotos: chunk, height: rows * PHOTO_ROW_HEIGHT + 12 });
            }
        }
    });
}

function buildQuadrosBlocks(relatorio, blocks) {
    const quadros = relatorio?.quadros_gerais || [];
    if (quadros.length === 0) return;

    blocks.push({ type: 'section_title', title: 'QUADROS GERAIS', height: 44 });

    quadros.forEach((quadro, qIdx) => {
        let headerHtml = '<div style="border:1px solid #000; padding:8px; background:#f3f4f6; margin-bottom:4px;">';
        headerHtml += `<h2 style="font-weight:bold; font-size:14px;">${escapeHtml(quadro.nome_topico || `Quadro ${qIdx + 1}`)}`;
        if (quadro.nome_local) headerHtml += ` — ${escapeHtml(quadro.nome_local)}`;
        headerHtml += '</h2>';
        if (quadro.nomenclatura) headerHtml += `<p style="font-size:12px; margin-top:2px;">${escapeHtml(quadro.nomenclatura)}</p>`;
        headerHtml += '</div>';

        blocks.push({ type: 'quadro_header', quadro, quadroIdx: qIdx, height: measureHeight(headerHtml) || 44 });

        // Itens de inspeção
        if (quadro.itens?.length > 0) {
            blocks.push({ type: 'quadro_table_header', height: 28 });
            quadro.itens.forEach((item) => {
                const RESULTADO_COLOR = { 'OK': '#16a34a', 'N/OK': '#dc2626', 'PD': '#d97706', 'SG': '#2563eb' };
                const color = RESULTADO_COLOR[item.resultado] || '#6b7280';
                let html = '<table style="width:100%; border-collapse:collapse; font-size:12px;"><tbody><tr>';
                html += `<td style="border:1px solid #000; padding:4px;">${escapeHtml(item.descricao || '')}`;
                if (item.comentarios) html += `<p style="margin-top:2px; color:#6b7280; white-space:pre-wrap;">${escapeHtml(item.comentarios)}</p>`;
                html += `</td><td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; width:50px; color:${color};">${escapeHtml(item.resultado || '')}</td>`;
                html += '</tr></tbody></table>';
                blocks.push({ type: 'quadro_item', item, height: measureHeight(html) || 28 });
            });
        }

        // Textos opcionais
        if (quadro.detalhamento_tecnico?.trim()) {
            const html = `<div style="border:1px solid #000; padding:8px; font-size:12px; margin-top:4px;"><strong>Detalhamento Técnico:</strong><br/>${escapeHtml(quadro.detalhamento_tecnico)}</div>`;
            blocks.push({ type: 'quadro_text', label: 'Detalhamento Técnico', text: quadro.detalhamento_tecnico, height: measureHeight(html) || 40 });
        }
        if (quadro.comentarios_gerais?.trim()) {
            const html = `<div style="border:1px solid #000; padding:8px; font-size:12px; margin-top:4px;"><strong>Comentários Gerais:</strong><br/>${escapeHtml(quadro.comentarios_gerais)}</div>`;
            blocks.push({ type: 'quadro_text', label: 'Comentários Gerais', text: quadro.comentarios_gerais, height: measureHeight(html) || 40 });
        }
        if (quadro.itens_analisados?.trim()) {
            const html = `<div style="font-size:12px; margin-top:4px;"><strong>Itens analisados:</strong> ${escapeHtml(quadro.itens_analisados)}</div>`;
            blocks.push({ type: 'quadro_text', label: 'Itens analisados', text: quadro.itens_analisados, height: measureHeight(html) || 28 });
        }

        // Fotos
        const quadroFotos = (quadro.fotos || []).filter(f => f && typeof f.url === 'string' && f.url.trim() !== '');
        for (let i = 0; i < quadroFotos.length; i += MAX_PHOTOS_PER_BLOCK) {
            const chunk = quadroFotos.slice(i, i + MAX_PHOTOS_PER_BLOCK);
            const rows = Math.ceil(chunk.length / 3);
            blocks.push({ type: 'local_photos', fotos: chunk, height: rows * PHOTO_ROW_HEIGHT + 12 });
        }

        // Notas
        const validNotas = (quadro.notas || []).filter(n => n && n.trim());
        if (validNotas.length > 0) {
            let html = '<ul style="font-size:12px; padding-left:16px; margin-top:4px;">';
            validNotas.forEach((nota, ni) => {
                html += `<li style="margin-bottom:2px;"><span style="font-weight:bold;">${ni + 1}.</span> ${escapeHtml(nota)}</li>`;
            });
            html += '</ul>';
            blocks.push({ type: 'quadro_notas', notas: validNotas, height: measureHeight(html) || 40 });
        }
    });
}

function buildElevadoresBlocks(relatorio, blocks) {
    const elevadores = relatorio?.elevadores_monta_carga || [];
    if (elevadores.length === 0) return;

    blocks.push({ type: 'section_title', title: 'ELEVADORES E MONTA-CARGA', height: 44 });

    elevadores.forEach((elev, eIdx) => {
        const RESULTADO_COLOR = { 'OK': '#16a34a', 'N/OK': '#dc2626', 'PD': '#d97706', 'SG': '#2563eb' };
        const color = RESULTADO_COLOR[elev.resultado] || '#6b7280';

        let headerHtml = '<div style="border:1px solid #000; padding:8px; background:#f3f4f6; margin-bottom:4px;">';
        headerHtml += '<div style="display:flex; justify-content:space-between; align-items:center;">';
        headerHtml += `<h2 style="font-weight:bold; font-size:14px;">${escapeHtml(elev.numero_item || `Item ${eIdx + 1}`)}`;
        if (elev.local) headerHtml += ` — ${escapeHtml(elev.local)}`;
        headerHtml += '</h2>';
        if (elev.resultado) headerHtml += `<span style="font-weight:bold; font-size:14px; color:${color};">${escapeHtml(elev.resultado)}</span>`;
        headerHtml += '</div></div>';

        blocks.push({ type: 'elevador_header', elevador: elev, elevadorIdx: eIdx, height: measureHeight(headerHtml) || 44 });

        if (elev.descricao?.trim()) {
            const html = `<p style="font-size:12px; margin-bottom:4px;"><strong>Descrição:</strong> ${escapeHtml(elev.descricao)}</p>`;
            blocks.push({ type: 'elevador_text', label: 'Descrição', text: elev.descricao, height: measureHeight(html) || 24 });
        }
        if (elev.comentarios?.trim()) {
            const html = `<p style="font-size:12px; margin-bottom:4px; white-space:pre-wrap;">${escapeHtml(elev.comentarios)}</p>`;
            blocks.push({ type: 'elevador_text', label: '', text: elev.comentarios, height: measureHeight(html) || 24 });
        }

        // Fotos
        const elevFotos = (elev.fotos || []).filter(f => f && typeof f.url === 'string' && f.url.trim() !== '');
        for (let i = 0; i < elevFotos.length; i += MAX_PHOTOS_PER_BLOCK) {
            const chunk = elevFotos.slice(i, i + MAX_PHOTOS_PER_BLOCK);
            const rows = Math.ceil(chunk.length / 3);
            blocks.push({ type: 'local_photos', fotos: chunk, height: rows * PHOTO_ROW_HEIGHT + 12 });
        }

        // Subitens
        if (elev.subitens?.length > 0) {
            blocks.push({ type: 'elevador_subitens_header', height: 28 });
            elev.subitens.forEach((sub) => {
                const subColor = RESULTADO_COLOR[sub.resultado] || '#6b7280';
                let html = '<table style="width:100%; border-collapse:collapse; font-size:12px;"><tbody><tr>';
                html += `<td style="border:1px solid #000; padding:4px; text-align:center; width:40px;">${escapeHtml(sub.numero_subitem || '')}</td>`;
                html += `<td style="border:1px solid #000; padding:4px;">${escapeHtml(sub.descricao || '')}</td>`;
                html += `<td style="border:1px solid #000; padding:4px; white-space:pre-wrap;">${escapeHtml(sub.comentarios || '')}</td>`;
                html += `<td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; width:50px; color:${subColor};">${escapeHtml(sub.resultado || '')}</td>`;
                html += '</tr></tbody></table>';
                blocks.push({ type: 'elevador_subitem', subitem: sub, height: measureHeight(html) || 28 });
            });
        }
    });
}

function buildConclusaoBlocks(relatorio, blocks) {
    const hasConclusaoFinal = relatorio?.conclusao_final?.trim();
    const hasConclusao = relatorio?.conclusao?.trim();
    const assinaturas = (relatorio?.assinaturas || []).filter(ass =>
        (ass.nome?.trim()) || (ass.parte?.trim()) || (ass.assinatura_imagem?.trim())
    );
    if (!hasConclusaoFinal && !hasConclusao && assinaturas.length === 0) return;

    blocks.push({ type: 'section_title', title: 'CONCLUSÃO', height: 44 });

    if (hasConclusao) {
        const label = {
            'Aprovado com totalidade': 'APROVADO COM TOTALIDADE',
            'Aprovado com ressalvas': 'APROVADO COM RESSALVAS',
            'Reprovado': 'REPROVADO',
        }[relatorio.conclusao] || relatorio.conclusao;
        const color = { 'Aprovado com totalidade': '#16a34a', 'Aprovado com ressalvas': '#d97706', 'Reprovado': '#dc2626' }[relatorio.conclusao] || '#000';
        const html = `<div style="border:1px solid #000; padding:12px; text-align:center; margin-bottom:8px;"><span style="font-weight:bold; font-size:18px; color:${color};">${escapeHtml(label)}</span></div>`;
        blocks.push({ type: 'conclusao_status', conclusao: relatorio.conclusao, height: measureHeight(html) || 48 });
    }

    if (hasConclusaoFinal) {
        const html = `<div style="border:1px solid #000; padding:12px; font-size:12px; margin-bottom:8px; white-space:pre-wrap; word-break:break-word;">${escapeHtml(relatorio.conclusao_final)}</div>`;
        blocks.push({ type: 'conclusao_text', text: relatorio.conclusao_final, height: measureHeight(html) || 60 });
    }

    if (assinaturas.length > 0) {
        const cols = Math.min(2, assinaturas.length);
        const rows = Math.ceil(assinaturas.length / cols);
        let html = `<div style="margin-top:16px;"><div style="display:grid; grid-template-columns:repeat(${cols},1fr); gap:16px;">`;
        assinaturas.forEach((ass) => {
            html += '<div style="text-align:center; padding:8px;">';
            if (ass.assinatura_imagem) {
                html += '<div style="height:60px; border-bottom:1px solid #000; margin-bottom:4px; display:flex; align-items:flex-end; justify-content:center;"></div>';
            } else {
                html += '<div style="height:60px; border-bottom:1px solid #000; margin-bottom:4px;"></div>';
            }
            html += `<p style="font-size:12px; font-weight:bold;">${escapeHtml(ass.nome || '')}</p>`;
            html += `<p style="font-size:10px; color:#6b7280;">${escapeHtml(ass.parte || '')}</p>`;
            html += '</div>';
        });
        html += '</div></div>';
        blocks.push({ type: 'assinaturas', assinaturas, height: measureHeight(html) || (rows * 100 + 40) });
    }
}

// === CONSTRUÇÃO E PAGINAÇÃO ===

export function buildContentBlocks(relatorio) {
    const blocks = [];
    buildDocumentacaoBlocks(relatorio, blocks);
    buildLocaisBlocks(relatorio, blocks);
    buildQuadrosBlocks(relatorio, blocks);
    buildElevadoresBlocks(relatorio, blocks);
    buildConclusaoBlocks(relatorio, blocks);
    return blocks;
}

// Tipos que não devem ficar órfãos no final da página
const ORPHAN_TYPES = new Set([
    'section_title', 'doc_section_title', 'doc_table_header',
    'quadro_table_header', 'elevador_subitens_header',
    'local_header', 'quadro_header', 'elevador_header',
]);

export function paginateContentBlocks(blocks) {
    if (!blocks || blocks.length === 0) return [];

    const pages = [];
    let currentPage = [];
    let currentHeight = 0;
    let pendingOrphans = [];
    let i = 0;

    const getTableHeaderFor = (block, pageBlocks) => {
        if (!pageBlocks) return null;
        if (block.type === 'doc_row') {
            return pageBlocks.slice().reverse().find(b => b.type === 'doc_table_header' && b.tableId === block.tableId);
        }
        if (block.type === 'quadro_item') {
            return pageBlocks.slice().reverse().find(b => b.type === 'quadro_table_header');
        }
        if (block.type === 'elevador_subitem') {
            return pageBlocks.slice().reverse().find(b => b.type === 'elevador_subitens_header');
        }
        return null;
    };

    while (i < blocks.length || pendingOrphans.length > 0) {
        const fromPending = pendingOrphans.length > 0;
        const block = fromPending ? pendingOrphans.shift() : blocks[i];
        const blockHeight = block.height || 0;

        if (currentPage.length > 0 && currentHeight + blockHeight > USABLE_HEIGHT) {
            // Remove órfãos do final da página atual
            while (currentPage.length > 0 && ORPHAN_TYPES.has(currentPage[currentPage.length - 1].type)) {
                const orphan = currentPage.pop();
                currentHeight -= orphan.height;
                pendingOrphans.unshift(orphan);
            }

            if (currentPage.length > 0) {
                pages.push(currentPage);
            }
            currentPage = [];
            currentHeight = 0;

            // Repete cabeçalho de tabela se a linha continua da página anterior
            // e não há um cabeçalho órfão pendente que será processado antes
            const tableRowTypes = ['doc_row', 'quadro_item', 'elevador_subitem'];
            if (tableRowTypes.includes(block.type)) {
                const hasPendingHeader = pendingOrphans.some(b => {
                    if (block.type === 'doc_row') return b.type === 'doc_table_header' && b.tableId === block.tableId;
                    if (block.type === 'quadro_item') return b.type === 'quadro_table_header';
                    if (block.type === 'elevador_subitem') return b.type === 'elevador_subitens_header';
                    return false;
                });
                if (!hasPendingHeader) {
                    const lastPage = pages[pages.length - 1];
                    if (lastPage) {
                        const headerBlock = getTableHeaderFor(block, lastPage);
                        if (headerBlock) {
                            currentPage.push({ ...headerBlock });
                            currentHeight += headerBlock.height;
                        }
                    }
                }
            }
            continue;
        }

        currentPage.push(block);
        currentHeight += blockHeight;

        if (!fromPending) {
            i++;
        }
    }

    // Remove órfãos do final da última página (se houver mais de um bloco)
    if (currentPage.length > 1) {
        while (currentPage.length > 1 && ORPHAN_TYPES.has(currentPage[currentPage.length - 1].type)) {
            currentPage.pop();
        }
    }

    if (currentPage.length > 0) {
        pages.push(currentPage);
    }

    return pages;
}

export function paginateContentForVistoriaTecnica(relatorio) {
    const blocks = buildContentBlocks(relatorio);
    return paginateContentBlocks(blocks);
}