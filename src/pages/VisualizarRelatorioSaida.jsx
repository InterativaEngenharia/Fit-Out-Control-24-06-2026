import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowLeft, Loader2, AlertTriangle, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

const isValidId = (id) => id && String(id).trim() !== '' && !['null', 'undefined'].includes(String(id).toLowerCase());

const blueColor = '#2A3E84';
const redColor = '#CE2D2D';

const compressImage = (url, maxWidth = 800, quality = 0.7) => {
  return new Promise((resolve) => {
    if (!url || typeof url !== 'string' || url.startsWith('data:image')) { resolve(url); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width, height = img.height;
      if (width > maxWidth) { height *= maxWidth / width; width = maxWidth; }
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(url);
    img.src = url;
  });
};

const useCompressedImage = (url, maxWidth = 400, quality = 0.7) => {
  const [compressed, setCompressed] = useState(url);
  useEffect(() => {
    if (url && url.startsWith('http')) compressImage(url, maxWidth, quality).then(setCompressed);
    else setCompressed(url);
  }, [url]);
  return compressed;
};

const CoverPage = ({ relatorio, empreendimento, unidade }) => {
  const year = new Date(relatorio?.data_saida || Date.now()).getFullYear();
  const coverFrameUrl = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/dca667b3d_erasebg-transformed.png";
  const redDecorUrl = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6844adf31622c5524c42a141/513d57969_Designsemnome2.png';
  const bottomRightUrl = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6844adf31622c5524c42a141/10e9b2570_erasebg-transformed.png';
  const logoUrl = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/1a0999f3c_logo_Interativa_letra_branca_sem_fundo_gg.png";
  const logoWhiteUrl = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6844adf31622c5524c42a141/22086ec44_LOGOPNG-branco.png";
  const fotoEmp = empreendimento?.foto_empreendimento || 'https://images.unsplash.com/photo-1519947486511-46149fa0a254?w=800&q=80';
  const responsaveis = relatorio?.endereco_capa || empreendimento?.texto_capa_rodape || [empreendimento?.cli_empreendimento, empreendimento?.nome_empreendimento].filter(Boolean).join(' | ');

  return (
    <div className="report-page relative w-full h-full bg-white font-sans" style={{ margin: 0, padding: 5, overflow: 'visible' }}>
      <div className="absolute w-full h-full bg-center bg-no-repeat z-10" style={{ backgroundImage: `url(${fotoEmp})`, backgroundSize: 'cover', opacity: 0.2, top: '-10px', left: '-10px', width: 'calc(100% + 20px)', height: 'calc(100% + 20px)' }} />
      <div className="absolute top-0 left-0 w-full h-full bg-contain bg-left-top bg-no-repeat z-20" style={{ backgroundImage: `url(${coverFrameUrl})`, height: '150%' }} />
      <div className="absolute z-50" style={{ top: '25px', left: '11px', width: '350px', height: '170px' }}>
        <img src={logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>
      <div className="absolute flex items-center justify-center z-40" style={{ top: '23%', left: '11%', width: '22.7%', height: '25%', transform: 'rotate(27deg)' }}>
        <span className="font-normal" style={{ fontSize: '60px', fontFamily: "'Inter', sans-serif", color: 'white' }}>{year}</span>
      </div>
      <div className="absolute z-30" style={{ top: '8%', right: '8%', width: '50%', textAlign: 'left' }}>
        <h1 style={{ fontFamily: "'Inter', sans-serif", fontSize: '64px', fontWeight: 'bold', color: '#394557', lineHeight: '1.1' }}>LAUDO</h1>
        <h2 style={{ fontFamily: "'Inter', sans-serif", fontSize: '29.5px', color: redColor, letterSpacing: '4px' }}>{relatorio?.subtitulo_capa || 'SAÍDA DE LOCATÁRIO'}</h2>
      </div>
      <div className="absolute z-30" style={{ top: '50%', right: '2%', width: '40%', textAlign: 'center' }}>
        <h1 className="font-black uppercase" style={{ fontSize: '28px', fontFamily: "'Inter', sans-serif", color: 'black' }}>{relatorio?.locatario || unidade?.cliente_unidade || 'Locatário'}</h1>
        <h2 className="text-gray-600 font-medium" style={{ fontSize: '16px' }}>{relatorio?.unidade_exibicao || unidade?.unidade_empreendimento || ''}</h2>
      </div>
      <div className="absolute z-20" style={{ top: '-350px', right: '-30%', width: '1700px', height: '1150px', backgroundColor: redColor, WebkitMaskImage: `url(${redDecorUrl})`, maskImage: `url(${redDecorUrl})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />
      <div className="absolute z-50" style={{ top: '-10%', right: '-20%', width: '1800px', height: '800px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <img src={logoWhiteUrl} alt="Logo branco" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>
      <div className="absolute right-0 w-full h-full bg-no-repeat z-40" style={{ bottom: '-5%', backgroundImage: `url('${bottomRightUrl}')`, height: '1000%', backgroundSize: '230% auto', backgroundPosition: '65% 100%' }} />
      <div className="absolute z-10" style={{ bottom: '0%', left: '0%', width: '450px', height: '800px', borderRadius: '8px', overflow: 'hidden', clipPath: 'polygon(0 0%, 100% 23%, 100% 100%, 0% 100%)' }}>
        <img src={fotoEmp} alt={empreendimento?.nome_empreendimento} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <div className="absolute flex items-center justify-center z-50" style={{ bottom: '0', left: '0', right: '0', height: '65px', backgroundColor: redColor, clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 5% 100%)', paddingLeft: '15%', paddingRight: '5%' }}>
        <span className="text-white w-full" style={{ fontSize: '20px', fontFamily: 'Poppins', textAlign: 'center' }}>{responsaveis}</span>
      </div>
    </div>
  );
};

const DadosPage = ({ relatorio, empreendimento, unidade }) => {
  const representantesArray = relatorio?.representantes
    ? relatorio.representantes.split('\n').filter(r => r.trim())
    : [];

  return (
    <div className="px-4 py-1">
      <div className="text-sm font-bold text-white p-2 rounded-md text-center mb-2" style={{ backgroundColor: blueColor }}>DADOS DO EMPREENDIMENTO E VISTORIA</div>
      <div className="space-y-2 p-3 border rounded-md text-xs">
        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
          <div><p className="font-semibold text-gray-700">Empreendimento:</p><span>{empreendimento?.nome_empreendimento || '-'}</span></div>
          <div><p className="font-semibold text-gray-700">Unidade:</p><span>{unidade?.unidade_empreendimento || '-'}</span></div>
          <div className="col-span-2"><p className="font-semibold text-gray-700">Endereço:</p><span>{empreendimento?.endereco_empreendimento || '-'}</span></div>
          <div><p className="font-semibold text-gray-700">Data da 1ª Vistoria:</p><span>{relatorio?.data_saida ? format(new Date(relatorio.data_saida), 'dd/MM/yyyy', { locale: ptBR }) : '-'}</span></div>
          <div><p className="font-semibold text-gray-700">Data da 2ª Vistoria:</p><span>{relatorio?.data_segunda_vistoria ? format(new Date(relatorio.data_segunda_vistoria), 'dd/MM/yyyy', { locale: ptBR }) : '-'}</span></div>
          <div><p className="font-semibold text-gray-700">Locatário:</p><span>{relatorio?.locatario || '-'}</span></div>
          <div><p className="font-semibold text-gray-700">Consultor:</p><span>{relatorio?.consultor_responsavel || '-'}</span></div>
          <div><p className="font-semibold text-gray-700">Revisão:</p><span>{relatorio?.revisao || '-'}</span></div>
        </div>
        <div className="border-t pt-2">
          <p className="font-semibold text-gray-700 mb-1">Data do Envio do Relatório:</p>
          <span>{relatorio?.data_relatorio ? format(new Date(relatorio.data_relatorio), 'dd/MM/yyyy', { locale: ptBR }) : '-'}</span>
        </div>
        {representantesArray.length > 0 && (
          <div className="border-t pt-2">
            <p className="font-semibold text-gray-700 mb-1">Representantes:</p>
            <div className="space-y-0.5">
              {representantesArray.map((rep, idx) => (
                <p key={idx} className="text-gray-600">{rep}</p>
              ))}
            </div>
          </div>
        )}
        {relatorio?.texto_os_proposta && <div className="border-t pt-2"><p className="font-semibold text-gray-700 mb-1">OS / Proposta:</p><span>{relatorio.texto_os_proposta}</span></div>}
      </div>
    </div>
  );
};

const CompressedPhoto = ({ url, legenda }) => {
  const [compressed, setCompressed] = useState(url);
  useEffect(() => { if (url && url.startsWith('http')) compressImage(url, 1200, 0.9).then(setCompressed); }, [url]);
  return (
    <div style={{ border: '1px solid #ddd', borderRadius: '4px', backgroundColor: '#f9fafb', overflow: 'hidden' }}>
      <div style={{ width: '100%', height: '220px', padding: '8px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <img src={compressed} alt={legenda || ''} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' }} />
      </div>
      {legenda && <p className="text-xs font-medium text-black text-center" style={{ padding: '4px 8px 4px', borderTop: '1px solid #eee', backgroundColor: '#fff', wordBreak: 'break-word', minHeight: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>{legenda}</p>}
    </div>
  );
};

const DeclaracoesGrid = ({ items }) => {
  const declarativeText = items.find(i => i.isDeclarativeText);
  const sigs = items.filter(i => i.isSignatureBlock);

  // Find by label regardless of page split
  const locatario      = sigs.find(s => s.pergunta?.includes('LOCAT'));
  const consultor      = sigs.find(s => s.pergunta?.includes('CONSULTOR'));
  const proprietarios  = sigs.filter(s => s.pergunta?.includes('PROPRIET'));
  const prop1b         = proprietarios[0];
  const prop2          = proprietarios[1];
  const condominios    = sigs.filter(s => s.pergunta?.includes('CONDOM'));
  const cond1          = condominios[0];
  const cond2          = condominios[1];

  const SigCell = ({ item }) => {
    if (!item) return <div className="border border-gray-300 p-2 bg-gray-50"></div>;
    return (
      <div className="border border-gray-300 p-2">
        <div className="font-semibold text-gray-800 mb-1 text-xs">{item.pergunta}</div>
        {item.assinatura ? (
          <div className="mb-1"><img src={item.assinatura} alt="Assinatura" style={{maxHeight:'48px',objectFit:'contain'}} /></div>
        ) : (
          <div className="border-b border-gray-400 my-6"></div>
        )}
        {item.observacao && <div className="text-blue-700 font-medium text-xs">{item.observacao}</div>}
        {item.resposta && item.resposta !== '-' && item.resposta !== '' && <div className="text-gray-700 text-xs">{item.resposta}</div>}
      </div>
    );
  };

  return (
    <div className="border border-gray-300 rounded text-xs overflow-hidden">
      {declarativeText && (
        <div className="border-b border-gray-300 p-2 bg-blue-50">
          <ul className="list-disc list-inside text-gray-700"><li>{declarativeText.pergunta}</li></ul>
        </div>
      )}
      {(locatario || consultor) && (
        <div className="grid grid-cols-2 border-b border-gray-300">
          <SigCell item={locatario} />
          <SigCell item={consultor} />
        </div>
      )}
      {(prop1b || prop2) && (
        <div className="grid grid-cols-2 border-b border-gray-300">
          <SigCell item={prop1b} />
          <SigCell item={prop2} />
        </div>
      )}
      {cond1 && <div className="border-b border-gray-300"><SigCell item={cond1} /></div>}
      {cond2 && <div><SigCell item={cond2} /></div>}
    </div>
  );
};

const QRCodePage = ({ relatorioId, relatorio, empreendimento }) => {
  const galeriaUrl = `${window.location.origin}/GaleriaRelatorio?relatorioId=${relatorioId}&tipo=saida`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(galeriaUrl)}`;

  // Conta total de imagens do relatório
  const totalFotos = (() => {
    try {
      const fotos = relatorio?.fotos_secoes || {};
      const detalhamento = relatorio?.detalhamento_adequacoes || {};
      const layout = (relatorio?.layout_existente?.length || 0) + (relatorio?.layout_acordado?.length || 0);
      let count = layout;
      Object.values(fotos).forEach(arr => { if (Array.isArray(arr)) count += arr.length; });
      Object.values(detalhamento).forEach(area => {
        if (area?.situacao_atual?.fotos) count += area.situacao_atual.fotos.length;
        if (area?.situacao_adequada?.fotos) count += area.situacao_adequada.fotos.length;
      });
      return count;
    } catch { return 0; }
  })();

  return (
    <div className="px-8 py-4 flex flex-col items-center justify-center h-full">
      <h2 className="text-2xl font-bold text-gray-800 mb-8">Galeria de Imagens do Relatório</h2>
      <div className="border border-gray-200 rounded-2xl p-10 flex flex-col items-center gap-4 bg-white shadow-sm" style={{ maxWidth: '420px', width: '100%' }}>
        <img src={qrUrl} alt="QR Code Galeria" style={{ width: '240px', height: '240px' }} />
        <div className="text-center">
          <p className="text-xl font-bold text-gray-800">Acesse a Galeria Completa</p>
          {totalFotos > 0 && <p className="text-sm mt-1 text-gray-700">{totalFotos} imagens do relatório</p>}
        </div>
        <div className="rounded-lg p-4 text-center text-sm" style={{ backgroundColor: '#EBF3FF', width: '100%' }}>
          <span className="font-bold">Escaneie o QR Code</span> para acessar a galeria completa com todas as imagens do relatório em alta resolução.
        </div>
        <div className="w-full pt-2 border-t border-gray-100">
          <p className="text-xs text-gray-500 mb-1">Link da galeria:</p>
          <p className="text-xs break-all" style={{ color: blueColor }}>{galeriaUrl}</p>
        </div>
      </div>
    </div>
  );
};

const ContentPage = ({ sections }) => (
  <div className="px-4 py-1" style={{ overflow: 'hidden' }}>
    {sections.map(({ secaoName, items, isLayoutPage, layoutExistente, layoutAcordado }, sIdx) => {
      if (isLayoutPage && secaoName === 'LAYOUTS_UNIFIED') {
        return (
          <div key={sIdx}>
            {layoutExistente && layoutExistente.length > 0 && (
              <div className="mb-6">
                <div className="text-base font-bold text-white p-2 rounded-md mb-2" style={{ backgroundColor: blueColor }}>LAYOUT EXISTENTE</div>
                <div className="grid grid-cols-1 gap-3">
                  {layoutExistente.map((foto, idx) => (
                    <div key={idx} className="border border-gray-300 rounded-md overflow-hidden bg-white">
                      <div className="flex items-center justify-center p-4" style={{ height: '350px', backgroundColor: '#f9fafb' }}>
                        <img src={foto.url} alt={`Layout Existente ${idx + 1}`} className="max-w-full max-h-full object-contain" />
                      </div>
                      {foto.legenda && <p className="p-2 text-xs bg-gray-50 border-t text-gray-600 line-clamp-2">{foto.legenda}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {layoutAcordado && layoutAcordado.length > 0 && (
              <div>
                <div className="text-base font-bold text-white p-2 rounded-md mb-2" style={{ backgroundColor: blueColor }}>LAYOUT ACORDADO</div>
                <div className="grid grid-cols-1 gap-3">
                  {layoutAcordado.map((foto, idx) => (
                    <div key={idx} className="border border-gray-300 rounded-md overflow-hidden bg-white">
                      <div className="flex items-center justify-center p-4" style={{ height: '350px', backgroundColor: '#f9fafb' }}>
                        <img src={foto.url} alt={`Layout Acordado ${idx + 1}`} className="max-w-full max-h-full object-contain" />
                      </div>
                      {foto.legenda && <p className="p-2 text-xs bg-gray-50 border-t text-gray-600 line-clamp-2">{foto.legenda}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }

      const isDocChecklistSecao = secaoName === '2 - CHECK-LIST DE DOCUMENTAÇÃO' || secaoName === 'CHECK-LIST DE DOCUMENTAÇÃO';
      return (
        <div key={sIdx} className="mb-2">
          <div className="text-base font-bold text-white p-2 rounded-md mb-2" style={{ backgroundColor: blueColor }}>{secaoName}</div>
          {isDocChecklistSecao ? (
            <div className="border border-gray-300 rounded mb-3 text-xs overflow-hidden">
              {items.map((item, idx) => (
                <div key={idx} className="border-b border-gray-300 last:border-b-0">
                  <div className="p-3 bg-gray-50 font-semibold text-gray-700 border-b border-gray-300">{item.pergunta}</div>
                  <div className="p-3">
                    {item.resposta && item.resposta !== '-' && (
                      <div className="mb-2">
                        {item.resposta === 'Conforme' || item.resposta === 'Pendente' ? (
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                            item.resposta === 'Conforme' ? 'bg-green-100 text-green-800' :
                            item.resposta === 'Pendente' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-700'
                          }`}>{item.resposta}</span>
                        ) : (
                          <p className="text-gray-700">{item.resposta}</p>
                        )}
                      </div>
                    )}
                    {item.observacao && item.observacao.trim() !== '' && (
                      <p className="text-gray-600" style={{ fontStyle: 'italic' }}>{item.observacao}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : secaoName?.includes('DECLARA') ? (
            <DeclaracoesGrid items={items} />
          ) : (
            <table className="w-full border-collapse border border-gray-300 text-xs mb-3">
              <tbody>
                {items.map((item, idx) => (
                    <React.Fragment key={idx}>
                      {item.pergunta?.startsWith('ÁREA') && idx > 0 && (
                        <tr><td className="border-0 p-0" style={{ height: '10px', backgroundColor: '#d1d5db' }}></td></tr>
                      )}
                      {!item.isConsideracoesText && (
                        <tr style={{ backgroundColor: item.pergunta?.startsWith('ÁREA') ? '#e8edf8' : '#f9fafb' }}>
                          <td className="border border-gray-300 p-2 font-semibold" style={{ width: '100%', color: item.pergunta?.startsWith('ÁREA') ? blueColor : '#374151' }}>{item.pergunta}</td>
                        </tr>
                      )}
                      {item.tituloArea && item.tituloArea.trim() !== '' && (
                      <tr>
                        <td className="border border-gray-300 p-2">
                          <p className="font-bold uppercase" style={{ color: '#111827', fontSize: '11px' }}>{item.tituloArea}</p>
                        </td>
                      </tr>
                      )}
                      {(item.isConsideracoesText || (item.resposta && item.resposta !== '-') || item.assinatura || (item.observacao && item.observacao.trim()) || (item.fotos && item.fotos.length > 0)) && (
                      <tr>
                        <td className="border border-gray-300 p-2">
                          {item.isConsideracoesText ? (
                            <span className="text-gray-800" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{item.pergunta}</span>
                          ) : item.assinatura ? (
                            <img src={item.assinatura} alt="Assinatura" className="max-h-16 object-contain" />
                          ) : item.resposta && item.resposta !== '-' ? (
                            ['Sim', 'Não', 'N/A', 'Conforme', 'Pendente'].includes(item.resposta) ? (
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                                item.resposta === 'Sim' || item.resposta === 'Conforme' ? 'bg-green-100 text-green-800' :
                                item.resposta === 'Não' || item.resposta === 'Pendente' ? 'bg-red-100 text-red-800' :
                                'bg-gray-100 text-gray-700'
                              }`}>{item.resposta}</span>
                            ) : (
                              <span className="text-gray-800" style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>{item.resposta}</span>
                            )
                          ) : null}
                          {item.observacao && item.observacao.trim() !== '' && (
                            <div className="mt-2 p-1 rounded" style={{ backgroundColor: '#f0f8ff' }}>
                              {item.pergunta?.startsWith('ÁREA') && <strong className="text-xs text-gray-700">Detalhamento das adequações:</strong>}
                              <p className="text-xs text-gray-600 whitespace-pre-wrap mt-1">{item.observacao}</p>
                            </div>
                          )}
                          {item.fotos && item.fotos.length > 0 && (
                            <div className="mt-2">
                              <strong className="text-xs text-gray-700 block mb-2">Registro Fotográfico:</strong>
                              <div className="grid grid-cols-2 gap-3">
                                {item.fotos.map((foto, fIdx) => (
                                  <CompressedPhoto key={fIdx} url={typeof foto === 'string' ? foto : foto.url} legenda={foto.legenda} />
                                ))}
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                      )}
                    </React.Fragment>
                ))}
              </tbody>
            </table>
          )}
        </div>
      );
    })}
  </div>
);

const ReportPageLayout = ({ children, pageNumber, totalPages, relatorio, empreendimento }) => {
  const [logo, setLogo] = useState("https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6844adf31622c5524c42a141/4bd521d1e_LOGOHORIZONTAl.png");
  const HEADER = pageNumber > 1 ? '60px' : '0px';
  const FOOTER = pageNumber > 1 ? '35px' : '0px';
  return (
    <div className="report-page">
      {pageNumber > 1 && (
        <div className="flex justify-between items-center border-b border-gray-200 bg-white" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: HEADER, zIndex: 100, padding: '4px 8px' }}>
          <img src={logo} alt="Logo" style={{ height: '32px', maxWidth: '120px', objectFit: 'contain' }} />
          <div className="text-right" style={{ flex: 1, paddingLeft: '8px' }}>
            <h2 className="text-[10px] font-bold text-gray-800 uppercase truncate">{relatorio?.nome_relatorio || 'RELATÓRIO DE SAÍDA'}</h2>
            <p className="text-[9px] text-gray-600 truncate">{empreendimento?.nome_empreendimento} - {relatorio?.locatario}</p>
            <p className="text-[9px] font-medium text-gray-800">{relatorio?.data_saida ? format(new Date(relatorio.data_saida), 'dd/MM/yyyy', { locale: ptBR }) : ''}</p>
          </div>
        </div>
      )}
      <div className="page-content" style={{ paddingTop: HEADER, paddingBottom: FOOTER, minHeight: 'calc(297mm - ' + HEADER + ' - ' + FOOTER + ')', maxHeight: 'calc(297mm - ' + HEADER + ' - ' + FOOTER + ')', overflow: 'hidden' }}>
        {children}
      </div>
      {pageNumber > 1 && (
        <div className="border-t border-gray-200 bg-gray-50 flex justify-between items-center text-[9px] text-gray-500" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: FOOTER, padding: '4px 8px', zIndex: 100, pointerEvents: 'none' }}>
          <div className="flex-1 text-left"><span className="font-medium">Arquivo: </span><span>{relatorio?.nome_arquivo || `RS-${relatorio?.id?.slice(-4)}.pdf`}</span></div>
          <div className="flex-1 flex flex-col items-center"><span>INTERATIVA ENGENHARIA</span><span>www.interativaengenharia.com.br</span></div>
          <div className="flex-1 text-right">Página {pageNumber} de {totalPages}</div>
        </div>
      )}
    </div>
  );
};

const CHECKLIST_KEYS = [

  { pergunta: 'Utiliza depósitos em áreas comuns da edificação?', key: 'depositos_areas_comuns' },
  { pergunta: 'Possui sistema de Ar Condicionado adicional, além do disponibilizado pelo condomínio?', key: 'ar_condicionado_adicional' },
  { pergunta: 'Possui sistema de Geração de Energia adicional, além do disponibilizado pelo condomínio?', key: 'geracao_energia_adicional' },
  { pergunta: 'Possui outras intervenções, ambientes ou equipamentos em áreas comuns da edificação?', key: 'intervencoes_areas_comuns' },
  { pergunta: 'Existem sanitários adicionais no pavimento, além dos existentes na edificação?', key: 'sanitarios_adicionais' },
  { pergunta: 'Existem copas adicionais no pavimento, além das existentes na edificação?', key: 'copas_adicionais' },
  { pergunta: 'Existe CPD/IDF/MDF no pavimento?', key: 'cpd_idf_mdf' },
  { pergunta: 'Existem escadas adicionais, além das existentes na edificação?', key: 'escadas_adicionais' },
  { pergunta: 'Existem ambientes com uso atípico no pavimento ou em área comum?', key: 'uso_atipico' },
  { pergunta: 'Foi realizada intervenção em Hall de Elevadores do pavimento?', key: 'intervencao_hall_elevadores' },
  { pergunta: 'Locatário alterou alguma instalação original que deve ser adequada para a original?', key: 'alteracao_instalacao_original' },
  { pergunta: 'Pavimento deverá ser retornado em "conjunto", sendo que as instalações devem ser adequadas para não atravessarem a parede de divisão?', key: 'retorno_conjunto' },
];

const SECTION_HEADER_H = 44;
const PAGE_USABLE_H = 950;
const FOOTER_GUARD = 40;

const paginateSaidaContent = (sections) => {
  const pages = [];
  const PAGE_HEIGHT_PX = 1122; // A4 297mm @ 96dpi
  const HEADER_HEIGHT_PX = 60;
  const FOOTER_HEIGHT_PX = 50;
  const PAGE_PADDING_PX = 32;
  const SAFETY_BUFFER = 20;
  // DadosPage: title + grid fields + endereço + data envio + representantes + padding
  const FIRST_PAGE_OFFSET = 400;

  const getUsableHeight = (isFirstPage) => {
    const base = PAGE_HEIGHT_PX - HEADER_HEIGHT_PX - FOOTER_HEIGHT_PX - PAGE_PADDING_PX - SAFETY_BUFFER;
    return isFirstPage ? Math.max(200, base - FIRST_PAGE_OFFSET) : base - 50; // Reduz mais para evitar overflow
  };

  const supportsDOM = typeof document !== 'undefined' && document.body;

  // Mede altura real usando DOM
  const measureItemHeight = (item) => {
    // Items especiais de declarações
    if (item.isDeclarativeText) return 80;
    if (item.isSignatureBlock) return 220;
    // Doc checklist: card simples com pergunta + badge
    if (item.isDocChecklist) {
      const lines = Math.ceil((item.pergunta?.length || 0) / 90);
      return lines * 16 + 60; // texto + badge + padding
    }

    // Estimativa sem DOM
    if (!supportsDOM) {
      let h = 40; // linha da pergunta
      h += Math.ceil((item.pergunta?.length || 0) / 80) * 16;
      if (item.tituloArea?.trim()) h += 30; // linha do título
      if (item.resposta && item.resposta !== '-') h += Math.ceil((item.resposta.length / 100) * 16) + 16;
      if (item.observacao?.trim()) h += 24 + Math.ceil(item.observacao.length / 80) * 14;
      // 220px photo height + ~30px legenda + 16px gap (reduced for auto-height captions)
      if (item.fotos?.length) h += Math.ceil(item.fotos.length / 2) * 270;
      if (item.assinatura) h += 80;
      return h + 10;
    }

    try {
      const tempDiv = document.createElement('div');
      tempDiv.style.cssText = 'position:absolute;visibility:hidden;width:680px;box-sizing:border-box;font-family:Inter,sans-serif;font-size:12px;line-height:1.4;';
      const esc = (s) => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

      let inner = '<table style="width:100%;border-collapse:collapse;">';
      inner += `<tr style="background:#f3f4f6"><td style="padding:6px 8px;border:1px solid #d1d5db;font-weight:600;">${esc(item.pergunta)}</td></tr>`;
      if (item.tituloArea?.trim()) {
        inner += `<tr><td style="padding:4px 8px;border:1px solid #d1d5db;font-weight:700;">${esc(item.tituloArea)}</td></tr>`;
      }

      let respCell = '';
      if (item.assinatura) {
        respCell = `<img src="${esc(item.assinatura)}" style="max-height:64px;" />`;
      } else if (item.resposta && item.resposta !== '-') {
        respCell = `<span style="white-space:pre-wrap;word-break:break-word;">${esc(item.resposta)}</span>`;
      }
      if (item.observacao?.trim()) {
        respCell += `<div style="margin-top:6px;padding:4px 6px;background:#f0f8ff;font-size:11px;"><strong>Comentário:</strong> ${esc(item.observacao)}</div>`;
      }
      if (item.fotos?.length) {
       // CompressedPhoto: 220px container + auto legenda height (estimated ~30px) + 16px gap
       const photoH = 270;
        respCell += `<div style="margin-top:6px;display:grid;grid-template-columns:1fr 1fr;gap:12px;">`;
        item.fotos.forEach(() => { respCell += `<div style="height:${photoH}px;background:#eee;border:1px solid #ddd;"></div>`; });
        respCell += `</div>`;
      }

      inner += `<tr><td style="padding:6px 8px;border:1px solid #d1d5db;">${respCell}</td></tr></table>`;
      tempDiv.innerHTML = inner;
      document.body.appendChild(tempDiv);
      const height = tempDiv.offsetHeight + 8; // 8px safety buffer
      document.body.removeChild(tempDiv);
      return height;
    } catch (e) {
      return 120;
    }
  };

  // Pré-processar: dividir itens com muitas fotos
  const MAX_PHOTOS_PER_ITEM_WITH_TEXT = 4;
  const MAX_PHOTOS_PER_PHOTOS_ONLY_PAGE = 4;
  const processedSections = [];

  for (const section of sections) {
    if (section.isLayoutPage) {
      processedSections.push(section);
      continue;
    }
    if (!section.items || section.items.length === 0) continue;
    const allItems = [];

    for (const item of section.items) {
      if (item.fotos && item.fotos.length > MAX_PHOTOS_PER_ITEM_WITH_TEXT) {
        allItems.push({ ...item, fotos: item.fotos.slice(0, MAX_PHOTOS_PER_ITEM_WITH_TEXT) });
        let offset = MAX_PHOTOS_PER_ITEM_WITH_TEXT;
        while (offset < item.fotos.length) {
          allItems.push({
            pergunta: item.pergunta,
            resposta: '-',
            assinatura: null,
            observacao: '',
            fotos: item.fotos.slice(offset, offset + MAX_PHOTOS_PER_PHOTOS_ONLY_PAGE),
            isPhotoOnly: true
          });
          offset += MAX_PHOTOS_PER_PHOTOS_ONLY_PAGE;
        }
      } else {
        allItems.push(item);
      }
    }
    processedSections.push({ secaoName: section.secaoName, items: allItems });
  }

  let currentPage = [];
  let currentHeight = 0;
  let isFirstPage = true;

  for (const section of processedSections) {
    const sectionHeaderH = 50;
    const usableHeight = getUsableHeight(isFirstPage);

    // LAYOUTS: ocupar página inteira sozinho
    if (section.isLayoutPage) {
      if (currentHeight > 0) {
        pages.push(currentPage);
        currentPage = [];
        currentHeight = 0;
        isFirstPage = false;
      }
      currentPage.push({ secaoName: section.secaoName, isLayoutPage: true, layoutExistente: section.layoutExistente, layoutAcordado: section.layoutAcordado });
      pages.push(currentPage);
      currentPage = [];
      currentHeight = 0;
      isFirstPage = false;
      continue;
    }

    // Estima altura total da seção para evitar títulos isolados
    let totalSectionHeightEstimate = sectionHeaderH;
    if (section.items && section.items.length > 0) {
      totalSectionHeightEstimate += Math.min(measureItemHeight(section.items[0]), 150); // pelo menos 1 item
    }

    // Quebra página se header da seção não cabe ou não há espaço mínimo para conteúdo
    if (currentHeight > 0 && (currentHeight + totalSectionHeightEstimate > usableHeight)) {
      pages.push(currentPage);
      currentPage = [];
      currentHeight = 0;
      isFirstPage = false;
    }

    currentHeight += sectionHeaderH;

    // DECLARAÇÕES: manter seção inteira na mesma página
    if (section.secaoName?.includes('DECLARA')) {
      let totalSectionHeight = sectionHeaderH;
      for (const item of section.items) {
        totalSectionHeight += measureItemHeight(item);
      }
      if (currentHeight > sectionHeaderH && currentHeight - sectionHeaderH + totalSectionHeight > getUsableHeight(isFirstPage)) {
        pages.push(currentPage);
        currentPage = [];
        currentHeight = 0;
        isFirstPage = false;
      }
      currentPage.push({ secaoName: section.secaoName, items: section.items });
      currentHeight += totalSectionHeight - sectionHeaderH;
      continue;
    }

    // CONSIDERAÇÕES FINAIS: forçar nova página apenas se realmente não houver espaço
    if (section.secaoName?.includes('CONSIDERA')) {
      const remaining = getUsableHeight(isFirstPage) - currentHeight;
      if (remaining < 150) {
        pages.push(currentPage);
        currentPage = [];
        currentHeight = 0;
        isFirstPage = false;
      }
    }

    const sectionItems = [];
    for (const item of section.items) {
      const itemHeight = measureItemHeight(item);
      const curUsable = getUsableHeight(isFirstPage);

      // Se item não cabe na página atual, iniciar nova
      if (currentHeight + itemHeight > curUsable && sectionItems.length > 0) {
        currentPage.push({ secaoName: section.secaoName, items: [...sectionItems] });
        pages.push(currentPage);
        currentPage = [];
        currentHeight = sectionHeaderH;
        sectionItems.length = 0;
        isFirstPage = false;
      }

      // Se o próprio item é maior que uma página inteira (ex: muitas fotos), alocar assim mesmo
      sectionItems.push(item);
      currentHeight += itemHeight;
    }

    if (sectionItems.length > 0) currentPage.push({ secaoName: section.secaoName, items: sectionItems });
  }

  if (currentPage.length > 0) pages.push(currentPage);
  return pages;
}

const processData = (relatorio, formulario) => {
  if (!relatorio?.respostas || !formulario?.secoes) return [];

  let respostas = relatorio.respostas;
  if (typeof respostas === 'string') { try { respostas = JSON.parse(respostas); } catch { respostas = {}; } }

  let fotos = relatorio.fotos_secoes;
  if (typeof fotos === 'string') { try { fotos = JSON.parse(fotos); } catch { fotos = {}; } }

  const filteredSections = formulario.secoes.filter(s =>
    s.nome_secao !== 'CHECK-LIST INICIAL DE VISTORIA' &&
    !s.nome_secao?.toUpperCase().includes('DADOS DO EMPREENDIMENTO') &&
    !s.nome_secao?.toUpperCase().includes('DESCRIÇÃO GERAL DAS ADEQUAÇÕES') &&
    !s.nome_secao?.toUpperCase().includes('DECLARAÇÕES') &&
    !s.nome_secao?.toUpperCase().includes('OBJETIVOS')
  );

  // 1. OBJETIVOS (primeira seção do formulário)
  const objetivosSecao = formulario.secoes.find(s => s.nome_secao?.toUpperCase().includes('OBJETIVOS'));
  const objetivosSecaoAdjustada = objetivosSecao ? {
    ...objetivosSecao,
    perguntas: (objetivosSecao.perguntas || []).map(p =>
      p.pergunta === 'Observação' ? { ...p, pergunta: 'Considerações Iniciais' } : p
    )
  } : null;

  const DADOS_SKIP_PERGUNTAS = [
    'representantes', 'data da 2ª vistoria', 'data da 2a vistoria',
    'data 1º relatório', 'data 1o relatório', 'data 1° relatório',
    'data 2º relatório', 'data 2o relatório', 'data 2° relatório',
  ];

  let descricaoGeralData = relatorio.descricao_geral_adequacoes;
  if (typeof descricaoGeralData === 'string') { try { descricaoGeralData = JSON.parse(descricaoGeralData); } catch { descricaoGeralData = {}; } }
  
  let detalhamentoData = relatorio.detalhamento_adequacoes;
      if (typeof detalhamentoData === 'string') { try { detalhamentoData = JSON.parse(detalhamentoData); } catch { detalhamentoData = {}; } }

  let titulosAreasData = relatorio.titulos_areas;
  if (typeof titulosAreasData === 'string') { try { titulosAreasData = JSON.parse(titulosAreasData); } catch { titulosAreasData = {}; } }

  const allSections = [];

  if (objetivosSecaoAdjustada) {
    const objetivosIdx = formulario.secoes.indexOf(objetivosSecao);
    const items = [];
    (objetivosSecaoAdjustada.perguntas || []).forEach((perg, pIdx) => {
      const key = `secao_${objetivosIdx}_pergunta_${pIdx}`;
      const rawResp = respostas[key] || {};
      const valorRaw = typeof rawResp === 'object' ? rawResp.resposta : rawResp;
      const comentario = typeof rawResp === 'object' ? rawResp.comentario : '';
      const fotosItem = (fotos[`${key}_imagem`] || []);
      let resposta = '-';
      if (valorRaw && valorRaw !== '') resposta = String(valorRaw);
      const observacao = comentario || '';
      const hasContent = resposta !== '-' || fotosItem.length > 0 || (observacao && observacao.trim() !== '');
      if (hasContent) items.push({ pergunta: perg.pergunta, resposta, assinatura: null, observacao, fotos: fotosItem });
    });
    if (items.length > 0) allSections.push({ secaoName: objetivosSecao.nome_secao, items });
  }

  // 1.5. ADD LAYOUT SECTIONS (UNIFIED PAGE)
  let layoutExistente = relatorio.layout_existente || [];
  let layoutAcordado = relatorio.layout_acordado || [];
  
  if ((layoutExistente && layoutExistente.length > 0) || (layoutAcordado && layoutAcordado.length > 0)) {
    allSections.push({ secaoName: 'LAYOUTS_UNIFIED', isLayoutPage: true, layoutExistente, layoutAcordado });
  }

  // 2. BUILD CHECK-LIST INICIAL
  let checklistData = relatorio.checklist_inicial;
  if (typeof checklistData === 'string') { try { checklistData = JSON.parse(checklistData); } catch { checklistData = {}; } }
  if (checklistData && Object.keys(checklistData).length > 0) {
    const checkItems = [];
    CHECKLIST_KEYS.forEach(item => {
      const d = checklistData[item.key];
      if (!d) return;
      if (d.resposta) checkItems.push({ pergunta: item.pergunta, resposta: d.resposta, assinatura: null, observacao: d.comentario || '', fotos: [] });
      if (d.mantido) checkItems.push({ pergunta: 'Se sim, será mantido?', resposta: d.mantido, assinatura: null, observacao: d.comentario_mantido || '', fotos: [] });
    });
    if (checkItems.length > 0) allSections.push({ secaoName: '1 - CHECK-LIST INICIAL DE VISTORIA', items: checkItems });
  }

  // 3. ADD FILTERED SECTIONS (incluindo CHECK-LIST DE DOCUMENTAÇÃO)
  filteredSections.forEach((secao, sIdx) => {
    const originalIdx = formulario.secoes.indexOf(secao);
    const isDadosSection = secao.nome_secao?.toUpperCase().includes('DADOS DO EMPREENDIMENTO');
    const items = [];
    (secao.perguntas || []).forEach((perg, pIdx) => {
      if (isDadosSection && DADOS_SKIP_PERGUNTAS.some(s => perg.pergunta?.toLowerCase().includes(s))) return;
      const key = `secao_${originalIdx}_pergunta_${pIdx}`;
      const rawResp = respostas[key] || {};
      const valorRaw = typeof rawResp === 'object' ? rawResp.resposta : rawResp;
      const comentario = typeof rawResp === 'object' ? rawResp.comentario : '';
      const fotosItem = (fotos[`${key}_imagem`] || []);

      let resposta = '-';
      let assinatura = null;

      if (valorRaw && valorRaw !== '') {
        if (perg.tipo === 'signature' && typeof valorRaw === 'string' && (valorRaw.startsWith('data:image') || valorRaw.startsWith('http'))) {
          assinatura = valorRaw;
          resposta = 'Assinado';
        } else if (perg.tipo === 'checkbox') {
          const parts = [];
          if (comentario) parts.push(comentario);
          if (valorRaw && valorRaw !== '-') parts.push(valorRaw);
          resposta = parts.join('\n') || '-';
        } else if (perg.tipo === 'name_company') {
          resposta = valorRaw + (comentario ? `\nEmpresa: ${comentario}` : '');
        } else {
          resposta = String(valorRaw);
        }
      }

      const observacao = (perg.tipo !== 'checkbox' && perg.tipo !== 'name_company') ? (comentario || '') : '';
      const hasContent = resposta !== '-' || assinatura || fotosItem.length > 0 || (observacao && observacao.trim() !== '');
      const isDocChecklist = secao.nome_secao === 'CHECK-LIST DE DOCUMENTAÇÃO';
      if (hasContent) items.push({ pergunta: perg.pergunta, resposta, assinatura, observacao, fotos: fotosItem, isDocChecklist });
    });

    if (items.length > 0) {
      const displayName = secao.nome_secao === 'CHECK-LIST DE DOCUMENTAÇÃO' ? '2 - CHECK-LIST DE DOCUMENTAÇÃO' : secao.nome_secao;
      allSections.push({ secaoName: displayName, items });
    }
  });

  // 4+5. DETALHAMENTO DAS ADEQUAÇÕES (unificado com DESCRIÇÃO GERAL)
  const hasDescricao = descricaoGeralData && Object.keys(descricaoGeralData).length > 0;
  const hasDetalhamento = detalhamentoData && Object.keys(detalhamentoData).length > 0;
  if (hasDescricao || hasDetalhamento) {
    const detItems = [];
    for (let i = 1; i <= 15; i++) {
      const areaKey = `area_${i}`;
      const descText = (descricaoGeralData || {})[areaKey] || '';
      const areaData = (detalhamentoData || {})[areaKey];
      const hasSitAtual = areaData?.situacao_atual && (areaData.situacao_atual.status || areaData.situacao_atual.fotos?.length > 0);
      const hasSitAdequada = areaData?.situacao_adequada && (areaData.situacao_adequada.status || areaData.situacao_adequada.fotos?.length > 0);
      if (!descText.trim() && !hasSitAtual && !hasSitAdequada) continue;

      // ÁREA X CONFORME PLANTA — título em destaque + comentário separado
      const tituloArea = (titulosAreasData || {})[areaKey] || '';
      detItems.push({
        pergunta: `ÁREA ${i} CONFORME PLANTA`,
        resposta: '-',
        assinatura: null,
        observacao: descText,
        tituloArea: tituloArea,
        fotos: []
      });

      if (hasSitAtual) {
        detItems.push({
          pergunta: 'SITUAÇÃO ATUAL',
          resposta: areaData.situacao_atual.status || '-',
          assinatura: null,
          observacao: '',
          fotos: areaData.situacao_atual.fotos || []
        });
      }
      if (hasSitAdequada) {
        detItems.push({
          pergunta: 'SITUAÇÃO ADEQUADA',
          resposta: areaData.situacao_adequada.status || '-',
          assinatura: null,
          observacao: '',
          fotos: areaData.situacao_adequada.fotos || []
        });
      }
    }
    
    if (detItems.length > 0) allSections.push({ secaoName: '3 - DESCRIÇÃO GERAL DAS ADEQUAÇÕES', items: detItems });
  }

  // 4. CONSIDERAÇÕES FINAIS
  if (relatorio?.consideracoes_finais && relatorio.consideracoes_finais.trim()) {
    const CHUNK_SIZE = 600;
    const fullText = relatorio.consideracoes_finais.trim();
    const paragraphs = fullText.split('\n');
    const chunks = [];
    let current = '';
    for (const para of paragraphs) {
      if (current.length + para.length + 1 > CHUNK_SIZE && current.length > 0) {
        chunks.push(current.trim());
        current = para;
      } else {
        current = current ? current + '\n' + para : para;
      }
    }
    if (current.trim()) chunks.push(current.trim());
    const items = chunks.map(chunk => ({ pergunta: chunk, resposta: '-', assinatura: null, observacao: '', fotos: [], isConsideracoesText: true }));
    allSections.push({
      secaoName: '4 - CONSIDERAÇÕES FINAIS',
      items
    });
  }

  // 5. ADD DECLARAÇÕES (always last)
  let declaracoesData = relatorio.declaracoes;
  if (typeof declaracoesData === 'string') { try { declaracoesData = JSON.parse(declaracoesData); } catch { declaracoesData = null; } }
  if (declaracoesData && typeof declaracoesData === 'object' && Object.keys(declaracoesData).length > 0) {
    const tipos = ['locatario', 'proprietario', 'condominio', 'condominio_2', 'consultor', 'proprietario_2'];
    const labels = ['Representante LOCATÁRIO', 'Representante PROPRIETÁRIO', 'Representante CONDOMÍNIO', 'Representante CONDOMÍNIO', 'CONSULTOR RESPONSÁVEL', 'Representante PROPRIETÁRIO'];
    const decItems = [{
      pergunta: 'Os representantes abaixo declaram ter participado da 1ª vistoria de devolução de unidade e informam que estão de acordo com as informações apresentadas neste laudo',
      resposta: '-',
      assinatura: null,
      observacao: '',
      fotos: [],
      isDeclarativeText: true
    }];
    tipos.forEach((tipo, idx) => {
      const dadosTipo = declaracoesData[tipo] || {};
      decItems.push({
        pergunta: labels[idx],
        resposta: dadosTipo.nome || '',
        assinatura: dadosTipo.assinatura || null,
        observacao: dadosTipo.empresa || '',
        fotos: [],
        isSignatureBlock: true
      });
    });
    allSections.push({ secaoName: '5 - DECLARAÇÕES (1º VISTORIA)', items: decItems });
  }

  return allSections;
};

export default function VisualizarRelatorioSaida() {
  const navigate = useNavigate();
  const location = useLocation();
  const relatorioId = new URLSearchParams(location.search).get('relatorioId');

  const [relatorio, setRelatorio] = useState(null);
  const [empreendimento, setEmpreendimento] = useState(null);
  const [unidade, setUnidade] = useState(null);
  const [formulario, setFormulario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.documentElement.style.colorScheme = 'light';
    return () => { document.documentElement.style.colorScheme = ''; };
  }, []);

  useEffect(() => {
    if (relatorio?.nome_arquivo) {
      const originalTitle = document.title;
      document.title = relatorio.nome_arquivo.replace(/\.pdf$/i, '');
      return () => { document.title = originalTitle; };
    }
  }, [relatorio?.nome_arquivo]);

  useEffect(() => {
    if (!isValidId(relatorioId)) { setError('ID do relatório inválido.'); setLoading(false); return; }
    const fetch = async () => {
      try {
        const rel = await base44.entities.RelatorioSaida.get(relatorioId);
        if (!rel) throw new Error('Relatório não encontrado.');
        setRelatorio(rel);

        const [emp, uni] = await Promise.allSettled([
          rel.id_empreendimento ? base44.entities.Empreendimento.get(rel.id_empreendimento) : Promise.resolve(null),
          rel.id_unidade ? base44.entities.UnidadeEmpreendimento.get(rel.id_unidade) : Promise.resolve(null),
        ]);
        if (emp.status === 'fulfilled') setEmpreendimento(emp.value);
        if (uni.status === 'fulfilled') setUnidade(uni.value);

        let form = null;
        if (rel.id_formulario) {
          try { form = await base44.entities.FormularioVistoria.get(rel.id_formulario); } catch {}
        }
        if (!form && rel.estrutura_formulario?.length > 0) {
          form = { secoes: rel.estrutura_formulario };
        }
        setFormulario(form);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [relatorioId]);

  const [contentPages, setContentPages] = useState([]);
  useEffect(() => {
    if (!relatorio || !formulario) return;
    const timer = setTimeout(() => {
      const allSections = processData(relatorio, formulario);
      setContentPages(paginateSaidaContent(allSections));
    }, 100);
    return () => clearTimeout(timer);
  }, [relatorio, formulario]);

  const totalPages = 1 + Math.max(1, contentPages.length) + 1; // cover + content pages + qr page

  const handlePrint = async () => {
    await new Promise(r => setTimeout(r, 50));
    window.print();
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
      <p className="mt-4 text-gray-600">Carregando relatório...</p>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center">
      <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-red-700 mb-2">Erro ao carregar relatório</h2>
      <p className="text-gray-600 mb-6">{error}</p>
      <Button onClick={() => navigate(-1)}><ArrowLeft className="mr-2 h-4 w-4" /> Voltar</Button>
    </div>
  );

  return (
    <div className="bg-gray-200 print:bg-white min-h-screen font-sans">
      <div className="no-print shadow-sm border-b p-4 mb-4 bg-white">
        <div className="flex justify-between items-center max-w-4xl mx-auto">
          <Button onClick={() => navigate(-1)} variant="outline"><ArrowLeft className="w-4 h-4 mr-2" />Voltar</Button>
          <h1 className="text-xl font-semibold text-gray-800">Visualizar Relatório de Saída</h1>
          <Button onClick={handlePrint} className="bg-green-600 hover:bg-green-700 text-white"><Printer className="w-4 h-4 mr-2" />Gerar PDF</Button>
        </div>
      </div>

      <div className="report-container max-w-4xl mx-auto" style={{ padding: 0 }}>
        <ReportPageLayout pageNumber={1} totalPages={totalPages} relatorio={relatorio} empreendimento={empreendimento}>
          <CoverPage relatorio={relatorio} empreendimento={empreendimento} unidade={unidade} />
        </ReportPageLayout>

        <ReportPageLayout pageNumber={2} totalPages={totalPages} relatorio={relatorio} empreendimento={empreendimento}>
          <div>
            <DadosPage relatorio={relatorio} empreendimento={empreendimento} unidade={unidade} />
            {contentPages.length > 0 && <ContentPage sections={contentPages[0]} />}
          </div>
        </ReportPageLayout>

        {contentPages.slice(1).map((sections, idx) => (
          <ReportPageLayout key={idx} pageNumber={3 + idx} totalPages={totalPages} relatorio={relatorio} empreendimento={empreendimento}>
            <ContentPage sections={sections} />
          </ReportPageLayout>
        ))}
        <ReportPageLayout pageNumber={totalPages} totalPages={totalPages} relatorio={relatorio} empreendimento={empreendimento}>
          <QRCodePage relatorioId={relatorioId} relatorio={relatorio} empreendimento={empreendimento} />
        </ReportPageLayout>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@700&family=Poppins:wght@400;600;700&display=swap');
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        @page { size: A4 portrait; margin: 0; }
        .report-page { width: 210mm; height: 297mm; position: relative; background: white; overflow: hidden; }
        @media screen { .report-page { margin: 20px auto; box-shadow: 0 0 10px rgba(0,0,0,0.1); } }
        @media print {
          .no-print, aside, header, nav { display: none !important; }
          html, body { margin: 0 !important; padding: 0 !important; background: white !important; width: 210mm !important; }
          body, body > div, main { padding: 0 !important; margin: 0 !important; }
          .lg\\:pl-72 { padding-left: 0 !important; }
          .report-container { max-width: none !important; margin: 0 !important; padding: 0 !important; width: 210mm !important; }
          .report-page { page-break-after: always; width: 210mm !important; height: 297mm !important; margin: 0 !important; box-shadow: none !important; overflow: hidden !important; }
          .report-page:last-child { page-break-after: auto; }
          html, body, * { overflow: visible !important; scrollbar-width: none !important; }
          *::-webkit-scrollbar { display: none !important; }
        }
      `}</style>
    </div>
  );
}