import React from 'react';

const mqkuLogoData = "data:image/jpeg;base64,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";

const apps = [
  {
    href: '/keuangan',
    eyebrow: 'KEUANGAN & ADMINISTRASI',
    title: 'MQKU Al Haqq Finance',
    description: 'Kelola transaksi, pemasukan, pengeluaran, laporan keuangan, dan mukafaah lembaga.',
    icon: '▤',
    tone: 'finance',
    internal: true
  },
  {
    href: '/akademik',
    eyebrow: 'PENGELOLAAN PEMBELAJARAN',
    title: 'Akademik MQKU',
    description: 'Kelola data santri, presensi, materi pembelajaran, evaluasi, dan rapor semester.',
    icon: '۞',
    tone: 'academic',
    internal: true
  },
  {
    href: 'https://muhaffizh-mqku-mu.vercel.app',
    eyebrow: 'MANAJEMEN TAHFIZH',
    title: 'Muhaffizh MQKU',
    description: 'Pengelolaan program tahfizh, setoran hafalan, perkembangan, dan pencapaian santri.',
    icon: '۞',
    tone: 'tahfizh',
    internal: false
  }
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
        <h1 style={s.heading}>Satu akses untuk<br /><span style={s.headingAccent}>seluruh layanan MQKU.</span></h1>
        <p style={s.intro}>Selamat datang. Pilih aplikasi yang ingin Anda gunakan sesuai kebutuhan dan hak akses Anda.</p>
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
                <div style={{...s.icon, background: app.tone === 'finance' ? '#e8f0e9' : app.tone === 'academic' ? '#edf1ed' : '#f2efe4', color: app.tone === 'tahfizh' ? '#92743b' : '#176044'}}>{app.icon}</div>
                <span style={s.open}>BUKA APLIKASI <span aria-hidden="true">↗</span></span>
              </div>
              <div style={s.eyebrow}>{app.eyebrow}</div>
              <h3 style={s.cardTitle}>{app.title}</h3>
              <p style={s.cardText}>{app.description}</p>
              <div style={s.cardFoot}><span>Masuk ke aplikasi</span><span style={s.arrow}>→</span></div>
            </a>
          ))}
        </div>
      </section>

      <section style={s.support}>
        <div>
          <div style={s.supportTitle}>Butuh bantuan?</div>
          <p style={s.supportText}>Hubungi administrator MQKU apabila Anda mengalami kendala akses atau membutuhkan bantuan penggunaan aplikasi.</p>
        </div>
        <div style={s.supportMark}>MQKU <span>•</span> SISTEM TERPADU</div>
      </section>

      <footer style={s.footer}>
        <span>BERTUMBUH DI ATAS KEIMANAN</span>
        <span>© {new Date().getFullYear()} MARKAZ QURAN KHAIRU UMMAH</span>
      </footer>
    </main>
  );
}

const s = {
  page:{minHeight:'100vh',boxSizing:'border-box',padding:'clamp(22px,4vw,42px) clamp(18px,6vw,88px) 22px',background:'linear-gradient(145deg,#062b20 0%,#0d4934 53%,#123b30 100%)',color:'#fff',fontFamily:'Inter,Arial,sans-serif',position:'relative',overflow:'hidden'},
  glow:{position:'absolute',width:500,height:500,borderRadius:'50%',background:'rgba(213,185,119,.09)',filter:'blur(90px)',right:'-180px',top:'-220px',pointerEvents:'none'},
  header:{maxWidth:1120,margin:'0 auto',display:'flex',alignItems:'center',gap:14,position:'relative'},
  logo:{width:50,height:50,objectFit:'contain',background:'#fff',borderRadius:14,padding:4,boxSizing:'border-box'},
  brandWrap:{minWidth:0},
  brand:{fontSize:'clamp(12px,2vw,15px)',fontWeight:900,letterSpacing:1.5,color:'#fff'},
  subBrand:{fontSize:10,letterSpacing:1.5,color:'#c9d7ce',marginTop:5},
  hero:{maxWidth:1120,margin:'clamp(55px,9vh,94px) auto 48px',position:'relative'},
  kicker:{display:'flex',alignItems:'center',gap:9,fontSize:10,fontWeight:800,letterSpacing:2.2,color:'#d9bd78'},
  kickerDot:{width:7,height:7,borderRadius:'50%',background:'#d9bd78',display:'inline-block'},
  heading:{fontSize:'clamp(36px,6vw,64px)',lineHeight:1.08,letterSpacing:'-0.045em',margin:'18px 0 14px',fontWeight:850},
  headingAccent:{color:'#d9bd78'},
  intro:{fontSize:15,color:'#d5e2da',maxWidth:530,lineHeight:1.75,margin:0},
  section:{maxWidth:1120,margin:'0 auto',position:'relative'},
  sectionHead:{display:'flex',alignItems:'end',justifyContent:'space-between',gap:12,marginBottom:18},
  sectionEyebrow:{fontSize:9,fontWeight:800,letterSpacing:2,color:'#b8cbbf'},
  sectionTitle:{fontSize:23,margin:'6px 0 0',letterSpacing:-.5},
  appCount:{fontSize:9,letterSpacing:1.2,color:'#d9bd78',border:'1px solid rgba(217,189,120,.4)',borderRadius:30,padding:'7px 10px',whiteSpace:'nowrap'},
  grid:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,280px),1fr))',gap:16},
  card:{display:'flex',flexDirection:'column',textDecoration:'none',color:'#183d2c',background:'#fff',border:'1px solid rgba(255,255,255,.35)',borderRadius:18,padding:'22px 22px 18px',minHeight:218,boxSizing:'border-box',boxShadow:'0 18px 50px rgba(0,0,0,.12)',transition:'transform .2s, box-shadow .2s'},
  cardTop:{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,marginBottom:24},
  icon:{width:46,height:46,flex:'0 0 46px',borderRadius:14,display:'grid',placeItems:'center',fontSize:25,fontWeight:800},
  open:{fontSize:9,fontWeight:800,letterSpacing:1,color:'#758579',textAlign:'right'},
  eyebrow:{fontSize:9,fontWeight:800,letterSpacing:1.4,color:'#967537'},
  cardTitle:{fontSize:21,letterSpacing:-.5,margin:'8px 0 8px',color:'#164c35',overflowWrap:'anywhere'},
  cardText:{fontSize:13,lineHeight:1.65,color:'#65756b',margin:'0 0 18px',maxWidth:430},
  cardFoot:{marginTop:'auto',paddingTop:13,borderTop:'1px solid #e8eee9',display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:11,fontWeight:700,color:'#286447'},
  arrow:{fontSize:18},
  support:{maxWidth:1120,margin:'36px auto 0',padding:'18px 20px',border:'1px solid rgba(255,255,255,.16)',borderRadius:15,background:'rgba(255,255,255,.055)',display:'flex',alignItems:'center',justifyContent:'space-between',gap:18,flexWrap:'wrap',position:'relative'},
  supportTitle:{fontSize:13,fontWeight:800,color:'#f2f5f1'},
  supportText:{fontSize:12,lineHeight:1.6,color:'#c4d3ca',margin:'5px 0 0',maxWidth:600},
  supportMark:{fontSize:9,letterSpacing:1.4,color:'#c9d7ce',whiteSpace:'nowrap'},
  footer:{maxWidth:1120,margin:'28px auto 0',paddingTop:17,borderTop:'1px solid rgba(255,255,255,.18)',display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:10,fontSize:9,letterSpacing:1.2,color:'#c1d1c7',position:'relative'}
};
