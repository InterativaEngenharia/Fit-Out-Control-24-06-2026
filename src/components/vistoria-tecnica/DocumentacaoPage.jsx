import React from 'react';

export default function DocumentacaoPage({ relatorio, page }) {
    // Se recebeu uma página paginada, renderiza apenas os blocos daquela página
    if (page) {
        return <DocumentacaoPagePaginated page={page} />;
    }

    // Fallback: renderização sem paginação (não deve acontecer no fluxo normal)
    return <DocumentacaoPageFull relatorio={relatorio} />;
}

function DocumentacaoPagePaginated({ page }) {
    const { blocks } = page;

    // Agrupa blocos consecutivos do mesmo tableId em um único table element
    const groupedBlocks = [];
    let i = 0;
    while (i < blocks.length) {
        const block = blocks[i];
        if (block.type === 'row') {
            const tableId = block.tableId;
            const rows = [];
            // Procura o table_header correspondente logo antes (se existir neste grupo)
            let headerBlock = null;
            const prevIdx = groupedBlocks.length - 1;
            if (prevIdx >= 0 && groupedBlocks[prevIdx].type === 'table_header' && groupedBlocks[prevIdx].tableId === tableId) {
                headerBlock = groupedBlocks[prevIdx];
            }
            while (i < blocks.length && blocks[i].type === 'row' && blocks[i].tableId === tableId) {
                rows.push(blocks[i]);
                i++;
            }
            // Remove o header solto do groupedBlocks e junta com as rows
            if (headerBlock) {
                groupedBlocks.pop();
                groupedBlocks.push({ type: 'table_group', tableId, header: headerBlock, rows });
            } else {
                groupedBlocks.push({ type: 'table_group', tableId, header: null, rows });
            }
        } else {
            groupedBlocks.push(block);
            i++;
        }
    }

    const renderTableGroup = (group, key) => {
        const renderHeader = (headerBlock) => {
            if (!headerBlock) return null;
            if (headerBlock.tableId === 'lista_documentos') {
                return (
                    <tr className="bg-gray-200">
                        <th className="border border-black p-1">Des.</th>
                        <th className="border border-black p-1">Descrição</th>
                        <th className="border border-black p-1">Rev.</th>
                        <th className="border border-black p-1">Data</th>
                    </tr>
                );
            }
            if (headerBlock.tableId === 'normas_tecnicas') {
                return (
                    <tr className="bg-gray-200">
                        <th className="border border-black p-1">Norma</th>
                        <th className="border border-black p-1">Descrição</th>
                    </tr>
                );
            }
            if (headerBlock.tableId === 'itens_documentacao') {
                return (
                    <tr className="bg-gray-200">
                        <th className="border border-black p-1">Descrição</th>
                        <th className="border border-black p-1" style={{ width: '60px' }}>Resultado</th>
                        <th className="border border-black p-1">Observações</th>
                    </tr>
                );
            }
            return null;
        };

        const renderRow = (row) => {
            const doc = row.data;
            if (row.tableId === 'lista_documentos') {
                return (
                    <tr>
                        <td className="border border-black p-1 text-center">{doc.des || ''}</td>
                        <td className="border border-black p-1">{doc.descricao || ''}</td>
                        <td className="border border-black p-1 text-center">{doc.rev || ''}</td>
                        <td className="border border-black p-1 text-center">{doc.data || ''}</td>
                    </tr>
                );
            }
            if (row.tableId === 'normas_tecnicas') {
                return (
                    <tr>
                        <td className="border border-black p-1 font-medium">{doc.norma || ''}</td>
                        <td className="border border-black p-1">{doc.descricao || ''}</td>
                    </tr>
                );
            }
            if (row.tableId === 'itens_documentacao') {
                return (
                    <tr>
                        <td className="border border-black p-1">{doc.descricao || ''}</td>
                        <td className="border border-black p-1 text-center font-medium" style={{
                            color: doc.resultado === 'OK' ? '#16a34a' : '#dc2626'
                        }}>{doc.resultado || ''}</td>
                        <td className="border border-black p-1">{doc.observacoes || ''}</td>
                    </tr>
                );
            }
            return null;
        };

        return (
            <table key={key} className="w-full border-collapse text-xs mb-4">
                {group.header && <thead>{renderHeader(group.header)}</thead>}
                <tbody>
                    {group.rows.map((row, idx) => <React.Fragment key={idx}>{renderRow(row)}</React.Fragment>)}
                </tbody>
            </table>
        );
    };

    return (
        <div className="p-4">
            {groupedBlocks.map((block, idx) => {
                if (block.type === 'title_header') {
                    return (
                        <div key={idx} className="border border-black p-2 text-center mb-3">
                            <h1 className="font-bold text-lg">DOCUMENTAÇÃO E NORMAS</h1>
                        </div>
                    );
                }
                if (block.type === 'section_title') {
                    return <h2 key={idx} className="font-bold text-sm mb-1 mt-2">{block.label}</h2>;
                }
                if (block.type === 'table_group') {
                    return renderTableGroup(block, idx);
                }
                if (block.type === 'comments') {
                    return (
                        <div key={idx} className="border border-black p-2 text-xs mt-2">
                            <h2 className="font-bold mb-1">COMENTÁRIOS GERAIS</h2>
                            <p className="whitespace-pre-wrap">{block.text}</p>
                        </div>
                    );
                }
                return null;
            })}
        </div>
    );
}

