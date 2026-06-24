import { useState, useRef, useEffect } from 'react';

/**
 * Hook para detectar altura de elementos e quebrar páginas automaticamente
 * Retorna array de arrays, onde cada array interno representa elementos de uma página
 */
export const usePaginationDetection = (items, pageHeightMm = 297, headerHeightMm = 80, footerHeightMm = 45) => {
    const [paginatedItems, setPaginatedItems] = useState([]);
    const [itemHeights, setItemHeights] = useState({});
    const elementsRef = useRef({});

    // Converter mm para pixels (em tela, ~3.78 px por mm)
    const mmToPx = (mm) => mm * 3.78;
    const pageHeightPx = mmToPx(pageHeightMm);
    const headerHeightPx = mmToPx(headerHeightMm);
    const footerHeightPx = mmToPx(footerHeightMm);
    const availableHeightPerPagePx = pageHeightPx - headerHeightPx - footerHeightPx;

    // Registrar referência de elemento para medir altura
    const registerElement = (key, ref) => {
        elementsRef.current[key] = ref;
    };

    // Medir alturas dos elementos
    useEffect(() => {
        const heights = {};
        let allMeasured = true;

        items.forEach((item, idx) => {
            const key = `item-${idx}`;
            const element = elementsRef.current[key];
            
            if (element && element.offsetHeight) {
                heights[key] = element.offsetHeight;
            } else {
                allMeasured = false;
            }
        });

        if (Object.keys(heights).length > 0) {
            setItemHeights(heights);
        }

        // Se não conseguiu medir todos, tenta novamente em um tempo
        if (!allMeasured) {
            const timeout = setTimeout(() => {
                const retryHeights = {};
                items.forEach((item, idx) => {
                    const key = `item-${idx}`;
                    const element = elementsRef.current[key];
                    if (element && element.offsetHeight) {
                        retryHeights[key] = element.offsetHeight;
                    }
                });
                if (Object.keys(retryHeights).length > 0) {
                    setItemHeights(retryHeights);
                }
            }, 500);
            
            return () => clearTimeout(timeout);
        }
    }, [items]);

    // Quebrar em páginas baseado nas alturas
    useEffect(() => {
        if (Object.keys(itemHeights).length < items.length) {
            return; // Ainda não temos todas as alturas
        }

        const pages = [];
        let currentPage = [];
        let currentPageHeight = 0;

        items.forEach((item, idx) => {
            const key = `item-${idx}`;
            const itemHeight = itemHeights[key] || 0;
            const padding = 16; // padding entre itens em px

            // Se o item não cabe na página atual e a página não está vazia
            if (currentPageHeight + itemHeight + padding > availableHeightPerPagePx && currentPage.length > 0) {
                pages.push(currentPage);
                currentPage = [{ item, index: idx }];
                currentPageHeight = itemHeight + padding;
            } else {
                currentPage.push({ item, index: idx });
                currentPageHeight += itemHeight + padding;
            }
        });

        // Adicionar última página se houver itens
        if (currentPage.length > 0) {
            pages.push(currentPage);
        }

        setPaginatedItems(pages);
    }, [itemHeights, items, availableHeightPerPagePx]);

    return {
        pages: paginatedItems,
        registerElement,
        itemHeights,
        availableHeightPerPagePx
    };
};