import React from 'react';

import mqkuLogoData from './assets/logo-mqku.jpg';

const apps = [
  { href:'/keuangan', eyebrow:'KEUANGAN & ADMINISTRASI', title:'MQKU Al Haqq Finance', description:'Transaksi, kas, laporan keuangan, dan mukafaah.', icon:'finance', tone:'finance', internal:true },
  { href:'/akademik', eyebrow:'PENGELOLAAN PEMBELAJARAN', title:'Akademik MQKU', description:'Data santri, presensi, materi, evaluasi, dan rapor.', icon:'academic', tone:'academic', internal:true },
  { href:'https://muhaffizh-mqku-mu.vercel.app', eyebrow:'MANAJEMEN TAHFIZH', title:'Muhaffizh MQKU', description:'Setoran hafalan, perkembangan, dan pencapaian santri.', icon:'tahfizh', tone:'tahfizh', internal:false }
];

function AppIcon({type}) {
  const common={width:27,height:27,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true};
  if(type==='finance') return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 15h3M16 13h1"/></svg>;
  if(type==='academic') return <svg {...common}><path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3 3 9 3 12 0v-5M22 9v6"/></svg>;
  return <svg {...common}><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13l2 2 4-4M9 18h6"/></svg>;
}

export default function PortalHome() {
  return (
    <main className="mqku-portal" style={s.page}>
      <div style={s.glow} aria-hidden="true" />
      <header className="mqku-header" style={s.header}>
        <img src={mqkuLogoData} alt="Logo Markaz Quran Khairu Ummah" style={s.logo} />
        <div style={s.brandWrap}>
          <div style={s.brand}>SMART MQKU SYSTEM</div>
          <div style={s.subBrand}>MARKAZ QURAN KHAIRU UMMAH</div>
        </div>
      </header>

      <section className="mqku-hero" style={s.hero}>
        <div style={s.kicker}><span style={s.kickerDot} /> PORTAL SISTEM TERPADU MQKU</div>
        <h1 style={s.heading}>Satu akses untuk <span style={s.headingAccent}>seluruh layanan MQKU.</span></h1>
        <p style={s.intro}>Pilih layanan sesuai kebutuhan dan hak akses Anda.</p>
      </section>

      <section className="mqku-section" style={s.section} aria-label="Aplikasi MQKU">
        <div style={s.sectionHead}>
          <div>
            <div style={s.sectionEyebrow}>EKOSISTEM DIGITAL MQKU</div>
            <h2 style={s.sectionTitle}>Pilih aplikasi</h2>
          </div>
          <span style={s.appCount}>03 APLIKASI</span>
        </div>
        <div className="mqku-grid" style={s.grid}>
          {apps.map(app => (
            <a className="mqku-card" key={app.href} href={app.href} style={s.card} target={app.internal ? undefined : '_blank'} rel={app.internal ? undefined : 'noopener noreferrer'}>
              <div className="mqku-card-top" style={s.cardTop}>
                <div className="mqku-icon" style={{...s.icon, background:app.tone==='finance'?'#e8f0e9':app.tone==='academic'?'#edf1ed':'#f2efe4', color:app.tone==='tahfizh'?'#92743b':'#176044'}}><AppIcon type={app.icon} /></div>
                <span className="mqku-open" style={s.open}>BUKA <span aria-hidden="true">↗</span></span>
              </div>
              <div className="mqku-eyebrow" style={s.eyebrow}>{app.eyebrow}</div>
              <h3 className="mqku-card-title" style={s.cardTitle}>{app.title}</h3>
              <p className="mqku-card-text" style={s.cardText}>{app.description}</p>
              <div className="mqku-card-foot" style={s.cardFoot}><span>Masuk</span><span style={s.arrow}>→</span></div>
            </a>
          ))}
        </div>
      </section>

      <style>{`
        .mqku-portal {height:100dvh; min-height:0 !important; overflow:hidden; display:flex; flex-direction:column;}
        .mqku-header,.mqku-hero,.mqku-section {width:100%;}
        .mqku-hero {margin-top:20px !important; margin-bottom:16px !important;}
        .mqku-grid {grid-template-columns:repeat(3,minmax(0,1fr)) !important;}
        .mqku-card {min-width:0;}
        @media (max-width:600px) {
          .mqku-portal {padding:18px 16px 16px !important;}
          .mqku-header img {width:52px !important;height:52px !important;}
          .mqku-hero {margin:24px auto 22px !important;}
          .mqku-hero h1 {font-size:clamp(27px,7vw,34px) !important;line-height:1.12 !important;margin:10px 0 8px !important;max-width:560px;}
          .mqku-hero p {font-size:13px !important;line-height:1.45 !important;}
          .mqku-section {flex:1;min-height:0;display:flex;flex-direction:column;}
          .mqku-section h2 {font-size:21px !important;}
          .mqku-section .mqku-grid {flex:1;min-height:0;grid-template-columns:1fr !important;grid-template-rows:repeat(3,minmax(132px,1fr));align-content:space-evenly;gap:12px !important;padding:4px 0 12px;}
          .mqku-card {display:grid !important;grid-template-columns:58px minmax(0,1fr) auto;grid-template-rows:auto auto;align-content:center;align-items:center;column-gap:14px;row-gap:5px;padding:16px 17px !important;border-radius:17px !important;}
          .mqku-card-top {display:contents !important;}
          .mqku-icon {width:54px !important;height:54px !important;flex:none !important;border-radius:15px !important;grid-column:1;grid-row:1 / span 2;}
          .mqku-icon svg {width:29px !important;height:29px !important;}
          .mqku-card .mqku-open {display:none !important;}
          .mqku-eyebrow {display:block !important;grid-column:2;grid-row:1;font-size:9px !important;letter-spacing:1px !important;align-self:end;}
          .mqku-card-title {grid-column:2;grid-row:2;font-size:18px !important;line-height:1.2 !important;margin:0 !important;align-self:start;}
          .mqku-card-text {display:block !important;grid-column:2;grid-row:3;font-size:11px !important;line-height:1.35 !important;margin:2px 0 0 !important;}
          .mqku-card-foot {grid-column:3;grid-row:1 / span 3;margin:0 !important;padding:13px 15px !important;font-size:12px !important;white-space:nowrap;border-radius:11px !important;}
          .mqku-card-foot span:last-child {font-size:19px !important;}
        }
        @media (max-height:760px) and (max-width:600px) {
          .mqku-portal {padding-top:12px !important;padding-bottom:10px !important;}
          .mqku-hero {margin-top:14px !important;margin-bottom:13px !important;}
          .mqku-hero h1 {font-size:26px !important;}
          .mqku-section .mqku-grid {grid-template-rows:repeat(3,minmax(112px,1fr));gap:9px !important;}
          .mqku-card {padding:12px 14px !important;}
        }
      `}</style>
    </main>
  );
}