function DocumentacaoPageFull({ relatorio }) {
    const hasDocumentos = relatorio?.lista_documentos && relatorio.lista_documentos.length > 0;
    const hasNormas = relatorio?.normas_tecnicas && relatorio.normas_tecnicas.length > 0;
    const hasItensDoc = relatorio?.itens_documentacao && relatorio.itens_documentacao.length > 0;
    const hasComentarios = relatorio?.comentarios_documentacao && relatorio.comentarios_documentacao.trim();

    if (!hasDocumentos && !hasNormas && !hasItensDoc && !hasComentarios) return null;

    return (
        <div className="p-4">
            <div className="border border-black p-2 text-center mb-3">
                <h1 className="font-bold text-lg">DOCUMENTAÇÃO E NORMAS</h1>
            </div>

            {hasDocumentos && (
                <div className="mb-4">
                    <h2 className="font-bold text-sm mb-1">LISTA MESTRA DE DOCUMENTOS</h2>
                    <table className="w-full border-collapse text-xs">
                        <thead>
                            <tr className="bg-gray-200">
                                <th className="border border-black p-1">Des.</th>
                                <th className="border border-black p-1">Descrição</th>
                                <th className="border border-black p-1">Rev.</th>
                                <th className="border border-black p-1">Data</th>
                            </tr>
                        </thead>
                        <tbody>
                            {relatorio.lista_documentos.map((doc, idx) => (
                                <tr key={idx}>
                                    <td className="border border-black p-1 text-center">{doc.des || ''}</td>
                                    <td className="border border-black p-1">{doc.descricao || ''}</td>
                                    <td className="border border-black p-1 text-center">{doc.rev || ''}</td>
                                    <td className="border border-black p-1 text-center">{doc.data || ''}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {hasNormas && (
                <div className="mb-4">
                    <h2 className="font-bold text-sm mb-1">NORMAS TÉCNICAS</h2>
                    <table className="w-full border-collapse text-xs">
                        <thead>
                            <tr className="bg-gray-200">
                                <th className="border border-black p-1">Norma</th>
                                <th className="border border-black p-1">Descrição</th>
                            </tr>
                        </thead>
                        <tbody>
                            {relatorio.normas_tecnicas.map((norma, idx) => (
                                <tr key={idx}>
                                    <td className="border border-black p-1 font-medium">{norma.norma || ''}</td>
                                    <td className="border border-black p-1">{norma.descricao || ''}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {hasItensDoc && (
                <div className="mb-4">
                    <h2 className="font-bold text-sm mb-1">VERIFICAÇÃO DE DOCUMENTAÇÃO</h2>
                    <table className="w-full border-collapse text-xs">
                        <thead>
                            <tr className="bg-gray-200">
                                <th className="border border-black p-1">Descrição</th>
                                <th className="border border-black p-1" style={{ width: '60px' }}>Resultado</th>
                                <th className="border border-black p-1">Observações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {relatorio.itens_documentacao.map((item, idx) => (
                                <tr key={idx}>
                                    <td className="border border-black p-1">{item.descricao || ''}</td>
                                    <td className="border border-black p-1 text-center font-medium" style={{
                                        color: item.resultado === 'OK' ? '#16a34a' : '#dc2626'
                                    }}>{item.resultado || ''}</td>
                                    <td className="border border-black p-1">{item.observacoes || ''}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {hasComentarios && (
                <div className="border border-black p-2 text-xs">
                    <h2 className="font-bold mb-1">COMENTÁRIOS GERAIS</h2>
                    <p className="whitespace-pre-wrap">{relatorio.comentarios_documentacao}</p>
                </div>
            )}
        </div>
    );
}