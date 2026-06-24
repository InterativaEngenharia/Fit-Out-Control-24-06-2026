import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const useCompressedImage = (url) => url;

const FotoInspecao = ({ url, alt = 'Foto' }) => {
    if (!url) return null;
    return (
        <div className="foto-wrapper" style={{ marginBottom: '4px' }}>
            <img src={url} alt={alt} className="foto-inspecao-print"
                style={{ width: '150px', height: '120px', objectFit: 'cover', display: 'block', margin: '0 auto' }} />
        </div>
    );
};

export default function DadosPage({ relatorio, empreendimento }) {
    return (
        <div className="p-4">
            {/* Cabeçalho da página */}
            <div className="border-b-2 border-black pb-2 mb-3">
                <div className="flex justify-between items-start">
                    <div className="w-full">
                        <div className="border border-black p-2 text-center">
                            <h1 className="font-bold text-lg">DADOS DA VISTORIA</h1>
                        </div>
                    </div>
                    <div className="text-sm border border-black ml-2 whitespace-nowrap">
                        <div className="p-1 border-b border-black"><strong>ENGª:</strong> {relatorio?.eng_responsavel || ''}</div>
                        <div className="p-1 border-b border-black"><strong>DATA:</strong> {relatorio?.data_vistoria ? format(new Date(relatorio.data_vistoria), 'dd/MM/yyyy', { locale: ptBR }) : ''}</div>
                        <div className="p-1"><strong>REVISÃO:</strong> {relatorio?.revisao || ''}</div>
                    </div>
                </div>
            </div>

            {/* Dados gerais */}
            <div className="border border-black p-3 mb-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                    <div><strong>Empreendimento:</strong> {empreendimento?.nome_empreendimento || '-'}</div>
                    <div><strong>Cliente:</strong> {relatorio?.cliente || '-'}</div>
                    <div className="col-span-2"><strong>Endereço:</strong> {relatorio?.endereco || empreendimento?.endereco_empreendimento || '-'}</div>
                    <div><strong>Consultor:</strong> {relatorio?.consultor_responsavel || '-'}</div>
                    <div><strong>Data do Relatório:</strong> {relatorio?.data_relatorio ? format(new Date(relatorio.data_relatorio), 'dd/MM/yyyy', { locale: ptBR }) : '-'}</div>
                </div>
            </div>

            {/* Objetivo */}
            {relatorio?.objetivo && (
                <div className="border border-black p-3 mb-3 text-xs">
                    <h2 className="font-bold text-sm mb-1">OBJETIVO</h2>
                    <p className="whitespace-pre-wrap">{relatorio.objetivo}</p>
                </div>
            )}

            {/* Instalações Gerais */}
            {relatorio?.instalacoes_geral && (
                <div className="border border-black p-3 mb-3 text-xs">
                    <h2 className="font-bold text-sm mb-1">INSTALAÇÕES GERAIS</h2>
                    <p className="whitespace-pre-wrap">{relatorio.instalacoes_geral}</p>
                </div>
            )}

        </div>
    );
}