import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const logoHorizontalUrl = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6844adf31622c5524c42a141/4bd521d1e_LOGOHORIZONTAl.png";

export default function ReportPageLayout({ children, pageNumber, totalPages, relatorio, empreendimento, pdfMode }) {
    const HEADER_HEIGHT = pageNumber > 1 ? '80px' : '0px';
    const FOOTER_HEIGHT = '45px';
    const isCover = pageNumber === 1;

    return (
        <div className="report-page w-full relative bg-white" style={{ overflow: 'hidden' }}>
            {!isCover && (
                <div className="flex justify-between items-center border-b border-gray-200 bg-white"
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, height: HEADER_HEIGHT, zIndex: 100, padding: '4px 8px', boxSizing: 'border-box' }}>
                    <img src={logoHorizontalUrl} alt="Logo Interativa" style={{ height: '32px', maxWidth: '120px', objectFit: 'contain' }} />
                    <div className="text-right" style={{ flex: 1, paddingLeft: '8px', overflow: 'hidden' }}>
                        <h2 className="font-bold text-gray-800 uppercase leading-tight truncate" style={{ fontSize: '10px' }}>
                            {relatorio?.titulo_relatorio || 'VISTORIA TÉCNICA'}
                        </h2>
                        <p className="text-gray-600 leading-tight truncate" style={{ fontSize: '9px' }}>
                            {empreendimento?.nome_empreendimento}{relatorio?.cliente ? ` - ${relatorio.cliente}` : ''}
                        </p>
                        <p className="font-medium text-gray-800 leading-tight" style={{ fontSize: '9px' }}>
                            {relatorio?.data_vistoria ? format(new Date(relatorio.data_vistoria), 'dd/MM/yyyy', { locale: ptBR }) : ''}
                        </p>
                    </div>
                </div>
            )}
            <div style={{ paddingTop: HEADER_HEIGHT, paddingBottom: FOOTER_HEIGHT, overflow: 'hidden', height: '100%' }}>
                {children}
            </div>
            {!isCover && (
                <div className="border-t border-gray-200 bg-gray-50 flex justify-between items-center text-gray-500"
                    style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: FOOTER_HEIGHT, padding: '4px 8px', boxSizing: 'border-box', fontSize: '9px' }}>
                    <div className="flex-1 text-left leading-tight truncate" style={{ paddingRight: '8px' }}>
                        <span className="font-medium">Arquivo: </span>
                        <span>{`VT-${relatorio?.id?.slice(-4)}.pdf`}</span>
                    </div>
                    <div className="flex-1 flex flex-col items-center leading-tight" style={{ fontSize: '8px' }}>
                        <span>INTERATIVA ENGENHARIA</span>
                        <span>www.interativaengenharia.com.br</span>
                    </div>
                    <div className="flex-1 text-right leading-tight" style={{ paddingLeft: '8px' }}>
                        <span>Página {pageNumber} de {totalPages}</span>
                    </div>
                </div>
            )}
        </div>
    );
}