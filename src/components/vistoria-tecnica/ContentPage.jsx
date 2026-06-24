import React from 'react';
import { AssinaturasPage } from '@/components/relatorios/AssinaturasSection';

const FotoInspecao = ({ url, alt = 'Foto', legenda }) => {
    if (!url) return null;
    return (
        <div className="text-center" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
            <img src={url} alt={alt} className="foto-inspecao-print"
                style={{ width: '150px', height: '120px', objectFit: 'cover', display: 'block', margin: '0 auto' }} />
            {legenda && <p style={{ fontSize: '9px', color: '#4b5563', marginTop: '2px' }}>{legenda}</p>}
        </div>
    );
};

const RESULTADO_COLOR = {
    'OK': '#16a34a', 'N/OK': '#dc2626', 'Não': '#dc2626',
    'PD': '#d97706', 'SG': '#2563eb',
};

const avoidBreak = { breakInside: 'avoid', pageBreakInside: 'avoid' };

function renderSingleBlock(block, idx) {
    switch (block.type) {
        case 'section_title':
            return (
                <div key={idx} className="border border-black p-2 text-center mb-3" style={avoidBreak}>
                    <h1 className="font-bold text-lg">{block.title}</h1>
                </div>
            );

        case 'local_header':
            return (
                <div key={idx} className="border border-black p-2 mb-1 bg-gray-100" style={avoidBreak}>
                    <h2 className="font-bold text-sm">
                        {block.local?.nome_local_exibicao || block.local?.nome_local || `Local ${(block.localIndex || 0) + 1}`}
                    </h2>
                    {block.local?.descricao_geral && (
                        <p className="text-xs mt-1 whitespace-pre-wrap">{block.local.descricao_geral}</p>
                    )}
                    {block.local?.fotos?.length > 0 && (
                        <div className="grid grid-cols-3 gap-2 mt-2" style={avoidBreak}>
                            {block.local.fotos.map((foto, fi) => (
                                <FotoInspecao key={fi} url={foto.url} alt={foto.legenda || `Foto ${fi + 1}`} legenda={foto.legenda} />
                            ))}
                        </div>
                    )}
                </div>
            );

        case 'local_comentario':
            return (
                <div key={idx} className="border border-black p-2 text-xs mb-1" style={avoidBreak}>
                    <strong>Comentários Gerais: </strong>
                    <span className="whitespace-pre-wrap">{block.text}</span>
                </div>
            );

        case 'local_subtitulo':
            return (
                <div key={idx} className="bg-blue-800 text-white px-3 py-2 mb-1" style={avoidBreak}>
                    <span className="font-bold text-xs">{block.titulo}</span>
                </div>
            );

        case 'local_item': {
            const item = block.item;
            const statusColor = RESULTADO_COLOR[item.resultado] || '#6b7280';
            return (
                <table key={idx} className="w-full border-collapse text-xs mb-1">
                    <tbody>
                        <tr style={avoidBreak}>
                            <td className="border border-black p-1 align-top font-medium" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                {item.descricao || ''}
                            </td>
                            <td className="border border-black p-1 text-center align-top font-bold" style={{ width: '50px', color: statusColor }}>
                                {item.resultado || ''}
                            </td>
                        </tr>
                        {item.observacoes && (
                            <tr style={avoidBreak}>
                                <td colSpan="2" className="border border-black p-1" style={{ background: '#f9fafb' }}>
                                    <span className="font-medium text-gray-500">Comentários: </span>
                                    <span className="whitespace-pre-wrap">{item.observacoes}</span>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            );
        }

        case 'local_photos':
            return (
                <div key={idx} className="mb-1" style={avoidBreak}>
                    <div className="grid grid-cols-3 gap-2" style={avoidBreak}>
                        {(block.fotos || []).map((foto, fi) => (
                            <FotoInspecao key={fi} url={foto.url} alt={foto.legenda || `Foto ${fi + 1}`} legenda={foto.legenda} />
                        ))}
                    </div>
                </div>
            );

        case 'quadro_header': {
            const quadro = block.quadro;
            return (
                <div key={idx} className="border border-black p-2 mb-1 bg-gray-100" style={avoidBreak}>
                    <h2 className="font-bold text-sm">
                        {quadro.nome_topico || `Quadro ${(block.quadroIdx || 0) + 1}`}
                        {quadro.nome_local && ` — ${quadro.nome_local}`}
                    </h2>
                    {quadro.nomenclatura && <p className="text-xs mt-1">{quadro.nomenclatura}</p>}
                </div>
            );
        }

        case 'quadro_text':
            return (
                <div key={idx} className="border border-black p-2 text-xs mb-1" style={avoidBreak}>
                    {block.label && <strong>{block.label}: </strong>}
                    <span className="whitespace-pre-wrap">{block.text}</span>
                </div>
            );

        case 'quadro_notas':
            return (
                <ul key={idx} className="text-xs list-disc pl-4 mb-1" style={avoidBreak}>
                    {block.notas.map((nota, ni) => <li key={ni}>{nota}</li>)}
                </ul>
            );

        case 'elevador_header': {
            const elev = block.elevador;
            const color = RESULTADO_COLOR[elev.resultado] || '#6b7280';
            return (
                <div key={idx} className="border border-black p-2 mb-1 bg-gray-100" style={avoidBreak}>
                    <div className="flex justify-between items-center">
                        <h2 className="font-bold text-sm">
                            {elev.numero_item || `Item ${(block.elevadorIdx || 0) + 1}`}
                            {elev.local && ` — ${elev.local}`}
                        </h2>
                        {elev.resultado && (
                            <span className="font-bold text-sm" style={{ color }}>{elev.resultado}</span>
                        )}
                    </div>
                </div>
            );
        }

        case 'elevador_text':
            return (
                <p key={idx} className="text-xs mb-1 whitespace-pre-wrap">
                    {block.label && <strong>{block.label}: </strong>}
                    {block.text}
                </p>
            );

        case 'conclusao_status': {
            const label = {
                'Aprovado com totalidade': 'APROVADO COM TOTALIDADE',
                'Aprovado com ressalvas': 'APROVADO COM RESSALVAS',
                'Reprovado': 'REPROVADO',
            }[block.conclusao] || block.conclusao;
            const color = { 'Aprovado com totalidade': '#16a34a', 'Aprovado com ressalvas': '#d97706', 'Reprovado': '#dc2626' }[block.conclusao] || '#000';
            return (
                <div key={idx} className="border border-black p-3 mb-2 text-center" style={avoidBreak}>
                    <span className="font-bold text-lg" style={{ color }}>{label}</span>
                </div>
            );
        }

        case 'conclusao_text':
            return (
                <div key={idx} className="border border-black p-3 mb-2 text-xs" style={avoidBreak}>
                    <p className="whitespace-pre-wrap">{block.text}</p>
                </div>
            );

        case 'assinaturas':
            return <AssinaturasPage key={idx} assinaturas={block.assinaturas} />;

        case 'doc_comments':
            return (
                <div key={idx} className="border border-black p-2 text-xs mt-2" style={avoidBreak}>
                    <h2 className="font-bold mb-1">COMENTÁRIOS GERAIS</h2>
                    <p className="whitespace-pre-wrap">{block.text}</p>
                </div>
            );

        default:
            return null;
    }
}

// Agrupa linhas de tabela consecutivas com seus cabeçalhos
function renderBlocks(page) {
    const result = [];
    let i = 0;

    while (i < page.length) {
        const block = page[i];

        // Agrupar doc_table_header + doc_row consecutivas
        if (block.type === 'doc_table_header') {
            const tableId = block.tableId;
            const rows = [];
            i++;
            while (i < page.length && page[i].type === 'doc_row' && page[i].tableId === tableId) {
                rows.push(page[i].data);
                i++;
            }
            result.push(<DocTable key={`doc-table-${result.length}`} tableId={tableId} rows={rows} />);
            continue;
        }

        // Agrupar quadro_table_header + quadro_item consecutivos
        if (block.type === 'quadro_table_header') {
            const items = [];
            i++;
            while (i < page.length && page[i].type === 'quadro_item') {
                items.push(page[i].item);
                i++;
            }
            result.push(<QuadroTable key={`quadro-table-${result.length}`} items={items} />);
            continue;
        }

        // Agrupar elevador_subitens_header + elevador_subitem consecutivos
        if (block.type === 'elevador_subitens_header') {
            const subitens = [];
            i++;
            while (i < page.length && page[i].type === 'elevador_subitem') {
                subitens.push(page[i].subitem);
                i++;
            }
            result.push(<ElevadorSubitensTable key={`elev-table-${result.length}`} subitens={subitens} />);
            continue;
        }

        result.push(renderSingleBlock(block, result.length));
        i++;
    }

    return result;
}

function DocTable({ tableId, rows }) {
    const renderHeader = () => {
        if (tableId === 'lista_documentos') {
            return (
                <tr className="bg-gray-200">
                    <th className="border border-black p-1">Des.</th>
                    <th className="border border-black p-1">Descrição</th>
                    <th className="border border-black p-1">Rev.</th>
                    <th className="border border-black p-1">Data</th>
                </tr>
            );
        }
        if (tableId === 'normas_tecnicas') {
            return (
                <tr className="bg-gray-200">
                    <th className="border border-black p-1">Norma</th>
                    <th className="border border-black p-1">Descrição</th>
                </tr>
            );
        }
        if (tableId === 'itens_documentacao') {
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

    const renderRow = (doc, idx) => {
        if (tableId === 'lista_documentos') {
            return (
                <tr key={idx} style={avoidBreak}>
                    <td className="border border-black p-1 text-center">{doc.des || ''}</td>
                    <td className="border border-black p-1">{doc.descricao || ''}</td>
                    <td className="border border-black p-1 text-center">{doc.rev || ''}</td>
                    <td className="border border-black p-1 text-center">{doc.data || ''}</td>
                </tr>
            );
        }
        if (tableId === 'normas_tecnicas') {
            return (
                <tr key={idx} style={avoidBreak}>
                    <td className="border border-black p-1 font-medium">{doc.norma || ''}</td>
                    <td className="border border-black p-1">{doc.descricao || ''}</td>
                </tr>
            );
        }
        if (tableId === 'itens_documentacao') {
            return (
                <tr key={idx} style={avoidBreak}>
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
        <table className="w-full border-collapse text-xs mb-2">
            <thead>{renderHeader()}</thead>
            <tbody>{rows.map((row, idx) => renderRow(row, idx))}</tbody>
        </table>
    );
}

function QuadroTable({ items }) {
    return (
        <table className="w-full border-collapse text-xs mb-2">
            <thead>
                <tr className="bg-gray-200">
                    <th className="border border-black p-1">Descrição</th>
                    <th className="border border-black p-1" style={{ width: '50px' }}>Resultado</th>
                </tr>
            </thead>
            <tbody>
                {items.map((item, idx) => (
                    <tr key={idx} style={avoidBreak}>
                        <td className="border border-black p-1">
                            {item.descricao || ''}
                            {item.comentarios && <p className="mt-1 text-gray-600 whitespace-pre-wrap">{item.comentarios}</p>}
                        </td>
                        <td className="border border-black p-1 text-center font-bold" style={{
                            color: RESULTADO_COLOR[item.resultado] || '#6b7280'
                        }}>{item.resultado || ''}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

function ElevadorSubitensTable({ subitens }) {
    return (
        <table className="w-full border-collapse text-xs mt-2 mb-2">
            <thead>
                <tr className="bg-gray-200">
                    <th className="border border-black p-1">Item</th>
                    <th className="border border-black p-1">Descrição</th>
                    <th className="border border-black p-1">Comentários</th>
                    <th className="border border-black p-1" style={{ width: '50px' }}>Resultado</th>
                </tr>
            </thead>
            <tbody>
                {subitens.map((sub, idx) => (
                    <tr key={idx} style={avoidBreak}>
                        <td className="border border-black p-1 text-center">{sub.numero_subitem || idx + 1}</td>
                        <td className="border border-black p-1">{sub.descricao || ''}</td>
                        <td className="border border-black p-1 whitespace-pre-wrap">{sub.comentarios || ''}</td>
                        <td className="border border-black p-1 text-center font-bold" style={{
                            color: RESULTADO_COLOR[sub.resultado] || '#6b7280'
                        }}>{sub.resultado || ''}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export default function ContentPage({ page }) {
    if (!page || page.length === 0) return null;
    return (
        <div className="p-4">
            {renderBlocks(page)}
        </div>
    );
}