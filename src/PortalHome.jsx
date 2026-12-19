import React from 'react';

const apps = [
  {
    href: '/keuangan',
    eyebrow: 'PENGELOLAAN KEUANGAN',
    title: 'Smart Finance MQ',
    description: 'Administrasi transaksi, laporan keuangan, pemasukan, pengeluaran, dan mukafaah MQKU.',
    icon: '▤',
    tone: 'finance'
  },
  {
    href: '/akademik',
    eyebrow: 'PENGELOLAAN PEMBELAJARAN',
    title: 'Akademik MQKU',
    description: 'Presensi santri, evaluasi bacaan, materi pembelajaran, riwayat kelas, dan rapor semester.',
    icon: '۞',
    tone: 'academic'
  }
];

export default function PortalHome() {
  return (
    <main style={s.page}>
      <div style={s.glow} />
      <header style={s.header}>
        <div style={s.brandMark}>MQ</div>
        <div>
          <div style={s.brand}>MARKAZ QURAN KHAIRU UMMAH</div>
          <div style={s.subBrand}>PORTAL SISTEM TERPADU</div>
        </div>
      </header>
      <section style={s.hero}>
        <div style={s.kicker}>SELAMAT DATANG DI PORTAL MQKU</div>
        <h1 style={s.heading}>Satu pintu untuk<br/><span style={{color:'#d9bd78'}}>layanan MQKU.</span></h1>
        <p style={s.intro}>Silakan pilih aplikasi sesuai kebutuhan dan hak akses Anda.</p>
      </section>
      <section style={s.grid} aria-label="Pilihan aplikasi MQKU">
        {apps.map(app => (
          <a key={app.href} href={app.href} style={s.card}>
            <div style={s.cardTop}>
              <div style={{...s.icon,background:app.tone==='finance'?'#e9f1eb':'#f4efe2',color:app.tone==='finance'?'#1b6545':'#94712e'}}>{app.icon}</div>
              <span style={s.open}>BUKA APLIKASI ↗</span>
            </div>
            <div style={s.eyebrow}>{app.eyebrow}</div>
            <h2 style={s.cardTitle}>{app.title}</h2>
            <p style={s.cardText}>{app.description}</p>
          </a>
        ))}
      </section>
      <footer style={s.footer}>
        <span>BERTUMBUH DI ATAS KEIMANAN</span>
        <span>© {new Date().getFullYear()} MQKU</span>
      </footer>
    </main>
  );
}

const s = {
  page:{minHeight:'100vh',boxSizing:'border-box',padding:'28px clamp(20px,6vw,88px) 22px',background:'linear-gradient(145deg,#082f24 0%,#104b37 52%,#153d32 100%)',color:'#fff',fontFamily:'Inter,Arial,sans-serif',position:'relative',overflow:'hidden'},
  glow:{position:'absolute',width:500,height:500,borderRadius:'50%',background:'rgba(213,185,119,.09)',filter:'blur(90px)',right:'-180px',top:'-220px',pointerEvents:'none'},
  header:{maxWidth:1120,margin:'0 auto',display:'flex',alignItems:'center',gap:13,position:'relative'},
  brandMark:{width:44,height:44,border:'1px solid rgba(230,207,151,.65)',borderRadius:13,display:'grid',placeItems:'center',fontWeight:900,color:'#e2c989',letterSpacing:-1},
  brand:{fontSize:13,fontWeight:800,letterSpacing:1.2},
  subBrand:{fontSize:10,letterSpacing:2.4,color:'#c9d7ce',marginTop:4},
  hero:{maxWidth:1120,margin:'clamp(64px,10vh,112px) auto 42px',position:'relative'},
  kicker:{fontSize:11,fontWeight:800,letterSpacing:2.8,color:'#d9bd78'},
  heading:{fontSize:'clamp(38px,6vw,66px)',lineHeight:1.05,letterSpacing:-2,margin:'18px 0 14px',fontWeight:800},
  intro:{fontSize:16,color:'#d5e2da',maxWidth:480,lineHeight:1.7,margin:0},
  grid:{maxWidth:1120,margin:'0 auto',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,310px),1fr))',gap:18,position:'relative'},
  card:{display:'block',textDecoration:'none',color:'#183d2c',background:'#fff',border:'1px solid rgba(255,255,255,.35)',borderRadius:20,padding:'26px 26px 28px',minHeight:190,boxSizing:'border-box',boxShadow:'0 18px 50px rgba(0,0,0,.12)',transition:'transform .2s, box-shadow .2s'},
  cardTop:{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:28},
  icon:{width:48,height:48,borderRadius:14,display:'grid',placeItems:'center',fontSize:26,fontWeight:800},
  open:{fontSize:10,fontWeight:800,letterSpacing:1.2,color:'#758579'},
  eyebrow:{fontSize:10,fontWeight:800,letterSpacing:1.8,color:'#a17c36'},
  cardTitle:{fontSize:24,letterSpacing:-.5,margin:'9px 0 8px',color:'#164c35'},
  cardText:{fontSize:14,lineHeight:1.65,color:'#65756b',margin:0,maxWidth:430},
  footer:{maxWidth:1120,margin:'clamp(55px,9vh,90px) auto 0',paddingTop:18,borderTop:'1px solid rgba(255,255,255,.18)',display:'flex',justifyContent:'space-between',gap:12,fontSize:10,letterSpacing:1.5,color:'#c1d1c7',position:'relative'}
};
