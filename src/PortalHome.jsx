import React from 'react';

const mqkuLogoData = "/mqku-logo.jpg";

const apps = [
  { href:'/keuangan', eyebrow:'KEUANGAN & ADMINISTRASI', title:'MQKU Al Haqq Finance', description:'Transaksi, kas, laporan keuangan, dan mukafaah.', icon:'▤', tone:'finance', internal:true },
  { href:'/akademik', eyebrow:'PENGELOLAAN PEMBELAJARAN', title:'Akademik MQKU', description:'Data santri, presensi, materi, evaluasi, dan rapor.', icon:'۞', tone:'academic', internal:true },
  { href:'https://muhaffizh-mqku-mu.vercel.app', eyebrow:'MANAJEMEN TAHFIZH', title:'Muhaffizh MQKU', description:'Setoran hafalan, perkembangan, dan pencapaian santri.', icon:'۞', tone:'tahfizh', internal:false }
];

export default function PortalHome() {
  return (
    <main style={s.page}>
      <div style={s.glow} aria-hidden="true" />
      <header style={s.header}>
        <img src={mqkuLogoData} alt="Logo Markaz Quran Khairu Ummah" style={s.logo} />
        <div style={s.brandWrap}>
          <div style={s.brand}>SMART MQKU SYSTEM</div>
          <div style={s.subBrand}>MARKAZ QURAN KHAIRU UMMAH</div>
        </div>
      </header>

      <section style={s.hero}>
        <div style={s.kicker}><span style={s.kickerDot} /> PORTAL SISTEM TERPADU MQKU</div>
        <h1 style={s.heading}>Satu akses untuk <span style={s.headingAccent}>seluruh layanan MQKU.</span></h1>
        <p style={s.intro}>Pilih layanan sesuai kebutuhan dan hak akses Anda.</p>
      </section>

      <section style={s.section} aria-label="Aplikasi MQKU">
        <div style={s.sectionHead}>
          <div>
            <div style={s.sectionEyebrow}>EKOSISTEM DIGITAL MQKU</div>
            <h2 style={s.sectionTitle}>Pilih aplikasi</h2>
          </div>
          <span style={s.appCount}>03 APLIKASI</span>
        </div>
        <div style={s.grid}>
          {apps.map(app => (
            <a key={app.href} href={app.href} style={s.card} target={app.internal ? undefined : '_blank'} rel={app.internal ? undefined : 'noopener noreferrer'}>
              <div style={s.cardTop}>
                <div style={{...s.icon, background:app.tone==='finance'?'#e8f0e9':app.tone==='academic'?'#edf1ed':'#f2efe4', color:app.tone==='tahfizh'?'#92743b':'#176044'}}>{app.icon}</div>
                <span style={s.open}>BUKA <span aria-hidden="true">↗</span></span>
              </div>
              <div style={s.eyebrow}>{app.eyebrow}</div>
              <h3 style={s.cardTitle}>{app.title}</h3>
              <p style={s.cardText}>{app.description}</p>
              <div style={s.cardFoot}><span>Masuk ke aplikasi</span><span style={s.arrow}>→</span></div>
            </a>
          ))}
        </div>
      </section>

      <footer style={s.footer}>
        <span>BERTUMBUH DI ATAS KEIMANAN</span>
        <span>© {new Date().getFullYear()} MARKAZ QURAN KHAIRU UMMAH</span>
      </footer>
    </main>
  );
}

const s = {
  page:{minHeight:'100vh',boxSizing:'border-box',padding:'22px clamp(16px,4vw,48px) 18px',background:'linear-gradient(145deg,#062b20 0%,#0d4934 53%,#123b30 100%)',color:'#fff',fontFamily:'Inter,Arial,sans-serif',position:'relative',overflow:'hidden'},
  glow:{position:'absolute',width:420,height:420,borderRadius:'50%',background:'rgba(213,185,119,.08)',filter:'blur(85px)',right:'-180px',top:'-220px',pointerEvents:'none'},
  header:{maxWidth:1040,margin:'0 auto',display:'flex',alignItems:'center',gap:11,position:'relative'},
  logo:{width:42,height:42,objectFit:'contain',background:'#fff',borderRadius:12,padding:3,boxSizing:'border-box'},
  brandWrap:{minWidth:0},
  brand:{fontSize:12,fontWeight:900,letterSpacing:1.35,color:'#fff'},
  subBrand:{fontSize:9,letterSpacing:1.15,color:'#c9d7ce',marginTop:4},
  hero:{maxWidth:1040,margin:'30px auto 25px',position:'relative'},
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
  icon:{width:38,height:38,flex:'0 0 38px',borderRadius:12,display:'grid',placeItems:'center',fontSize:21,fontWeight:800},
  open:{fontSize:8,fontWeight:800,letterSpacing:1,color:'#758579',textAlign:'right'},
  eyebrow:{fontSize:8,fontWeight:800,letterSpacing:1.2,color:'#967537'},
  cardTitle:{fontSize:18,letterSpacing:-.4,margin:'5px 0 5px',color:'#164c35',overflowWrap:'anywhere'},
  cardText:{fontSize:11,lineHeight:1.5,color:'#65756b',margin:'0 0 12px'},
  cardFoot:{marginTop:'auto',paddingTop:9,borderTop:'1px solid #e8eee9',display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:10,fontWeight:700,color:'#286447'},
  arrow:{fontSize:16},
  footer:{maxWidth:1040,margin:'20px auto 0',paddingTop:12,borderTop:'1px solid rgba(255,255,255,.16)',display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:8,fontSize:8,letterSpacing:1,color:'#c1d1c7',position:'relative'}
};
