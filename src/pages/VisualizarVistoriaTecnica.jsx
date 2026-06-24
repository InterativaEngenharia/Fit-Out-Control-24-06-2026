import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { compressReportImages } from '@/lib/compressReportImages';
import { Button } from '@/components/ui/button';
import { Loader2, Printer, ArrowLeft, AlertTriangle } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { paginateContentForVistoriaTecnica } from '@/lib/reportPaginationVistoriaTecnica';
import ReportPageLayout from '@/components/vistoria-tecnica/ReportPageLayout';
import CoverPage from '@/components/vistoria-tecnica/CoverPage';
import DadosPage from '@/components/vistoria-tecnica/DadosPage';
import LocalizacaoPage from '@/components/vistoria-tecnica/LocalizacaoPage';
import ContentPage from '@/components/vistoria-tecnica/ContentPage';

const isValidId = (id) => id && typeof id === 'string' && id.length > 0;

const ReportContent = ({ relatorio, empreendimento, navigate }) => {
    const [isPrintingMode, setIsPrintingMode] = useState(false);

    // Paginação unificada de todo o conteúdo
    const contentPages = useMemo(() => {
        return paginateContentForVistoriaTecnica(relatorio);
    }, [relatorio]);

    const hasLocalizacao = !!relatorio?.foto_localizacao || (relatorio?.fotos_layout_proposto && relatorio.fotos_layout_proposto.length > 0);

    const hasPhotos = useMemo(() => {
        const locais = relatorio?.locais || [];
        const quadros = relatorio?.quadros_gerais || [];
        const elevadores = relatorio?.elevadores_monta_carga || [];
        return locais.some(l => (l.fotos?.length || 0) > 0 || (l.itens_inspecao || []).some(i => (i.fotos?.length || 0) > 0))
            || quadros.some(q => (q.fotos?.length || 0) > 0)
            || elevadores.some(e => (e.fotos?.length || 0) > 0);
    }, [relatorio]);

    const totalPages = 1 + 1 + (hasLocalizacao ? 1 : 0) + contentPages.length + (hasPhotos ? 1 : 0);

    const handlePrint = async () => {
        setIsPrintingMode(true);
        await new Promise(resolve => setTimeout(resolve, 500));
        window.print();
        setTimeout(() => setIsPrintingMode(false), 1000);
    };

    let currentPage = 1;

    return (
        <div className="bg-gray-200 print:bg-white min-h-screen font-sans">
            <div className="no-print shadow-sm border-b p-4 mb-4 bg-white">
                <div className="flex justify-between items-center max-w-4xl mx-auto">
                    <Button onClick={() => navigate(-1)} variant="outline"><ArrowLeft className="w-4 h-4 mr-2" />Voltar</Button>
                    <h1 className="text-xl font-semibold text-gray-800">Visualizar Vistoria Técnica</h1>
                    <Button onClick={handlePrint} className="bg-green-600 hover:bg-green-700 text-white"><Printer className="w-4 h-4 mr-2" />Gerar PDF</Button>
                </div>
            </div>
            <div className="report-container max-w-4xl mx-auto" style={{ padding: 0 }}>
                {/* Capa */}
                <ReportPageLayout pageNumber={currentPage++} totalPages={totalPages} relatorio={relatorio} empreendimento={empreendimento} pdfMode={isPrintingMode}>
                    <CoverPage relatorio={relatorio} empreendimento={empreendimento} pdfMode={isPrintingMode} />
                </ReportPageLayout>

                {/* Dados Gerais */}
                <ReportPageLayout pageNumber={currentPage++} totalPages={totalPages} relatorio={relatorio} empreendimento={empreendimento} pdfMode={isPrintingMode}>
                    <DadosPage relatorio={relatorio} empreendimento={empreendimento} />
                </ReportPageLayout>

                {/* Foto de Localização */}
                {hasLocalizacao && (
                    <ReportPageLayout pageNumber={currentPage++} totalPages={totalPages} relatorio={relatorio} empreendimento={empreendimento} pdfMode={isPrintingMode}>
                        <LocalizacaoPage relatorio={relatorio} />
                    </ReportPageLayout>
                )}

                {/* Conteúdo paginado (documentação, locais, quadros, elevadores, conclusão) */}
                {contentPages.map((page, index) => (
                    <ReportPageLayout key={`content-page-${index}`} pageNumber={currentPage++} totalPages={totalPages} relatorio={relatorio} empreendimento={empreendimento} pdfMode={isPrintingMode}>
                        <ContentPage page={page} />
                    </ReportPageLayout>
                ))}

                {/* QR Code para galeria de fotos */}
                {hasPhotos && (
                    <ReportPageLayout pageNumber={currentPage++} totalPages={totalPages} relatorio={relatorio} empreendimento={empreendimento} pdfMode={isPrintingMode}>
                        <QRCodePage relatorio={relatorio} />
                    </ReportPageLayout>
                )}
            </div>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@700&family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap');

                * {
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                    color-adjust: exact !important;
                }

                @page { size: A4 portrait; margin: 0; }

                .report-page {
                    width: 210mm;
                    height: 297mm;
                    position: relative;
                    background: white;
                    overflow: hidden;
                }

                .foto-inspecao-print {
                    max-width: 150px !important;
                    max-height: 120px !important;
                    width: 150px !important;
                    height: 120px !important;
                    object-fit: cover !important;
                }

                @media screen {
                    .report-page {
                        margin: 20px auto;
                        box-shadow: 0 0 10px rgba(0,0,0,0.1);
                    }
                }

                @media print {
                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        color-adjust: exact !important;
                    }

                    .no-print, aside, header, nav { display: none !important; }

                    html, body, * {
                        overflow: visible !important;
                        -ms-overflow-style: none !important;
                        scrollbar-width: none !important;
                    }

                    *::-webkit-scrollbar { display: none !important; }

                    html, body {
                        margin: 0 !important;
                        padding: 0 !important;
                        background: white !important;
                        width: 210mm !important;
                        height: auto !important;
                    }

                    body, body > div, main {
                        padding: 0 !important;
                        margin: 0 !important;
                        width: 100% !important;
                    }

                    .lg\\\\:pl-72 { padding-left: 0 !important; }

                    .report-container {
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 210mm !important;
                    }

                    .report-page {
                        page-break-after: always;
                        page-break-inside: avoid;
                        width: 210mm !important;
                        height: 297mm !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        box-shadow: none !important;
                        overflow: hidden !important;
                    }

                    .report-page:last-child { page-break-after: auto; }

                    img { max-width: 100%; }
                    table { page-break-inside: auto; }
                    tr { page-break-inside: avoid; }

                    .foto-wrapper {
                        margin-bottom: 4px !important;
                        page-break-inside: avoid !important;
                        display: block !important;
                    }

                    .foto-inspecao-print {
                        max-width: 150px !important;
                        max-height: 120px !important;
                        width: 150px !important;
                        height: 120px !important;
                        display: block !important;
                        margin: 0 auto !important;
                        object-fit: cover !important;
                        page-break-inside: avoid !important;
                    }
                }
            `}</style>
        </div>
    );
};

const QRCodePage = ({ relatorio }) => {
    const allPhotos = useMemo(() => {
        const locais = relatorio?.locais || [];
        const quadros = relatorio?.quadros_gerais || [];
        const elevadores = relatorio?.elevadores_monta_carga || [];
        return [
            ...locais.flatMap(l => [
                ...(l.fotos || []),
                ...(l.itens_inspecao || []).flatMap(i => i.fotos || [])
            ]),
            ...quadros.flatMap(q => q.fotos || []),
            ...elevadores.flatMap(e => e.fotos || []),
        ].filter(f => f && f.url);
    }, [relatorio]);

    if (allPhotos.length === 0) {
        return (
            <div className="p-6 text-center flex flex-col items-center justify-center h-full">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Galeria de Imagens</h2>
                <p className="text-gray-600">Nenhuma imagem encontrada neste relatório.</p>
            </div>
        );
    }

    const galleryUrl = `${window.location.origin}${createPageUrl(`GaleriaVistoriaTerminalidade?relatorioId=${relatorio.id}`)}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(galleryUrl)}`;

    return (
        <div className="p-8 flex flex-col items-center justify-center h-full">
            <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">
                Galeria de Imagens do Relatório
            </h2>
            <div className="text-center bg-white p-8 rounded-lg shadow-lg border-2 border-gray-200 max-w-md">
                <img src={qrCodeUrl} alt="QR Code - Galeria de Imagens" className="w-72 h-72 mx-auto mb-6 rounded-lg border" />
                <h2 className="text-2xl font-bold mb-2">Acesse a Galeria Completa</h2>
                <p className="text-gray-600 mb-6 border-b pb-4">
                    {allPhotos.length} imagens do relatório
                </p>
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <p className="text-sm"><strong>Escaneie o QR Code</strong> para acessar a galeria completa com todas as imagens do relatório em alta resolução.</p>
                </div>
            </div>
        </div>
    );
};

export default function VisualizarVistoriaTecnica() {
    const navigate = useNavigate();
    const location = useLocation();
    const relatorioId = new URLSearchParams(location.search).get('vistoriaId') || new URLSearchParams(location.search).get('relatorioId');

    const [relatorio, setRelatorio] = useState(null);
    const [empreendimento, setEmpreendimento] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!isValidId(relatorioId)) {
            setError("ID do relatório é inválido ou não foi fornecido.");
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                setLoading(true);
                const relatorioData = await base44.entities.VistoriaTecnica.get(relatorioId);
                if (!relatorioData) throw new Error("Relatório não encontrado.");

                const empreendimentoData = await base44.entities.Empreendimento.get(relatorioData.id_empreendimento);
                if (!empreendimentoData) throw new Error("Empreendimento associado não encontrado.");

                const [compressedRelatorio, compressedEmpreendimento] = await Promise.all([
                    compressReportImages(relatorioData),
                    compressReportImages(empreendimentoData),
                ]);
                setRelatorio(compressedRelatorio);
                setEmpreendimento(compressedEmpreendimento);
                setError(null);
            } catch (err) {
                setError(err.message);
                setRelatorio(null);
                setEmpreendimento(null);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [relatorioId]);

    useEffect(() => {
        const originalColorScheme = document.documentElement.style.colorScheme;
        document.documentElement.style.colorScheme = 'light';

        let metaColorScheme = document.querySelector('meta[name="color-scheme"]');
        let metaWasCreated = false;
        if (!metaColorScheme) {
            metaColorScheme = document.createElement('meta');
            metaColorScheme.name = 'color-scheme';
            document.head.appendChild(metaColorScheme);
            metaWasCreated = true;
        }
        const originalMetaContent = metaColorScheme.content;
        metaColorScheme.content = 'light only';

        return () => {
            document.documentElement.style.colorScheme = originalColorScheme;
            if (metaWasCreated && metaColorScheme.parentNode) {
                metaColorScheme.parentNode.removeChild(metaColorScheme);
            } else if (metaColorScheme) {
                metaColorScheme.content = originalMetaContent;
            }
        };
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
                <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
                <p className="mt-4 text-gray-600">Carregando relatório...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-red-50 p-4">
                <div className="bg-white p-8 rounded-lg shadow-md text-center">
                    <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-red-700 mb-2">Erro ao carregar relatório</h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <Button onClick={() => navigate(-1)}><ArrowLeft className="mr-2 h-4 w-4" /> Voltar</Button>
                </div>
            </div>
        );
    }

    return <ReportContent relatorio={relatorio} empreendimento={empreendimento} navigate={navigate} />;
}