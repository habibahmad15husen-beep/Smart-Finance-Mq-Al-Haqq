import React, { useEffect, useState } from 'react';
import { supabase } from './supabase.js/src/supabase.js';
import AcademicModule from './AcademicModule.jsx';

const MQKU_ID = '3f70fd18-b970-4812-8e3a-6a0962504522';

export default function AcademicPortal() {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function resolveAccess(currentSession) {
    setError('');
    if (!currentSession?.user?.id) { setRole(''); setLoading(false); return; }
    const { data, error: memberError } = await supabase
      .from('academic_members')
      .select('role')
      .eq('institution_id', MQKU_ID)
      .eq('user_id', currentSession.user.id)
      .maybeSingle();
    if (memberError) {
      setError('Gagal memeriksa akses akademik: ' + memberError.message);
      setRole('');
    } else if (!data || !['admin','teacher'].includes(data.role)) {
      setError('Akun ini belum terdaftar sebagai anggota Akademik MQKU. Hubungi Admin MQKU.');
      setRole('');
    } else setRole(data.role);
    setLoading(false);
  }

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({data}) => {
      if (!alive) return;
      setSession(data?.session || null);
      resolveAccess(data?.session || null);
    });
    const {data} = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!alive) return;
      setSession(nextSession);
      setRole('');
      setLoading(true);
      Promise.resolve().then(() => resolveAccess(nextSession));
    });
    return () => { alive = false; data.subscription.unsubscribe(); };
  }, []);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const identifier = email.trim().toLowerCase();
    const authEmail = identifier.includes('@') ? identifier : `${identifier}@teachers.mqku.internal`;
    const {error: loginError} = await supabase.auth.signInWithPassword({email: authEmail,password});
    if (loginError) setError('Username/email atau password tidak sesuai.');
    setBusy(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null); setRole(''); setPassword('');
  }

  if (loading) return <main style={styles.center}>Memuat ruang Akademik MQKU...</main>;

  if (!session || !role) return <main style={styles.loginWrap}>
    <form onSubmit={login} style={styles.login}>
      <div style={{fontSize:12,letterSpacing:2,color:'#a27d35',fontWeight:800}}>MARKAZ QURAN KHAIRU UMMAH</div>
      <h1 style={{margin:'10px 0',color:'#15583d'}}>Akademik MQKU</h1>
      <p style={{color:'#68796d'}}>Portal khusus Admin dan Guru. Tidak menyediakan akses keuangan.</p>
      <label style={styles.label}>Username guru atau email admin</label>
      <input style={styles.input} type="text" autoComplete="username" autoCapitalize="none" autoCorrect="off" required value={email} onChange={e=>setEmail(e.target.value)}/>
      <label style={styles.label}>Password</label>
      <input style={styles.input} type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/>
      {error && <p role="alert" style={{color:'#a33b32',fontSize:13}}>{error}</p>}
      <button style={styles.button} disabled={busy}>{busy?'Memproses...':'Masuk Akademik'}</button>
    </form>
  </main>;

  return <main style={{minHeight:'100vh',background:'#f3f7f3',color:'#24412f',padding:'16px',boxSizing:'border-box'}}>
    <header style={{maxWidth:1000,margin:'0 auto 16px',padding:16,borderRadius:16,background:'#104a34',color:'#fff',display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}}>
      <div><strong>AKADEMIK MQKU</strong><div style={{fontSize:12,opacity:.85}}>{role==='admin'?'Admin Akademik':'Portal Guru'}</div></div>
      <button onClick={logout} style={{...styles.button,width:'auto',background:'#fff',color:'#15583d'}}>Keluar</button>
    </header>
    <div style={{maxWidth:1000,margin:'0 auto'}}>
      <AcademicModule supabase={supabase} institutionId={MQKU_ID} institutionName="Markaz Quran Khairu Ummah" role={role}/>
    </div>
  </main>;
}

const styles = {
  center:{minHeight:'100vh',display:'grid',placeItems:'center',fontFamily:'Georgia,serif',color:'#15583d'},
  loginWrap:{minHeight:'100vh',background:'linear-gradient(135deg,#0c4b34,#176b49)',display:'grid',placeItems:'center',padding:20,boxSizing:'border-box',fontFamily:'Georgia,serif'},
  login:{width:'100%',maxWidth:430,boxSizing:'border-box',background:'#fff',borderRadius:22,padding:28,display:'grid',gap:12,boxShadow:'0 12px 36px rgba(0,0,0,.12)'},
  label:{fontSize:13,fontWeight:700,color:'#315a43'},
  input:{width:'100%',boxSizing:'border-box',padding:13,border:'1px solid #d5e1d8',borderRadius:10,fontSize:16},
  button:{width:'100%',border:0,borderRadius:10,padding:'13px 16px',background:'#176b49',color:'#fff',fontWeight:700,fontSize:15,cursor:'pointer'}
};
