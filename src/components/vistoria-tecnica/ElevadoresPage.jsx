const FotoInspecao = ({ url, alt = 'Foto' }) => {
    if (!url) return null;
    return (
        <img src={url} alt={alt} className="foto-inspecao-print"
            style={{ width: '150px', height: '120px', objectFit: 'cover', display: 'block', margin: '0 auto' }} />
    );
};

const RESULTADO_COLOR = {
    'OK': '#16a34a',
    'N/OK': '#dc2626',
    'PD': '#d97706',
    'SG': '#2563eb',
};

export default function ElevadoresPage({ relatorio }) {
    const elevadores = relatorio?.elevadores_monta_carga || [];
    if (elevadores.length === 0) return null;

    return (
        <div className="p-4">
            <div className="border border-black p-2 text-center mb-3">
                <h1 className="font-bold text-lg">ELEVADORES E MONTA-CARGA</h1>
            </div>

            {elevadores.map((elev, eIdx) => (
                <div key={eIdx} className="mb-4 border border-black p-2">
                    <div className="bg-gray-100 p-1 mb-2 flex justify-between items-center">
                        <h2 className="font-bold text-sm">
                            {elev.numero_item || `Item ${eIdx + 1}`}
                            {elev.local && ` — ${elev.local}`}
                        </h2>
                        {elev.resultado && (
                            <span className="font-bold text-sm" style={{ color: RESULTADO_COLOR[elev.resultado] || '#6b7280' }}>
                                {elev.resultado}
                            </span>
                        )}
                    </div>

                    {elev.descricao && <p className="text-xs mb-1"><strong>Descrição:</strong> {elev.descricao}</p>}
                    {elev.comentarios && <p className="text-xs mb-2 whitespace-pre-wrap">{elev.comentarios}</p>}

                    {elev.fotos && elev.fotos.length > 0 && (
                        <div className="grid grid-cols-3 gap-2 mb-2">
                            {elev.fotos.map((foto, fi) => (
                                <div key={fi} className="text-center">
                                    <FotoInspecao url={foto.url} alt={foto.legenda || `Foto ${fi + 1}`} />
                                    {foto.legenda && <p style={{ fontSize: '9px', color: '#4b5563', marginTop: '2px' }}>{foto.legenda}</p>}
                                </div>
                            ))}
                        </div>
                    )}

                    {elev.subitens && elev.subitens.length > 0 && (
                        <table className="w-full border-collapse text-xs mt-2">
                            <thead>
                                <tr className="bg-gray-200">
                                    <th className="border border-black p-1">Item</th>
                                    <th className="border border-black p-1">Descrição</th>
                                    <th className="border border-black p-1">Comentários</th>
                                    <th className="border border-black p-1" style={{ width: '50px' }}>Resultado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {elev.subitens.map((sub, sIdx) => (
                                    <tr key={sIdx}>
                                        <td className="border border-black p-1 text-center">{sub.numero_subitem || sIdx + 1}</td>
                                        <td className="border border-black p-1">{sub.descricao || ''}</td>
                                        <td className="border border-black p-1 whitespace-pre-wrap">{sub.comentarios || ''}</td>
                                        <td className="border border-black p-1 text-center font-bold" style={{
                                            color: RESULTADO_COLOR[sub.resultado] || '#6b7280'
                                        }}>{sub.resultado || ''}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            ))}
        </div>
    );
}