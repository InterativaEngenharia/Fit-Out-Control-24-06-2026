export default function CoverPage({ relatorio, empreendimento, pdfMode }) {
  const year = new Date(relatorio?.data_vistoria || Date.now()).getFullYear();
  const redColor = '#CE2D2D';
  const empreendimentoImageUrl = empreendimento?.foto_empreendimento || 'https://images.unsplash.com/photo-1519947486511-46149fa0a254?w=800&q=80';

  const logoInterativaUrl = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/1a0999f3c_logo_Interativa_letra_branca_sem_fundo_gg.png";
  const coverFrameOriginalUrl = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/dca667b3d_erasebg-transformed.png";
  const redDecorativeElementUrl = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6844adf31622c5524c42a141/513d57969_Designsemnome2.png';
  const bottomRightFrameUrl = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6844adf31622c5524c42a141/10e9b2570_erasebg-transformed.png';
  const logoInterativaBrancoUrl = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6844adf31622c5524c42a141/22086ec44_LOGOPNG-branco.png";

  const defaultResponsaveis = [empreendimento?.cli_empreendimento, empreendimento?.nome_empreendimento].filter(Boolean).join(' | ');
  const responsaveis = relatorio?.texto_rodape_capa || empreendimento?.texto_capa_rodape || defaultResponsaveis;

  const getTextStyle = (text) => {
    const len = text ? text.length : 0;
    if (len <= 25) return { fontSize: '32px', letterSpacing: '1px' };
    if (len <= 40) return { fontSize: '26px', letterSpacing: '0.8px' };
    return { fontSize: '20px', letterSpacing: '0.5px' };
  };

  const capaAreaStyle = {
    position: 'absolute',
    zIndex: 30,
    top: relatorio?.capa_area_top || '50%',
    right: relatorio?.capa_area_right || '-3%',
    left: relatorio?.capa_area_left || undefined,
    width: relatorio?.capa_area_width || '45%',
    padding: relatorio?.capa_area_padding || '0',
    textAlign: relatorio?.capa_area_align || 'center',
    backgroundColor: relatorio?.capa_area_bg || 'transparent',
    borderRadius: relatorio?.capa_area_radius || '0'
  };

  return (
    <>
            <div className="absolute w-full h-full bg-center bg-no-repeat z-10"
      style={{ backgroundImage: `url(${empreendimentoImageUrl})`, backgroundPosition: 'center 15%', backgroundSize: 'cover', opacity: 0.2, top: '-10px', left: '-10px', width: 'calc(100% + 20px)', height: 'calc(100% + 20px)' }} />
            <div className="absolute top-0 left-0 w-full h-full bg-contain bg-left-top bg-no-repeat z-20"
      style={{ backgroundImage: `url(${coverFrameOriginalUrl})`, height: '150%' }} />
            <div className="absolute z-50" style={{ top: '25px', left: '11px', width: '350px', height: '170px' }}>
                <img src={logoInterativaUrl} alt="Logo Interativa" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
            <div className="absolute flex items-center justify-center z-40" style={{ top: '23%', left: '11%', width: '22.7%', height: '25%', transform: 'rotate(27deg)' }}>
                <span className="font-normal text-white" style={{ fontSize: '60px', fontFamily: "'Inter', sans-serif" }}>{year}</span>
            </div>
            <div className="absolute z-30" style={{ top: '10%', right: '8%', width: '50%', textAlign: 'right' }}>
                <h1 style={{ fontFamily: "'Inter', sans-serif", fontSize: '64px', fontWeight: 'bold', color: '#394557', lineHeight: '1.1', marginBottom: '4px' }}>
                    {relatorio?.titulo_capa || 'RELATÓRIO'}
                </h1>
                <h2 style={{ fontFamily: "'Inter', sans-serif", fontSize: '29.5px', color: redColor, letterSpacing: '4px' }}>
                    {relatorio?.subtitulo_capa || 'VISTORIA TÉCNICA'}
                </h2>
            </div>
            <div style={capaAreaStyle}>
                <h1 className="font-black uppercase" style={{
          fontSize: relatorio?.capa_area_titulo_font_size || '26px',
          lineHeight: '1.0',
          fontFamily: "'Inter', sans-serif",
          marginBottom: relatorio?.capa_area_titulo_margin_bottom || '6px',
          color: relatorio?.capa_area_titulo_color || '#000000'
        }}>
                    {relatorio?.titulo_relatorio || 'Vistoria Técnica'}
                </h1>
                <h2 className="font-medium" style={{
          fontSize: relatorio?.capa_area_subtitulo_font_size || '16px',
          fontFamily: "'Inter', sans-serif",
          color: relatorio?.capa_area_subtitulo_color || '#4b5563'
        }}>
                    {relatorio?.subtitulo_relatorio || ''}
                </h2>
            </div>
            {pdfMode ?
      <div className="absolute z-20" style={{ top: '-350px', right: '-30%', width: '1700px', height: '1150px', backgroundColor: redColor, clipPath: 'polygon(18% 0%, 100% 0%, 100% 100%, 0% 45%)' }} /> :

      <div className="absolute z-20" style={{ top: '-350px', right: '-30%', width: '1700px', height: '1150px', backgroundColor: redColor, WebkitMaskImage: `url(${redDecorativeElementUrl})`, maskImage: `url(${redDecorativeElementUrl})`, WebkitMaskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat' }} />
      }
            {pdfMode ?
      <div className="absolute z-50" style={{ top: '35%', right: '5%', width: '220px', height: '110px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src={logoInterativaBrancoUrl} alt="Logo Interativa" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div> :

      <div className="absolute z-50" style={{ top: '-10%', right: '-20%', width: '1800px', height: '800px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src={logoInterativaBrancoUrl} alt="Logo Interativa" style={{ width: '100%', height: '100%', objectFit: 'contain' }} className="ml-1" />
                </div>
      }
            {!pdfMode &&
      <div className="absolute right-0 bg-no-repeat z-40" style={{ bottom: '-5%', width: '100%', height: '1000%', backgroundImage: `url('${bottomRightFrameUrl}')`, backgroundSize: '230% auto', backgroundPosition: '65% 100%' }} />
      }
            <div className="absolute z-10" style={{ bottom: '0%', left: '0%', width: '450px', height: '800px', borderRadius: '8px', overflow: 'hidden' }}>
                <img src={empreendimentoImageUrl} alt={empreendimento?.nome_empreendimento || 'Foto do empreendimento'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div className="absolute flex items-center justify-center z-[60]" style={{ bottom: '0', left: '0', right: '0', height: '65px', backgroundColor: redColor, clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 5% 100%)', paddingLeft: '15%', paddingRight: '5%' }}>
                <span className="text-white w-full font-normal" style={{ ...getTextStyle(responsaveis), fontFamily: 'Poppins', textAlign: 'center', lineHeight: '1.2' }}>{responsaveis}</span>
            </div>
        </>);

}