const s = {
  page:{height:'100dvh',minHeight:0,boxSizing:'border-box',padding:'18px clamp(16px,4vw,48px) 14px',background:'linear-gradient(145deg,#062b20 0%,#0d4934 53%,#123b30 100%)',color:'#fff',fontFamily:'Inter,Arial,sans-serif',position:'relative',overflow:'hidden'},
  glow:{position:'absolute',width:420,height:420,borderRadius:'50%',background:'rgba(213,185,119,.08)',filter:'blur(85px)',right:'-180px',top:'-220px',pointerEvents:'none'},
  header:{maxWidth:1040,margin:'0 auto',display:'flex',alignItems:'center',gap:11,position:'relative'},
  logo:{width:50,height:50,objectFit:'contain',background:'#fff',borderRadius:12,padding:3,boxSizing:'border-box'},
  brandWrap:{minWidth:0},
  brand:{fontSize:'clamp(15px,2.4vw,21px)',fontWeight:950,letterSpacing:1.5,color:'#fff',lineHeight:1.15,textShadow:'0 2px 14px rgba(0,0,0,.18)'},
  subBrand:{fontSize:10,letterSpacing:1.35,color:'#d5e2da',marginTop:5,fontWeight:650},
  hero:{maxWidth:1040,margin:'20px auto 16px',position:'relative'},
  kicker:{display:'flex',alignItems:'center',gap:8,fontSize:9,fontWeight:800,letterSpacing:1.8,color:'#d9bd78'},
  kickerDot:{width:6,height:6,borderRadius:'50%',background:'#d9bd78',display:'inline-block'},
  heading:{fontSize:'clamp(27px,4vw,43px)',lineHeight:1.14,letterSpacing:'-0.04em',margin:'10px 0 7px',fontWeight:850,maxWidth:760},
  headingAccent:{color:'#d9bd78'},
  intro:{fontSize:12,color:'#d5e2da',maxWidth:530,lineHeight:1.55,margin:0},
  section:{maxWidth:1040,margin:'0 auto',position:'relative'},
  sectionHead:{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,marginBottom:12},
  sectionEyebrow:{fontSize:8,fontWeight:800,letterSpacing:1.7,color:'#b8cbbf'},
  sectionTitle:{fontSize:19,margin:'4px 0 0',letterSpacing:-.4},
  appCount:{fontSize:8,letterSpacing:1,color:'#d9bd78',border:'1px solid rgba(217,189,120,.4)',borderRadius:30,padding:'6px 9px',whiteSpace:'nowrap'},
  grid:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,245px),1fr))',gap:11,alignItems:'stretch'},
  card:{display:'flex',flexDirection:'column',textDecoration:'none',color:'#183d2c',background:'#fff',border:'1px solid rgba(255,255,255,.35)',borderRadius:15,padding:'15px 16px 13px',minHeight:0,boxSizing:'border-box',boxShadow:'0 10px 28px rgba(0,0,0,.10)'},
  cardTop:{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,marginBottom:13},
  icon:{width:48,height:48,flex:'0 0 48px',borderRadius:14,display:'grid',placeItems:'center'},
  open:{fontSize:8,fontWeight:800,letterSpacing:1,color:'#758579',textAlign:'right'},
  eyebrow:{fontSize:8,fontWeight:800,letterSpacing:1.2,color:'#967537'},
  cardTitle:{fontSize:18,letterSpacing:-.4,margin:'5px 0 5px',color:'#164c35',overflowWrap:'anywhere'},
  cardText:{fontSize:11,lineHeight:1.5,color:'#65756b',margin:'0 0 12px'},
  cardFoot:{marginTop:'auto',padding:'11px 13px',borderRadius:9,background:'#14583d',display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:11,fontWeight:800,color:'#fff',boxShadow:'0 3px 9px rgba(20,88,61,.15)'},
  arrow:{fontSize:19,lineHeight:1},
  footer:{maxWidth:1040,margin:'20px auto 0',paddingTop:12,borderTop:'1px solid rgba(255,255,255,.16)',display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:8,fontSize:8,letterSpacing:1,color:'#c1d1c7',position:'relative'}
};
