/**
 * Paginação da seção de Documentação e Normas.
 * Divide as tabelas em múltiplas páginas quando o conteúdo excede uma página A4.
 */

const PAGE_HEIGHT_PX = 1122;
const HEADER_HEIGHT_PX = 80;
const FOOTER_HEIGHT_PX = 45;
const PAGE_PADDING_PX = 32;
const FOOTER_GUARD_PX = 10;

const USABLE_HEIGHT = PAGE_HEIGHT_PX - HEADER_HEIGHT_PX - FOOTER_HEIGHT_PX - PAGE_PADDING_PX - FOOTER_GUARD_PX;

const TITLE_HEADER_HEIGHT = 44;
const SECTION_TITLE_HEIGHT = 24;
const TABLE_HEADER_HEIGHT = 24;
const ROW_BASE_HEIGHT = 22;
const COMMENTS_HEADER_HEIGHT = 24;

function escapeHtml(unsafe) {
  if (!unsafe && unsafe !== 0) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function estimateRowHeight(text, colWidthPx, fontSizePx = 12) {
  if (!text) return ROW_BASE_HEIGHT;
  const charsPerLine = Math.max(1, Math.floor(colWidthPx / (fontSizePx * 0.55)));
  const lines = Math.ceil(String(text).length / charsPerLine);
  return Math.max(ROW_BASE_HEIGHT, lines * (fontSizePx * 1.35) + 8);
}

function measureHeight(html) {
  if (typeof document === 'undefined' || !document.body) return null;
  const tempDiv = document.createElement('div');
  tempDiv.style.position = 'absolute';
  tempDiv.style.visibility = 'hidden';
  tempDiv.style.width = 'calc(210mm - 64px)';
  tempDiv.style.boxSizing = 'border-box';
  tempDiv.style.fontFamily = 'Inter, Poppins, sans-serif';
  tempDiv.style.fontSize = '12px';
  tempDiv.style.lineHeight = '1.35';
  tempDiv.innerHTML = html;
  document.body.appendChild(tempDiv);
  const height = tempDiv.offsetHeight;
  document.body.removeChild(tempDiv);
  return height;
}

function buildBlocks(relatorio) {
  const blocks = [];

  // Título da página (aparece apenas na primeira página)
  blocks.push({
    type: 'title_header',
    height: TITLE_HEADER_HEIGHT,
    isFirstPageOnly: true,
  });

  // Lista Mestra de Documentos
  if (relatorio?.lista_documentos?.length > 0) {
    blocks.push({ type: 'section_title', label: 'LISTA MESTRA DE DOCUMENTOS', height: SECTION_TITLE_HEIGHT });
    blocks.push({ type: 'table_header', columns: ['Des.', 'Descrição', 'Rev.', 'Data'], height: TABLE_HEADER_HEIGHT, tableId: 'lista_documentos' });
    relatorio.lista_documentos.forEach((doc) => {
      const html = `<table style="width:100%; border-collapse:collapse; font-size:12px;"><tbody><tr>
        <td style="border:1px solid #000; padding:4px; text-align:center; width:40px;">${escapeHtml(doc.des || '')}</td>
        <td style="border:1px solid #000; padding:4px;">${escapeHtml(doc.descricao || '')}</td>
        <td style="border:1px solid #000; padding:4px; text-align:center; width:40px;">${escapeHtml(doc.rev || '')}</td>
        <td style="border:1px solid #000; padding:4px; text-align:center; width:60px;">${escapeHtml(doc.data || '')}</td>
      </tr></tbody></table>`;
      const measured = measureHeight(html);
      blocks.push({
        type: 'row',
        tableId: 'lista_documentos',
        height: measured || estimateRowHeight(doc.descricao, 400),
        data: doc,
      });
    });
  }

  // Normas Técnicas
  if (relatorio?.normas_tecnicas?.length > 0) {
    blocks.push({ type: 'section_title', label: 'NORMAS TÉCNICAS', height: SECTION_TITLE_HEIGHT });
    blocks.push({ type: 'table_header', columns: ['Norma', 'Descrição'], height: TABLE_HEADER_HEIGHT, tableId: 'normas_tecnicas' });
    relatorio.normas_tecnicas.forEach((norma) => {
      const html = `<table style="width:100%; border-collapse:collapse; font-size:12px;"><tbody><tr>
        <td style="border:1px solid #000; padding:4px; font-weight:500; width:100px;">${escapeHtml(norma.norma || '')}</td>
        <td style="border:1px solid #000; padding:4px;">${escapeHtml(norma.descricao || '')}</td>
      </tr></tbody></table>`;
      const measured = measureHeight(html);
      blocks.push({
        type: 'row',
        tableId: 'normas_tecnicas',
        height: measured || estimateRowHeight(norma.descricao, 500),
        data: norma,
      });
    });
  }

  // Verificação de Documentação
  if (relatorio?.itens_documentacao?.length > 0) {
    blocks.push({ type: 'section_title', label: 'VERIFICAÇÃO DE DOCUMENTAÇÃO', height: SECTION_TITLE_HEIGHT });
    blocks.push({ type: 'table_header', columns: ['Descrição', 'Resultado', 'Observações'], height: TABLE_HEADER_HEIGHT, tableId: 'itens_documentacao' });
    relatorio.itens_documentacao.forEach((item) => {
      const html = `<table style="width:100%; border-collapse:collapse; font-size:12px;"><tbody><tr>
        <td style="border:1px solid #000; padding:4px;">${escapeHtml(item.descricao || '')}</td>
        <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:600; width:60px; color:${item.resultado === 'OK' ? '#16a34a' : '#dc2626'};">${escapeHtml(item.resultado || '')}</td>
        <td style="border:1px solid #000; padding:4px;">${escapeHtml(item.observacoes || '')}</td>
      </tr></tbody></table>`;
      const measured = measureHeight(html);
      blocks.push({
        type: 'row',
        tableId: 'itens_documentacao',
        height: measured || estimateRowHeight(item.descricao, 300),
        data: item,
      });
    });
  }

  // Comentários Gerais
  if (relatorio?.comentarios_documentacao?.trim()) {
    const text = relatorio.comentarios_documentacao;
    const html = `<div style="border:1px solid #000; padding:8px; font-size:12px; white-space:pre-wrap; word-break:break-word;"><strong>COMENTÁRIOS GERAIS</strong><br/>${escapeHtml(text)}</div>`;
    const measured = measureHeight(html);
    blocks.push({
      type: 'comments',
      height: measured || Math.max(60, COMMENTS_HEADER_HEIGHT + Math.ceil(text.length / 100) * 18),
      text,
    });
  }

  return blocks;
}

export function paginateDocumentacaoForVistoriaTecnica(relatorio = {}) {
  const blocks = buildBlocks(relatorio);
  if (blocks.length <= 1) return [];

  const pages = [];
  let currentPage = [];
  let currentHeight = 0;
  let isFirstPage = true;
  let currentTableId = null;

  for (const block of blocks) {
    const isFirstPageOnlyBlock = block.isFirstPageOnly && !isFirstPage;
    if (isFirstPageOnlyBlock) continue;

    const projected = currentHeight + block.height;
    const shouldBreak = currentPage.length > 0 && projected > USABLE_HEIGHT;

    if (shouldBreak) {
      pages.push({ blocks: currentPage, isFirstPage });
      currentPage = [];
      currentHeight = 0;
      isFirstPage = false;
      currentTableId = null;

      // Re-adiciona o cabeçalho da tabela se o bloco for uma linha e a tabela continuou
      if (block.type === 'row' && block.tableId) {
        // Encontra o último table_header do mesmo tableId na página anterior
        const prevPage = pages[pages.length - 1];
        const prevHeader = prevPage.blocks.find(b => b.type === 'table_header' && b.tableId === block.tableId);
        if (prevHeader) {
          currentPage.push({ ...prevHeader });
          currentHeight += prevHeader.height;
        }
      }
    }

    currentPage.push(block);
    currentHeight += block.height;

    if (block.type === 'row') {
      currentTableId = block.tableId;
    }
  }

  if (currentPage.length > 0) {
    pages.push({ blocks: currentPage, isFirstPage });
  }

  return pages;
}