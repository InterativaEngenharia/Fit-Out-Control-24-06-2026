import { AssinaturasPage } from '@/components/relatorios/AssinaturasSection';

export default function ConclusaoPage({ relatorio }) {
    const hasConclusaoFinal = relatorio?.conclusao_final && relatorio.conclusao_final.trim();
    const hasConclusao = relatorio?.conclusao && relatorio.conclusao.trim();
    const assinaturas = (relatorio?.assinaturas || []).filter(ass =>
        (ass.nome && ass.nome.trim()) || (ass.parte && ass.parte.trim()) || (ass.assinatura_imagem && ass.assinatura_imagem.trim())
    );

    if (!hasConclusaoFinal && !hasConclusao && assinaturas.length === 0) return null;

    const conclusaoLabel = {
        'Aprovado com totalidade': { text: 'APROVADO COM TOTALIDADE', color: '#16a34a' },
        'Aprovado com ressalvas': { text: 'APROVADO COM RESSALVAS', color: '#d97706' },
        'Reprovado': { text: 'REPROVADO', color: '#dc2626' },
    };

    return (
        <div className="p-4">
            <div className="border border-black p-2 text-center mb-3">
                <h1 className="font-bold text-lg">CONCLUSÃO</h1>
            </div>

            {hasConclusao && (
                <div className="border border-black p-3 mb-3 text-center">
                    <span className="font-bold text-lg" style={{
                        color: (conclusaoLabel[relatorio.conclusao] || {}).color || '#000'
                    }}>
                        {(conclusaoLabel[relatorio.conclusao] || {}).text || relatorio.conclusao}
                    </span>
                </div>
            )}

            {hasConclusaoFinal && (
                <div className="border border-black p-3 mb-4 text-xs">
                    <p className="whitespace-pre-wrap">{relatorio.conclusao_final}</p>
                </div>
            )}

            {assinaturas.length > 0 && <AssinaturasPage assinaturas={assinaturas} />}
        </div>
    );
}