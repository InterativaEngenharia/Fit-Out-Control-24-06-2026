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

export default function QuadrosPage({ relatorio }) {
    const quadros = relatorio?.quadros_gerais || [];
    if (quadros.length === 0) return null;

    return (
        <div className="p-4">
            <div className="border border-black p-2 text-center mb-3">
                <h1 className="font-bold text-lg">QUADROS GERAIS</h1>
            </div>

            {quadros.map((quadro, qIdx) => (
                <div key={qIdx} className="mb-4 border border-black p-2">
                    <div className="bg-gray-100 p-1 mb-2">
                        <h2 className="font-bold text-sm">
                            {quadro.nome_topico || `Quadro ${qIdx + 1}`}
                            {quadro.nome_local && ` — ${quadro.nome_local}`}
                        </h2>
                        {quadro.nomenclatura && <p className="text-xs">{quadro.nomenclatura}</p>}
                    </div>

                    {(quadro.itens && quadro.itens.length > 0) && (
                        <table className="w-full border-collapse text-xs mb-2">
                            <thead>
                                <tr className="bg-gray-200">
                                    <th className="border border-black p-1">Descrição</th>
                                    <th className="border border-black p-1" style={{ width: '50px' }}>Resultado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {quadro.itens.map((item, iIdx) => (
                                    <tr key={iIdx}>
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
                    )}

                    {quadro.itens_analisados && (
                        <p className="text-xs mb-2"><strong>Itens analisados:</strong> {quadro.itens_analisados}</p>
                    )}

                    {quadro.fotos && quadro.fotos.length > 0 && (
                        <div className="grid grid-cols-3 gap-2 mb-2">
                            {quadro.fotos.map((foto, fi) => (
                                <div key={fi} className="text-center">
                                    <FotoInspecao url={foto.url} alt={foto.legenda || `Foto ${fi + 1}`} />
                                    {foto.legenda && <p style={{ fontSize: '9px', color: '#4b5563', marginTop: '2px' }}>{foto.legenda}</p>}
                                </div>
                            ))}
                        </div>
                    )}

                    {quadro.notas && quadro.notas.length > 0 && (
                        <ul className="text-xs list-disc pl-4">
                            {quadro.notas.map((nota, ni) => <li key={ni}>{nota}</li>)}
                        </ul>
                    )}
                </div>
            ))}
        </div>
    );
}