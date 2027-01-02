import React, { useEffect, useState } from 'react';
import { academicSupabase as supabase } from './academicSupabase.js';
import AcademicModule from './AcademicModule.jsx';

const MQKU_ID = '3f70fd18-b970-4812-8e3a-6a0962504522';

export default function AcademicPortal() {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState('');
  const [teacherGreeting, setTeacherGreeting] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function resolveAccess(currentSession) {
    setError('');
    if (!currentSession?.user?.id) { setRole(''); setTeacherGreeting(null); setLoading(false); return; }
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
    } else {
      setRole(data.role);
      if (data.role === 'teacher') {
        const userId = currentSession.user.id;
        let teacher = null;
        const direct = await supabase.from('academic_teachers').select('full_name,gender').eq('institution_id', MQKU_ID).eq('user_id', userId).maybeSingle();
        if (!direct.error && direct.data?.full_name) teacher = direct.data;
        if (!teacher) {
          const account = await supabase.from('academic_teacher_accounts').select('teacher_id').eq('institution_id', MQKU_ID).eq('user_id', userId).maybeSingle();
          if (!account.error && account.data?.teacher_id) {
            const linked = await supabase.from('academic_teachers').select('full_name,gender').eq('institution_id', MQKU_ID).eq('id', account.data.teacher_id).maybeSingle();
            if (!linked.error && linked.data?.full_name) teacher = linked.data;
          }
        }
        setTeacherGreeting(teacher ? {
          name: teacher.full_name.trim(),
          title: teacher.gender === 'P' ? 'Ustadzah' : teacher.gender === 'L' ? 'Ustadz' : ''
        } : { name: currentSession.user.email || 'Nama belum terhubung', title: '' });
      } else setTeacherGreeting(null);
    }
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
      setTeacherGreeting(null);
      setLoading(true);
      Promise.resolve().then(() => resolveAccess(nextSession));
    });
    return () => { alive = false; data.subscription.unsubscribe(); };
  }, []);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    const identifier = email.trim().toLowerCase();
    const authEmail = identifier.includes('@') ? identifier : `${identifier}@teachers.mqku.internal`;
    const {error: loginError} = await supabase.auth.signInWithPassword({email: authEmail,password});
    if (loginError) setError('Username/email atau password tidak sesuai.');
    setBusy(false);
  }

  async function changeInitialPassword(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (newPassword.length < 10) { setError('Password baru minimal 10 karakter.'); return; }
    if (newPassword !== confirmPassword) { setError('Konfirmasi password belum sama.'); return; }
    setBusy(true);
    const {data,error:changeError}=await supabase.auth.updateUser({
      password:newPassword,
      data:{...(session?.user?.user_metadata||{}),must_change_password:false}
    });
    if (changeError) setError('Password gagal diperbarui: '+changeError.message);
    else {
      setSession(current=>current?{...current,user:data.user}:current);
      setNewPassword('');
      setConfirmPassword('');
      setNotice('Password berhasil diperbarui. Silakan lanjutkan ke Akademik MQKU.');
    }
    setBusy(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null); setRole(''); setTeacherGreeting(null); setPassword(''); setNewPassword(''); setConfirmPassword('');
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

  const mustChangePassword = session.user?.user_metadata?.must_change_password === true;

  return <main className="academic-accessibility" style={{minHeight:'100vh',background:'#f3f7f3',color:'#24412f',padding:'16px',boxSizing:'border-box'}}>
    <style>{` .academic-accessibility{font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#203b2b;color-scheme:light}.academic-accessibility *{box-sizing:border-box}.academic-accessibility p,.academic-accessibility small,.academic-accessibility label,.academic-accessibility td,.academic-accessibility th{line-height:1.55}.academic-accessibility label{font-size:15px!important;color:#294b37!important;font-weight:700}.academic-accessibility input:not([type=checkbox]):not([type=radio]),.academic-accessibility select,.academic-accessibility textarea{font-size:16px!important;min-height:48px;border:1.5px solid #aebfb2!important;border-radius:10px!important;color:#203b2b!important;background:#fff}.academic-accessibility select,.academic-accessibility option,.academic-accessibility input[type=date],.academic-accessibility input[type=time],.academic-accessibility input[type=datetime-local]{color-scheme:light;background-color:#fff!important;color:#203b2b!important}.academic-accessibility option{font-size:16px;background:#fff!important;color:#203b2b!important}.academic-accessibility input:focus,.academic-accessibility select:focus,.academic-accessibility textarea:focus{outline:3px solid #287b50!important;outline-offset:2px;border-color:#176443!important}.academic-accessibility button{font-size:15px;line-height:1.35;min-height:44px}.academic-accessibility h1,.academic-accessibility h2,.academic-accessibility h3,.academic-accessibility h4{line-height:1.35;color:#173f2c}.academic-accessibility table{border-collapse:separate;border-spacing:0;border:1.5px solid #b8c8bc;border-radius:10px;overflow:hidden}.academic-accessibility th{background:#e8f0ea!important;color:#203b2b!important;font-weight:800;border-bottom:2px solid #aebfb2!important}.academic-accessibility td{border-bottom:1px solid #cbd7ce!important}.academic-accessibility hr{border:0;border-top:1.5px solid #bdcbbf}.academic-accessibility [style*=\"borderBottom\"]{border-bottom-color:#c1cec4!important}.academic-accessibility [style*=\"border: 1px solid\"],.academic-accessibility [style*=\"border:1px solid\"]{border-color:#bdcbbf!important}.academic-accessibility :focus-visible{outline:3px solid #287b50;outline-offset:2px}@media(max-width:600px){.academic-accessibility{padding:12px!important;font-size:16px}.academic-accessibility label{font-size:14px!important}.academic-accessibility button{min-height:46px}}`}</style>
    <header style={{maxWidth:1000,margin:'0 auto 16px',padding:16,borderRadius:16,background:'#104a34',color:'#fff',display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}}>
      <div>
        <strong>AKADEMIK MQKU</strong>
        <div style={{fontSize:12,opacity:.85}}>{role==='admin'?'Admin Akademik':'Portal Pengajar'}</div>
        {role==='teacher' && <div style={{fontSize:16,fontWeight:800,marginTop:5,color:'#fff'}}>
          {teacherGreeting?.name
            ? 'Selamat Mengajar ' + (teacherGreeting.title ? teacherGreeting.title + ' ' : '') + teacherGreeting.name
            : 'Memuat identitas pengajar...'}
        </div>}
      </div>
      <button onClick={logout} style={{...styles.button,width:'auto',background:'#fff',color:'#15583d'}}>Keluar</button>
    </header>
    <div style={{maxWidth:1000,margin:'0 auto'}}>
      {mustChangePassword ? <form onSubmit={changeInitialPassword} style={{...styles.login,maxWidth:460,margin:'40px auto'}}>
        <div style={{fontSize:12,letterSpacing:2,color:'#a27d35',fontWeight:800}}>KEAMANAN AKUN</div>
        <h2 style={{margin:'4px 0',color:'#15583d'}}>Buat password pribadi</h2>
        <p style={{color:'#68796d',fontSize:14,lineHeight:1.6}}>Demi keamanan, ganti password awal yang diberikan admin sebelum menggunakan portal Akademik.</p>
        <label style={styles.label}>Password baru</label>
        <input style={styles.input} type="password" autoComplete="new-password" minLength={10} required value={newPassword} onChange={e=>setNewPassword(e.target.value)}/>
        <label style={styles.label}>Ulangi password baru</label>
        <input style={styles.input} type="password" autoComplete="new-password" minLength={10} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/>
        {error && <p role="alert" style={{color:'#a33b32',fontSize:13}}>{error}</p>}
        {notice && <p role="status" style={{color:'#216b45',fontSize:13}}>{notice}</p>}
        <button style={styles.button} disabled={busy}>{busy?'Menyimpan...':'Simpan password dan lanjutkan'}</button>
      </form> : <AcademicModule supabase={supabase} institutionId={MQKU_ID} institutionName="Markaz Quran Khairu Ummah" role={role}/>}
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
