// Função de paginação específica para Relatório de Saída
// Trabalha com estrutura de seções contendo itens
export function paginateSaidaReport(sections, opts = {}) {
  const pages = [];
  const PAGE_HEIGHT_PX = opts.pageHeightPx || 950;
  const HEADER_HEIGHT_PX = opts.headerHeightPx || 60;
  const FOOTER_HEIGHT_PX = opts.footerHeightPx || 35;
  const FOOTER_GUARD_PX = opts.footerGuardPx || 60; // Aumentado para mais margem
  const FIRST_PAGE_OFFSET = 220; // Espaço para dados na primeira página
  const MIN_SPACE_FOR_PHOTOS = 250; // Espaço mínimo necessário para fotos

  const getUsableHeight = (pageNum) => {
    const base = PAGE_HEIGHT_PX - HEADER_HEIGHT_PX - FOOTER_HEIGHT_PX;
    return pageNum === 0 ? Math.max(150, base - FIRST_PAGE_OFFSET) : base;
  };

  const getBottomLimit = (pageNum) => Math.max(120, getUsableHeight(pageNum) - FOOTER_GUARD_PX);

  // Estima altura de um item (sem DOM, para SSR safety)
  // IMPORTANTE: calcula conservadoramente para evitar cortes de imagem
  const estimateItemHeight = (item) => {
    let h = 60; // header + spacing (aumentado)
    h += Math.ceil(((item.pergunta || '').length / 80) * 18);
    
    if (item.resposta && item.resposta !== '-') {
      h += Math.ceil(((item.resposta || '').length / 100) * 16) + 12;
    }
    
    if (item.observacao && item.observacao.trim()) {
      h += 35 + Math.ceil((item.observacao.length / 80) * 16);
    }
    
    // CRÍTICO: calcular altura de fotos conservadoramente
    if (item.fotos && item.fotos.length > 0) {
      const fotoRows = Math.ceil(item.fotos.length / 2);
      // Altura por linha de foto: 300px (imagem) + 30px (legenda) + 20px (gap)
      h += (fotoRows * 350);
    }
    
    // Adicionar buffer extra se houver fotos para garantir que não sejam cortadas
    if (item.fotos && item.fotos.length > 0) {
      h += 40; // margem adicional de segurança
    }
    
    return h;
  };

  let pageNum = 0;
  let currentPage = [];
  let currentHeight = 0;

  for (const section of sections) {
    const sectionHeaderHeight = 44;
    const bottomLimit = getBottomLimit(pageNum);

    // Verifica se seção precisa quebra de página
    if (currentHeight > 0 && currentHeight + sectionHeaderHeight > bottomLimit) {
      pages.push({ sections: currentPage });
      currentPage = [];
      currentHeight = 0;
      pageNum++;
    }

    // Adiciona header da seção
    currentHeight += sectionHeaderHeight;

    // Processa itens da seção
    const sectionWithItems = { ...section, items: [] };

    for (const item of section.items) {
      const itemHeight = estimateItemHeight(item);
      const bottomLimit = getBottomLimit(pageNum);
      
      // CRÍTICO: se item tem fotos, verificar se há espaço mínimo ANTES de adicionar
      const hasPhotos = item.fotos && item.fotos.length > 0;
      const remainingSpace = bottomLimit - currentHeight;
      
      // Forçar quebra se não houver espaço mínimo para fotos
      const shouldBreakForPhotos = hasPhotos && currentHeight > sectionHeaderHeight && remainingSpace < MIN_SPACE_FOR_PHOTOS;

      // Quebra página se necessário
      if ((currentHeight > sectionHeaderHeight && currentHeight + itemHeight > bottomLimit) || shouldBreakForPhotos) {
        if (sectionWithItems.items.length > 0) {
          currentPage.push(sectionWithItems);
          sectionWithItems.items = [];
        }
        pages.push({ sections: currentPage });
        currentPage = [];
        currentHeight = sectionHeaderHeight;
        pageNum++;
      }

      sectionWithItems.items.push(item);
      currentHeight += itemHeight;
    }

    if (sectionWithItems.items.length > 0) {
      currentPage.push(sectionWithItems);
    }
  }

  if (currentPage.length > 0) {
    pages.push({ sections: currentPage });
  }

  // Debug: adicionar informações de paginação se necessário
  pages.forEach((page, idx) => {
    page.pageNumber = idx + 1;
  });

  return pages;
}