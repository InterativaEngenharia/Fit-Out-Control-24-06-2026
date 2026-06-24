export default function LocalizacaoPage({ relatorio }) {
    const hasFotoLocalizacao = !!relatorio?.foto_localizacao;
    const hasLayoutProposto = relatorio?.fotos_layout_proposto && relatorio.fotos_layout_proposto.length > 0;
    if (!hasFotoLocalizacao && !hasLayoutProposto) return null;

    return (
        <div className="p-4">
            <div className="border border-black p-2 text-center mb-3">
                <h1 className="font-bold text-lg">FOTO DE LOCALIZAÇÃO</h1>
            </div>
            <div className="border border-black p-3 flex justify-center">
                <img
                    src={relatorio.foto_localizacao}
                    alt="Localização"
                    style={{ maxWidth: '100%', maxHeight: '500px', objectFit: 'contain' }}
                />
            </div>

            {/* Fotos do layout proposto */}
            {relatorio?.fotos_layout_proposto && relatorio.fotos_layout_proposto.length > 0 && (
                <div className="border border-black p-3 text-xs mt-3">
                    <h2 className="font-bold text-sm mb-2">LAYOUT PROPOSTO</h2>
                    <div className="grid grid-cols-3 gap-2">
                        {relatorio.fotos_layout_proposto.map((foto, idx) => (
                            <div key={idx} className="text-center">
                                <img src={foto.url} alt={foto.legenda || `Layout ${idx + 1}`} style={{ width: '100%', height: '120px', objectFit: 'cover' }} />
                                {foto.legenda && <p className="mt-1" style={{ fontSize: '9px' }}>{foto.legenda}</p>}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}