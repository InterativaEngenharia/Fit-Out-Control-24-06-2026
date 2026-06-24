const FotoInspecao = ({ url, alt = 'Foto' }) => {
    if (!url) return null;
    return (
        <div className="foto-wrapper" style={{ marginBottom: '4px' }}>
            <img src={url} alt={alt} className="foto-inspecao-print"
                style={{ width: '150px', height: '120px', objectFit: 'cover', display: 'block', margin: '0 auto' }} />
        </div>
    );
};

const RESULTADO_COLOR = {
    'OK': '#16a34a',
    'N/OK': '#dc2626',
    'Não': '#dc2626',
    'PD': '#d97706',
    'SG': '#2563eb',
};

const renderBlock = (block, blockIdx) => {
    if (block.tipo === 'comentario' || block.isComentarioGeral) {
        return (
            <div key={blockIdx} className="border border-black p-2 text-xs mb-1" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                <strong>Comentários Gerais: </strong>
                <span className="whitespace-pre-wrap">{block.comentarios || block.texto || ''}</span>
            </div>
        );
    }

    if (block.showOnlyPhotos) {
        return (
            <div key={blockIdx} className="mb-1" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                {block.descricao && <div className="text-xs mb-1">{block.descricao}</div>}
                <div className="grid grid-cols-3 gap-2" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                    {(block.fotos || []).map((foto, fi) => (
                        <div key={fi} className="text-center" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                            <FotoInspecao url={foto.url} alt={foto.legenda || `Foto ${fi + 1}`} />
                            {foto.legenda && <p style={{ fontSize: '9px', color: '#4b5563', marginTop: '2px' }}>{foto.legenda}</p>}
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Item normal
    const statusColor = RESULTADO_COLOR[block.resultado] || '#6b7280';
    const fotos = block.fotos || [];

    return (
        <table key={blockIdx} className="w-full border-collapse text-xs mb-1">
            <tbody>
                <tr className="avoid-break">
                    <td className="border border-black p-1 align-top font-medium" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                        {block.descricao || ''}
                    </td>
                    <td className="border border-black p-1 text-center align-top font-bold" style={{ width: '50px', color: statusColor }}>
                        {block.resultado || ''}
                    </td>
                </tr>
                {block.observacoes && (
                    <tr className="avoid-break">
                        <td colSpan="2" className="border border-black p-1" style={{ background: '#f9fafb' }}>
                            <span className="font-medium text-gray-500">Comentários: </span>
                            <span className="whitespace-pre-wrap">{block.observacoes}</span>
                        </td>
                    </tr>
                )}
                {fotos.length > 0 && (
                    <tr className="avoid-break" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                        <td colSpan="2" className="border border-black p-1">
                            <div className="grid grid-cols-3 gap-2" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                                {fotos.map((foto, fi) => (
                                    <div key={fi} className="text-center" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                                        <FotoInspecao url={foto.url} alt={foto.legenda || `Foto ${fi + 1}`} />
                                        {foto.legenda && <p style={{ fontSize: '9px', color: '#4b5563', marginTop: '2px' }}>{foto.legenda}</p>}
                                    </div>
                                ))}
                            </div>
                        </td>
                    </tr>
                )}
            </tbody>
        </table>
    );
};

export default function LocaisContentPage({ page, relatorio }) {
    const segments = page.segments || [];

    return (
        <div className="p-4">
            <div className="border border-black p-2 text-center mb-3">
                <h1 className="font-bold text-lg">VISTORIA TÉCNICA – LOCAIS INSPECIONADOS</h1>
            </div>

            {segments.map((segment, segIdx) => (
                <div key={segIdx} className="mb-3">
                    {segment.showHeader && (
                        <div className="border border-black p-2 mb-1 bg-gray-100" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                            <h2 className="font-bold text-sm">
                                {segment.local?.nome_local_exibicao || segment.local?.nome_local || `Local ${segIdx + 1}`}
                            </h2>
                            {segment.local?.descricao_geral && (
                                <p className="text-xs mt-1 whitespace-pre-wrap">{segment.local.descricao_geral}</p>
                            )}
                            {segment.local?.fotos && segment.local.fotos.length > 0 && (
                                <div className="grid grid-cols-3 gap-2 mt-2" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                                    {segment.local.fotos.slice(0, 9).map((foto, fi) => (
                                        <div key={fi} className="text-center" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                                            <FotoInspecao url={foto.url} alt={foto.legenda || `Foto ${fi + 1}`} />
                                            {foto.legenda && <p style={{ fontSize: '9px', color: '#4b5563' }}>{foto.legenda}</p>}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {(segment.items || []).map((block, blockIdx) => renderBlock(block, blockIdx))}
                </div>
            ))}
        </div>
    );
}