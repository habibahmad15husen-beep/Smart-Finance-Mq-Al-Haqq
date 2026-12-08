import React, { useEffect, useMemo, useState } from 'react';

const GRADE = [
  { grade: 'A+', min: 96 },
  { grade: 'A', min: 90 },
  { grade: 'B+', min: 85 },
  { grade: 'B', min: 70 },
  { grade: 'C', min: 0 }
];
const gradeFor = value => GRADE.find(x => Number(value) >= x.min)?.grade || 'C';
const pct = (present, total) => Number(total) > 0 ? Math.round((Number(present) / Number(total)) * 1000) / 10 : 0;
const escapeHtml = value => String(value ?? '-').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fieldStyle = { width: '100%', padding: '11px 12px', border: '1px solid #d8e2da', borderRadius: 10, background: '#fff', color: '#203c2c', fontSize: 14, boxSizing: 'border-box' };
const btn = { border: 0, borderRadius: 10, padding: '10px 14px', background: '#246b48', color: '#fff', fontWeight: 700, cursor: 'pointer' };
const softBtn = { ...btn, background: '#edf4ee', color: '#28583d', border: '1px solid #d5e4d8' };
const panel = { background: '#fff', border: '1px solid #e1e9e2', borderRadius: 14, padding: 16, boxShadow: '0 3px 14px rgba(30,70,42,.04)' };
const labelStyle = { display: 'block', fontSize: 12, color: '#64766a', fontWeight: 700, marginBottom: 6 };

export default function AcademicModule({ supabase, institutionId, institutionName, role = 'admin' }) {
  const isTeacher = role === 'teacher';
  const [tab, setTab] = useState('students');
  const [attendanceForm,setAttendanceForm]=useState({student_id:'',period_id:'',meetings_total:0,meetings_present:0,meetings_excused:0,meetings_sick:0,meetings_absent:0});
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [rubrics, setRubrics] = useState([]);
  const [criteria, setCriteria] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [curriculumItems,setCurriculumItems]=useState([]);
  const [selectedCurriculumItems,setSelectedCurriculumItems]=useState([]);
  const [curriculumForm,setCurriculumForm]=useState({period_id:'',level:'Iqra',subject:'Doa & Adab',item_title:'',description:''});
  const [teacherUserId, setTeacherUserId] = useState('');
  const [assignmentClassId, setAssignmentClassId] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [studentForm, setStudentForm] = useState({ full_name: '', student_code: '', class_id: '', guardian_name: '', guardian_phone: '', address: '' });
  const [classForm, setClassForm] = useState({ name: '', level: 'Iqra', teacher_name: '' });
  const [periodForm, setPeriodForm] = useState({ name: 'Semester Ganjil 2026/2027', start_date: '2026-07-01', end_date: '2026-12-31' });
  const [evalForm, setEvalForm] = useState({ student_id: '', period_id: '', rubric_id: '', iqra_jilid_start:'', iqra_jilid_end:'', iqra_start_date:'', iqra_end_date:'', iqra_page_start:'', iqra_page_end:'', memorization_target:'', memorization_progress:'', assessment_date: new Date().toISOString().slice(0,10) });
  const [scores, setScores] = useState({});
  const [notes, setNotes] = useState({});
  const [editingEvaluation, setEditingEvaluation] = useState(null);

  const selectedStudent=students.find(x=>x.id===evalForm.student_id);
  const selectedClass=classes.find(x=>x.id===selectedStudent?.class_id);
  const levelKey=String(selectedClass?.level||'').toLowerCase().replace(/[^a-z]/g,'');
  const subjectMap={
    iqra:['Bacaan Iqra','Tauhid','Doa & Adab','Hafalan Surah Pendek'],
    praalquran:["Bacaan Al-Qur'an",'Fasohhatullisan','Hafalan Surah Pendek','Tauhid','Fiqih','Doa & Adab'],
    qiraatulquran:["Bacaan Al-Qur'an",'Fasohhatullisan','Hafalan Surah Pendek','Tauhid','Fiqih','Doa & Adab'],
    pratahfizh:['Tahfizh','Teori Ilmu Tajwid'],
    tahfizh:['Tahfizh']
  };
  const requiredSubjects=levelKey.includes('iqra')?subjectMap.iqra:levelKey.includes('praalquran')?subjectMap.praalquran:levelKey.includes('qiraatulquran')?subjectMap.qiraatulquran:levelKey.includes('pratahfizh')?subjectMap.pratahfizh:levelKey.includes('tahfizh')?subjectMap.tahfizh:[];
  const allowedRubrics=rubrics.filter(r=>requiredSubjects.includes(r.title));
  const levelName=selectedClass?.level||'';
  const selectedRubric = rubrics.find(x => x.id === evalForm.rubric_id);
  const curriculumForForm=curriculumItems.filter(x=>x.period_id===evalForm.period_id && x.level===levelName && x.subject===selectedRubric?.title);
  const activeCriteria = useMemo(() => criteria.filter(x => x.rubric_id === evalForm.rubric_id).sort((a,b) => a.sort_order-b.sort_order), [criteria, evalForm.rubric_id]);
  const academicScore = activeCriteria.length ? activeCriteria.reduce((sum,c) => sum + Number(scores[c.id] ?? 0) * Number(c.weight) / 100, 0) : 0;
  const attendance = pct(evalForm.meetings_present, evalForm.meetings_total);

  function iqraJourney(item){const rows=evaluations.filter(x=>x.student_id===item.student_id&&x.period_id===item.period_id&&rubrics.find(r=>r.id===x.rubric_id)?.title==='Bacaan Iqra').sort((a,b)=>String(a.assessment_date).localeCompare(String(b.assessment_date)));const first=rows[0]||null,last=rows[rows.length-1]||null;const start=item.iqra_jilid_start||first?.iqra_jilid||null;const end=item.iqra_jilid_end||item.iqra_jilid||last?.iqra_jilid||null;const startPage=item.iqra_page_start||first?.iqra_page_start||null;const endPage=item.iqra_page_end||last?.iqra_page_end||null;const startDate=item.iqra_start_date||first?.assessment_date||null;const endDate=item.iqra_end_date||item.assessment_date||last?.assessment_date||null;const position=(j,p)=>Number(j||0)*10000+Number(p||0);const status=!start||!end?'Belum ada data':position(end,endPage)>position(start,startPage)?'Meningkat':position(end,endPage)===position(start,startPage)?'Tetap':'Perlu ditinjau';const score=item.academic_scores||[];const total=score.reduce((sum,x)=>sum+Number(x.score||0)*Number(x.academic_rubric_criteria?.weight||0)/100,0);return {first:{assessment_date:startDate,iqra_jilid:start,iqra_page_start:startPage,iqra_page_end:startPage},last:{assessment_date:endDate,iqra_jilid:end,iqra_page_start:endPage,iqra_page_end:endPage},status,grade:score.length?gradeFor(total):'-',score:score.length?total:null};}

  async function loadAll() {
    setError('');
    const tasks = await Promise.all([
      supabase.from('academic_students').select('*').eq('institution_id', institutionId).order('full_name'),
      supabase.from('academic_classes').select('*').eq('institution_id', institutionId).order('name'),
      supabase.from('academic_periods').select('*').eq('institution_id', institutionId).order('start_date', { ascending: false }),
      supabase.from('academic_rubrics').select('*').eq('institution_id', institutionId).eq('active', true).order('title'),
      supabase.from('academic_rubric_criteria').select('*').eq('institution_id', institutionId).order('sort_order'),
      supabase.from('academic_evaluations').select('*, academic_students(full_name), academic_periods(name), academic_scores(score, criterion_id, academic_rubric_criteria(weight))').eq('institution_id', institutionId).order('assessment_date', { ascending: false }),
      supabase.from('academic_class_assignments').select('*').eq('institution_id', institutionId).order('created_at', { ascending: false }),
      supabase.from('academic_curriculum_items').select('*').eq('institution_id',institutionId).eq('active',true).order('sort_order').order('item_title')
    ]);
    const failed = tasks.find(x => x.error);
    if (failed) { setError(failed.error.message); return; }
    setStudents(tasks[0].data || []);
    setClasses(tasks[1].data || []);
    setPeriods(tasks[2].data || []);
    setRubrics(tasks[3].data || []);
    setCriteria(tasks[4].data || []);
    setEvaluations(tasks[5].data || []);
    setAssignments(tasks[6].data || []);
    setCurriculumItems(tasks[7].data || []);
  }

  useEffect(() => { loadAll(); }, [institutionId]);

  async function submitRow(table, values, successText, reset) {
    setBusy(true); setError(''); setNotice('');
    const payload = { ...values, institution_id: institutionId };
    if (table === 'academic_students') { payload.student_code = payload.student_code?.trim() || null; payload.class_id = payload.class_id || null; }
    const { error: saveError } = await supabase.from(table).insert(payload);
    if (saveError) setError(saveError.message);
    else { setNotice(successText); reset?.(); await loadAll(); }
    setBusy(false);
  }

  async function saveEvaluation(event) {
    event.preventDefault();
    if (!evalForm.student_id || !evalForm.period_id || !evalForm.rubric_id) { setError('Pilih santri, periode, dan materi penilaian.'); return; }
    if (selectedRubric?.title === 'Bacaan Iqra') {
      if (!evalForm.iqra_start_date || !evalForm.iqra_end_date || !evalForm.iqra_jilid_start || !evalForm.iqra_jilid_end || !evalForm.iqra_page_start || !evalForm.iqra_page_end) { setError('Lengkapi tanggal, jilid, dan halaman awal serta akhir Iqra.'); return; }
      if (evalForm.iqra_end_date < evalForm.iqra_start_date) { setError('Tanggal pertemuan terakhir tidak boleh lebih awal dari pertemuan perdana.'); return; }
      const startPos = Number(evalForm.iqra_jilid_start) * 10000 + Number(evalForm.iqra_page_start);
      const endPos = Number(evalForm.iqra_jilid_end) * 10000 + Number(evalForm.iqra_page_end);
      if (endPos < startPos) { setError('Jilid dan halaman akhir tidak boleh lebih rendah dari capaian awal.'); return; }
    }
    if (!activeCriteria.length || activeCriteria.some(c => scores[c.id] === undefined || scores[c.id] === '')) { setError('Isi seluruh komponen penilaian terlebih dahulu.'); return; }
    const student = students.find(x => x.id === evalForm.student_id);
    setBusy(true); setError(''); setNotice('');
    let evaluationId = editingEvaluation?.id;
    const evaluationPayload = {
      class_id: student?.class_id || null, rubric_id:evalForm.rubric_id, assessment_date: evalForm.assessment_date,
      iqra_jilid: evalForm.iqra_jilid_end ? Number(evalForm.iqra_jilid_end) : null, iqra_jilid_start: evalForm.iqra_jilid_start ? Number(evalForm.iqra_jilid_start) : null, iqra_jilid_end: evalForm.iqra_jilid_end ? Number(evalForm.iqra_jilid_end) : null, iqra_start_date: evalForm.iqra_start_date || null, iqra_end_date: evalForm.iqra_end_date || null, iqra_page_start: evalForm.iqra_page_start ? Number(evalForm.iqra_page_start) : null, iqra_page_end: evalForm.iqra_page_end ? Number(evalForm.iqra_page_end) : null,
      memorization_target: evalForm.memorization_target || null, memorization_progress: evalForm.memorization_progress || null,
      meetings_total: 0, meetings_present: 0, meetings_excused: 0, meetings_sick: 0, meetings_absent: 0,
      teacher_note: notes.teacher_note || null, strengths: notes.strengths || null,
      improvement_note: notes.improvement_note || null, next_target: notes.next_target || null,
      updated_at: new Date().toISOString()
    };
    if (evaluationId) {
      const { error: updateError } = await supabase.from('academic_evaluations').update(evaluationPayload)
        .eq('id', evaluationId).eq('institution_id', institutionId);
      if (updateError) { setError(updateError.message); setBusy(false); return; }
      const { error: deleteError } = await supabase.from('academic_scores').delete()
        .eq('evaluation_id', evaluationId).eq('rubric_id', evalForm.rubric_id);
      if (deleteError) { setError(deleteError.message); setBusy(false); return; }
    } else {
      const { data, error: insertError } = await supabase.from('academic_evaluations').insert({
        ...evaluationPayload, institution_id: institutionId, student_id: evalForm.student_id,
        period_id: evalForm.period_id, created_by: (await supabase.auth.getUser()).data.user?.id || null
      }).select('id').single();
      if (insertError) { setError(insertError.message); setBusy(false); return; }
      evaluationId = data.id;
    }
    const scoreRows = activeCriteria.map(c => ({
      institution_id: institutionId, evaluation_id: evaluationId, rubric_id: evalForm.rubric_id,
      criterion_id: c.id, score: Number(scores[c.id]), note: null
    }));
    const { error: scoreError } = await supabase.from('academic_scores').insert(scoreRows);
    if (scoreError) setError(scoreError.message);
    else {
      const {error:itemDeleteError}=await supabase.from('academic_evaluation_items').delete().eq('evaluation_id',evaluationId);
      if(itemDeleteError){setError(itemDeleteError.message);setBusy(false);return;}
      if(selectedCurriculumItems.length){const itemRows=selectedCurriculumItems.map(id=>({institution_id:institutionId,evaluation_id:evaluationId,curriculum_item_id:id,completion_status:'taught'}));const {error:itemInsertError}=await supabase.from('academic_evaluation_items').insert(itemRows);if(itemInsertError){setError(itemInsertError.message);setBusy(false);return;}}
      setNotice('Evaluasi berhasil disimpan. Nilai akhir ' + academicScore.toFixed(2) + ' (' + gradeFor(academicScore) + ').');
      setEditingEvaluation(null);
      setEvalForm({ student_id: '', period_id: periods.find(p => p.active)?.id || '', rubric_id: '', iqra_jilid_start:'', iqra_jilid_end:'', iqra_start_date:'', iqra_end_date:'', iqra_page_start:'', iqra_page_end:'', memorization_target:'', memorization_progress:'', assessment_date: new Date().toISOString().slice(0,10) });
      setScores({}); setNotes({}); setSelectedCurriculumItems([]); setTab('evaluations'); await loadAll();
    }
    setBusy(false);
  }

  async function editEvaluation(item) {
    const { data: scoreRows, error: scoreError } = await supabase.from('academic_scores').select('*').eq('evaluation_id', item.id);
    if (scoreError) { setError(scoreError.message); return; }
    const rubricId = item.rubric_id || scoreRows?.[0]?.rubric_id || '';
    setEditingEvaluation(item);
    setEvalForm({ student_id: item.student_id, period_id: item.period_id, rubric_id: rubricId, iqra_jilid_start:item.iqra_jilid_start||item.iqra_jilid||'', iqra_jilid_end:item.iqra_jilid_end||item.iqra_jilid||'', iqra_start_date:item.iqra_start_date||item.assessment_date||'', iqra_end_date:item.iqra_end_date||item.assessment_date||'', iqra_page_start:item.iqra_page_start||'', iqra_page_end:item.iqra_page_end||'', memorization_target:item.memorization_target||'', memorization_progress:item.memorization_progress||'', assessment_date: item.assessment_date });
    setScores(Object.fromEntries((scoreRows || []).map(x => [x.criterion_id, x.score])));
    const {data:chosenItems}=await supabase.from('academic_evaluation_items').select('curriculum_item_id').eq('evaluation_id',item.id);
    setSelectedCurriculumItems((chosenItems||[]).map(x=>x.curriculum_item_id));
    setNotes({ teacher_note: item.teacher_note || '', strengths: item.strengths || '', improvement_note: item.improvement_note || '', next_target: item.next_target || '' });
    setTab('assessment');
  }

  function printReport(item) {
    const student = students.find(s => s.id === item.student_id);
    const journey = rubrics.find(r=>r.id===item.rubric_id)?.title==='Bacaan Iqra' ? iqraJourney(item) : null;
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Rapor ${student?.full_name || ''}</title><style>
    body{font-family:Arial,sans-serif;color:#263d30;margin:28px}h1,h2{text-align:center;margin:4px}h1{font-size:19px}h2{font-size:14px;color:#39714d}p{margin:7px 0}table{width:100%;border-collapse:collapse;margin:14px 0}th,td{border:1px solid #ccd9cf;padding:8px;text-align:left;font-size:12px}th{background:#eaf2eb}.meta{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:20px 0}.sign{display:flex;justify-content:space-between;margin-top:55px}.sign div{width:28%;text-align:center;border-top:1px solid #aaa;padding-top:8px}@media print{button{display:none}}</style></head><body>
    <h1>MARKAZ QURAN KHAIRU UMMAH</h1><h2>RAPOR EVALUASI SANTRI</h2>
    <div class="meta"><p><b>Nama:</b> ${escapeHtml(student?.full_name)}</p><p><b>Kelas:</b> ${escapeHtml(classes.find(c=>c.id===item.class_id)?.name)}</p><p><b>Periode:</b> ${escapeHtml(periods.find(p=>p.id===item.period_id)?.name)}</p><p><b>Tanggal evaluasi:</b> ${escapeHtml(item.assessment_date)}</p></div>
    <p><b>Materi:</b> ${escapeHtml(rubrics.find(r=>r.id===item.rubric_id)?.title || '-')}</p><p><b>Capaian:</b> ${escapeHtml((item.iqra_jilid_start||item.iqra_jilid) ? `Iqra jilid ${item.iqra_jilid_start||item.iqra_jilid} halaman ${item.iqra_page_start} hingga jilid ${item.iqra_jilid_end||item.iqra_jilid} halaman ${item.iqra_page_end}` : item.memorization_target || item.memorization_progress || '-')}</p>${journey?`<p><b>Perkembangan Iqra:</b> Awal ${escapeHtml(journey.first?.assessment_date)} · Jilid ${escapeHtml(journey.first?.iqra_jilid)} halaman ${escapeHtml(journey.first?.iqra_page_start)}. Akhir ${escapeHtml(journey.last?.assessment_date)} · Jilid ${escapeHtml(journey.last?.iqra_jilid)} halaman ${escapeHtml(journey.last?.iqra_page_start)}. Status ${escapeHtml(journey.status)} · Predikat ${escapeHtml(journey.grade)}</p>`:''}<p><b>Materi semester yang dipilih:</b> ${escapeHtml((item._curriculumItems||[]).join(', ')||'-')}</p>
    <table><thead><tr><th>Komponen penilaian</th><th>Nilai</th><th>Predikat</th></tr></thead><tbody>${item._scoreRows || '<tr><td colspan="3">Buka kembali evaluasi untuk melihat rincian nilai.</td></tr>'}</tbody></table>
    <p><b>Apresiasi:</b> ${escapeHtml(item.strengths)}</p><p><b>Perlu ditingkatkan:</b> ${escapeHtml(item.improvement_note)}</p><p><b>Catatan pengajar:</b> ${escapeHtml(item.teacher_note)}</p><p><b>Target berikutnya:</b> ${escapeHtml(item.next_target)}</p>
    <div class="sign"><div>Pengajar</div><div>Koordinator</div><div>Orang Tua/Wali</div></div><script>window.onload=()=>window.print()</script></body></html>`;
    const w = window.open('', '_blank');
    if (!w) { setError('Izinkan pop-up untuk mencetak rapor.'); return; }
    w.document.write(html); w.document.close();
  }

  const tabs = isTeacher
    ? [['students','Santri Binaan'],['attendance','Absensi'],['assessment','Input Nilai'],['evaluations','Rekap & Rapor']]
    : [['students','Data Santri'],['classes','Kelas'],['periods','Periode'],['attendance','Absensi'],['assessment','Input Nilai'],['evaluations','Rekap & Rapor'],['assignments','Akun & Penugasan'],['curriculum','Bank Materi']];

  return <section style={{ marginTop: 16, color: '#24412f' }}>
    <div style={{ ...panel, background: 'linear-gradient(120deg,#f4faf4,#fff)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
      <div><div style={{ fontSize: 11, letterSpacing: 1.2, color: '#a27d35', fontWeight: 800 }}>MODUL AKADEMIK MQKU</div><h2 style={{ margin: '5px 0', fontSize: 21 }}>Evaluasi & Rapor Santri</h2><div style={{ fontSize: 12, color: '#708074' }}>{institutionName} · Data akademik terpisah dari keuangan</div></div>
      <button style={softBtn} onClick={loadAll}>↻ Muat ulang</button>
    </div>
    {error && <div role="alert" style={{ ...panel, marginTop: 12, borderColor: '#edc9c5', color: '#a33b32' }}>{error}</div>}
    {notice && <div role="status" style={{ ...panel, marginTop: 12, borderColor: '#cfe2d2', color: '#276443' }}>{notice}</div>}
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, padding: '12px 0', alignItems: 'stretch' }}>{tabs.map(([key,title]) => <button key={key} onClick={() => { setTab(key); setError(''); setNotice(''); }} style={{ ...((tab===key)?btn:softBtn), flex: '1 1 auto', minWidth: 0, whiteSpace:'normal', fontSize:12, lineHeight:1.3 }}>{title}</button>)}</div>

    {tab==='students' && <div style={panel}>
      {!isTeacher && <><h3 style={{ marginTop:0 }}>Tambah data santri</h3>
      <form onSubmit={e=>{e.preventDefault();submitRow('academic_students',studentForm,'Data santri berhasil ditambahkan.',()=>setStudentForm({full_name:'',student_code:'',class_id:'',guardian_name:'',guardian_phone:'',address:''}));}} style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:10 }}>
        <label><span style={labelStyle}>Nama lengkap *</span><input style={fieldStyle} required value={studentForm.full_name} onChange={e=>setStudentForm({...studentForm,full_name:e.target.value})}/></label>
        <label><span style={labelStyle}>Kode santri (opsional)</span><input style={fieldStyle} value={studentForm.student_code} onChange={e=>setStudentForm({...studentForm,student_code:e.target.value})}/></label>
        <label><span style={labelStyle}>Kelas</span><select style={fieldStyle} value={studentForm.class_id} onChange={e=>setStudentForm({...studentForm,class_id:e.target.value})}><option value="">Pilih kelas</option>{classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label><span style={labelStyle}>Nama wali santri</span><input style={fieldStyle} value={studentForm.guardian_name} onChange={e=>setStudentForm({...studentForm,guardian_name:e.target.value})}/></label>
        <label><span style={labelStyle}>No. HP wali</span><input style={fieldStyle} value={studentForm.guardian_phone} onChange={e=>setStudentForm({...studentForm,guardian_phone:e.target.value})}/></label>
        <label><span style={labelStyle}>Alamat</span><input style={fieldStyle} value={studentForm.address} onChange={e=>setStudentForm({...studentForm,address:e.target.value})}/></label>
        <button style={{...btn,alignSelf:'end'}} disabled={busy}>Simpan santri</button>
      </form>
      </>}
      <h3>{isTeacher ? 'Santri binaan' : 'Daftar santri'} · {students.length}</h3>
      <div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}><thead><tr><th style={{textAlign:'left',padding:9}}>Nama</th><th style={{textAlign:'left',padding:9}}>Kelas</th><th style={{textAlign:'left',padding:9}}>Wali</th></tr></thead><tbody>{students.map(s=><tr key={s.id}><td style={{padding:9,borderTop:'1px solid #e8eee9'}}>{s.full_name}</td><td style={{padding:9,borderTop:'1px solid #e8eee9'}}>{classes.find(c=>c.id===s.class_id)?.name || '-'}</td><td style={{padding:9,borderTop:'1px solid #e8eee9'}}>{s.guardian_name || '-'}</td></tr>)}</tbody></table></div>
    </div>}

    {tab==='assignments' && !isTeacher && <div style={panel}>
      <h3 style={{marginTop:0}}>Akun guru & penugasan kelas</h3>
      <p style={{fontSize:13,color:'#68796d'}}>Buat akun guru terlebih dahulu di Supabase Authentication. Salin User UID guru, lalu daftarkan dan pilih kelas yang diampu. Guru hanya dapat melihat kelas yang ditugaskan.</p>
      <form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');setNotice('');const uid=teacherUserId.trim();const {error:memberError}=await supabase.from('academic_members').upsert({institution_id:institutionId,user_id:uid,role:'teacher'},{onConflict:'institution_id,user_id'});if(memberError){setError('Gagal mendaftarkan guru: '+memberError.message);setBusy(false);return;}const {error:assignError}=await supabase.from('academic_class_assignments').upsert({institution_id:institutionId,teacher_user_id:uid,class_id:assignmentClassId},{onConflict:'class_id,teacher_user_id'});if(assignError)setError('Akun terdaftar, tetapi penugasan gagal: '+assignError.message);else{setNotice('Akun guru berhasil didaftarkan dan ditugaskan.');setTeacherUserId('');setAssignmentClassId('');await loadAll();}setBusy(false);}} style={{display:'grid',gap:10}}>
        <label><span style={labelStyle}>User UID guru dari Supabase Auth *</span><input style={fieldStyle} required value={teacherUserId} onChange={e=>setTeacherUserId(e.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"/></label>
        <label><span style={labelStyle}>Kelas yang ditugaskan *</span><select style={fieldStyle} required value={assignmentClassId} onChange={e=>setAssignmentClassId(e.target.value)}><option value="">Pilih kelas</option>{classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <button style={btn} disabled={busy}>Daftarkan & tugaskan guru</button>
      </form>
      <h3>Daftar penugasan</h3>
      {assignments.map(a=><div key={a.id} style={{padding:'10px 0',borderBottom:'1px solid #e8eee9',fontSize:13}}><b>{classes.find(c=>c.id===a.class_id)?.name || 'Kelas tidak ditemukan'}</b><div style={{color:'#68796d',overflowWrap:'anywhere'}}>User UID: {a.teacher_user_id}</div></div>)}
    </div>}
    {tab==='classes' && !isTeacher && <div style={panel}>
      <h3 style={{marginTop:0}}>Kelola kelas MQKU</h3>
      <form onSubmit={e=>{e.preventDefault();submitRow('academic_classes',classForm,'Kelas berhasil ditambahkan.',()=>setClassForm({name:'',level:'Iqra',teacher_name:''}));}} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
        <label><span style={labelStyle}>Nama kelas *</span><input style={fieldStyle} required value={classForm.name} onChange={e=>setClassForm({...classForm,name:e.target.value})}/></label>
        <label><span style={labelStyle}>Level</span><select style={fieldStyle} value={classForm.level} onChange={e=>setClassForm({...classForm,level:e.target.value})}>{['Iqra','Pra Al-Qur’an','Qira’atul Qur’an','Pra Tahfizh','Tahfizh'].map(x=><option key={x}>{x}</option>)}</select></label>
        <label><span style={labelStyle}>Pengajar</span><input style={fieldStyle} value={classForm.teacher_name} onChange={e=>setClassForm({...classForm,teacher_name:e.target.value})}/></label>
        <button style={{...btn,alignSelf:'end'}} disabled={busy}>Simpan kelas</button>
      </form>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:10,marginTop:14}}>{classes.map(c=><div key={c.id} style={{...panel,background:'#f9fcf9'}}><b>{c.name}</b><div style={{fontSize:12,color:'#68796d',marginTop:5}}>{c.level} · {c.teacher_name || 'Pengajar belum diatur'}</div></div>)}</div>
    </div>}

    {tab==='periods' && !isTeacher && <div style={panel}>
      <h3 style={{marginTop:0}}>Periode penilaian</h3>
      <form onSubmit={e=>{e.preventDefault();submitRow('academic_periods',{...periodForm,active:true},'Periode berhasil dibuat.',()=>{});}} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
        <label><span style={labelStyle}>Nama periode</span><input style={fieldStyle} required value={periodForm.name} onChange={e=>setPeriodForm({...periodForm,name:e.target.value})}/></label>
        <label><span style={labelStyle}>Tanggal mulai</span><input style={fieldStyle} type="date" required value={periodForm.start_date} onChange={e=>setPeriodForm({...periodForm,start_date:e.target.value})}/></label>
        <label><span style={labelStyle}>Tanggal selesai</span><input style={fieldStyle} type="date" required value={periodForm.end_date} onChange={e=>setPeriodForm({...periodForm,end_date:e.target.value})}/></label>
        <button style={{...btn,alignSelf:'end'}} disabled={busy}>Buat periode</button>
      </form>
      {periods.map(p=><div key={p.id} style={{padding:'12px 0',borderBottom:'1px solid #e8eee9'}}><b>{p.name}</b><div style={{fontSize:12,color:'#68796d'}}>{p.start_date} s.d. {p.end_date} {p.active?'· Aktif':''}</div></div>)}
    </div>}

    {tab==='curriculum' && !isTeacher && <div style={panel}>
      <h3 style={{marginTop:0}}>Bank materi semester</h3><p style={{fontSize:13,color:'#718075'}}>Admin mengatur daftar materi per periode dan jenjang. Guru hanya memilih materi yang sudah diajarkan.</p>
      <form onSubmit={e=>{e.preventDefault();submitRow('academic_curriculum_items',{...curriculumForm,sort_order:curriculumItems.filter(x=>x.period_id===curriculumForm.period_id&&x.level===curriculumForm.level&&x.subject===curriculumForm.subject).length+1},'Materi berhasil ditambahkan.',()=>setCurriculumForm({...curriculumForm,item_title:'',description:''}));}} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
        <label><span style={labelStyle}>Periode *</span><select required style={fieldStyle} value={curriculumForm.period_id} onChange={e=>setCurriculumForm({...curriculumForm,period_id:e.target.value})}><option value="">Pilih periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label><span style={labelStyle}>Jenjang *</span><select style={fieldStyle} value={curriculumForm.level} onChange={e=>setCurriculumForm({...curriculumForm,level:e.target.value})}>{['Iqra','Pra Al-Qur’an','Qira’atul Qur’an','Pra Tahfizh','Tahfizh'].map(x=><option key={x}>{x}</option>)}</select></label>
        <label><span style={labelStyle}>Mata pelajaran *</span><select style={fieldStyle} value={curriculumForm.subject} onChange={e=>setCurriculumForm({...curriculumForm,subject:e.target.value})}>{['Bacaan Iqra',"Bacaan Al-Qur'an",'Fasohhatullisan','Hafalan Surah Pendek','Tauhid','Fiqih','Doa & Adab','Tahfizh','Teori Ilmu Tajwid'].map(x=><option key={x}>{x}</option>)}</select></label>
        <label><span style={labelStyle}>Nama materi / doa *</span><input required style={fieldStyle} value={curriculumForm.item_title} onChange={e=>setCurriculumForm({...curriculumForm,item_title:e.target.value})} placeholder="Contoh: Doa sebelum belajar"/></label>
        <label><span style={labelStyle}>Keterangan (opsional)</span><input style={fieldStyle} value={curriculumForm.description} onChange={e=>setCurriculumForm({...curriculumForm,description:e.target.value})}/></label>
        <button style={{...btn,alignSelf:'end'}} disabled={busy}>Tambah ke bank materi</button>
      </form>
      <h4>Daftar materi tersimpan</h4>{curriculumItems.map(x=><div key={x.id} style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center',padding:'10px 0',borderBottom:'1px solid #e8eee9'}}><div><b>{x.item_title}</b><div style={{fontSize:12,color:'#718075'}}>{x.level} · {x.subject} · {periods.find(p=>p.id===x.period_id)?.name||''}</div></div><button type="button" style={softBtn} onClick={async()=>{const {error:delError}=await supabase.from('academic_curriculum_items').update({active:false}).eq('id',x.id);if(delError)setError(delError.message);else{setNotice('Materi dinonaktifkan.');await loadAll();}}}>Nonaktifkan</button></div>)}
    </div>}
    {tab==='attendance' && <form style={panel} onSubmit={async e=>{e.preventDefault();const total=Number(attendanceForm.meetings_total),sum=Number(attendanceForm.meetings_present)+Number(attendanceForm.meetings_excused)+Number(attendanceForm.meetings_sick)+Number(attendanceForm.meetings_absent);if(sum>total){setError('Jumlah hadir, izin, sakit, dan alfa tidak boleh melebihi total pertemuan.');return;}setBusy(true);setError('');const st=students.find(x=>x.id===attendanceForm.student_id);const {error:err}=await supabase.from('academic_attendance_summaries').upsert({...attendanceForm,meetings_total:total,meetings_present:Number(attendanceForm.meetings_present),meetings_excused:Number(attendanceForm.meetings_excused),meetings_sick:Number(attendanceForm.meetings_sick),meetings_absent:Number(attendanceForm.meetings_absent),class_id:st?.class_id||null,institution_id:institutionId,updated_at:new Date().toISOString()},{onConflict:'student_id,period_id'});if(err)setError(err.message);else setNotice('Rekap absensi berhasil disimpan.');setBusy(false);}}>
      <h3 style={{marginTop:0}}>Rekap absensi santri</h3>
      <p style={{fontSize:13,color:'#718075'}}>Absensi dicatat terpisah dari penilaian materi dan akan menjadi bagian pendukung rapor.</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
        <label><span style={labelStyle}>Santri *</span><select required style={fieldStyle} value={attendanceForm.student_id} onChange={e=>setAttendanceForm({...attendanceForm,student_id:e.target.value})}><option value="">Pilih santri</option>{students.map(x=><option key={x.id} value={x.id}>{x.full_name}</option>)}</select></label>
        <label><span style={labelStyle}>Periode *</span><select required style={fieldStyle} value={attendanceForm.period_id} onChange={e=>setAttendanceForm({...attendanceForm,period_id:e.target.value})}><option value="">Pilih periode</option>{periods.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        {['meetings_total','meetings_present','meetings_excused','meetings_sick','meetings_absent'].map((key,i)=><label key={key}><span style={labelStyle}>{['Total pertemuan','Hadir','Izin','Sakit','Alfa'][i]}</span><input type="number" min="0" required style={fieldStyle} value={attendanceForm[key]} onChange={e=>setAttendanceForm({...attendanceForm,[key]:e.target.value})}/></label>)}
      </div>
      <div style={{marginTop:12,padding:12,background:'#f0f6f1',borderRadius:10,fontSize:13}}>Persentase hadir: <b>{pct(attendanceForm.meetings_present,attendanceForm.meetings_total)}% · {gradeFor(pct(attendanceForm.meetings_present,attendanceForm.meetings_total))}</b></div>
      <button style={{...btn,marginTop:12}} disabled={busy}>Simpan absensi</button>
    </form>}
    {tab==='assessment' && <form style={panel} onSubmit={saveEvaluation}>
      <h3 style={{marginTop:0}}>Input nilai materi santri</h3>
      {editingEvaluation && <p style={{color:'#9a6e26',fontSize:12}}>Mode edit evaluasi. Simpan akan memperbarui nilai yang ada.</p>}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
        <label><span style={labelStyle}>Santri *</span><select style={fieldStyle} required value={evalForm.student_id} onChange={e=>{setEvalForm({...evalForm,student_id:e.target.value,rubric_id:''});setScores({});setEditingEvaluation(null);}}><option value="">Pilih santri</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name}</option>)}</select></label>
        <label><span style={labelStyle}>Periode *</span><select style={fieldStyle} required value={evalForm.period_id} onChange={e=>setEvalForm({...evalForm,period_id:e.target.value})}><option value="">Pilih periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label><span style={labelStyle}>Materi wajib *</span><select style={fieldStyle} required value={evalForm.rubric_id} onChange={e=>{const rubricId=e.target.value;setEvalForm({...evalForm,rubric_id:rubricId});setScores(Object.fromEntries(criteria.filter(c=>c.rubric_id===rubricId).map(c=>[c.id,80])));setEditingEvaluation(null);}}><option value="">Pilih materi</option>{allowedRubrics.map(r=><option key={r.id} value={r.id}>{r.title}</option>)}</select></label>
        <label><span style={labelStyle}>Tanggal evaluasi</span><input style={fieldStyle} type="date" value={evalForm.assessment_date} onChange={e=>setEvalForm({...evalForm,assessment_date:e.target.value})}/></label>
      </div>
      {selectedStudent && <div style={{marginTop:10,padding:12,background:'#f0f6f1',borderRadius:10,fontSize:13}}>Jenjang: <b>{selectedClass?.level||'Belum ditentukan'}</b><div style={{marginTop:5}}>Materi wajib: {requiredSubjects.length?requiredSubjects.join(' · '):'Pilih santri dengan kelas yang sudah ditentukan.'}</div></div>}
      {selectedRubric?.title==='Bacaan Iqra' && <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10,marginTop:12}}><label><span style={labelStyle}>Tanggal pertemuan perdana *</span><input required type="date" style={fieldStyle} value={evalForm.iqra_start_date||''} onChange={e=>setEvalForm({...evalForm,iqra_start_date:e.target.value})}/></label><label><span style={labelStyle}>Tanggal pertemuan terakhir *</span><input required type="date" style={fieldStyle} value={evalForm.iqra_end_date||''} onChange={e=>setEvalForm({...evalForm,iqra_end_date:e.target.value})}/></label><label><span style={labelStyle}>Jilid awal (1–6) *</span><select required style={fieldStyle} value={evalForm.iqra_jilid_start||''} onChange={e=>setEvalForm({...evalForm,iqra_jilid_start:e.target.value})}><option value="">Pilih jilid awal</option>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label><label><span style={labelStyle}>Halaman awal *</span><input required type="number" min="1" style={fieldStyle} value={evalForm.iqra_page_start||''} onChange={e=>setEvalForm({...evalForm,iqra_page_start:e.target.value})}/></label><label><span style={labelStyle}>Jilid akhir (1–6) *</span><select required style={fieldStyle} value={evalForm.iqra_jilid_end||''} onChange={e=>setEvalForm({...evalForm,iqra_jilid_end:e.target.value})}><option value="">Pilih jilid akhir</option>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label><label><span style={labelStyle}>Halaman akhir *</span><input required type="number" min="1" style={fieldStyle} value={evalForm.iqra_page_end||''} onChange={e=>setEvalForm({...evalForm,iqra_page_end:e.target.value})}/></label></div>}
      {(selectedRubric?.title==="Bacaan Al-Qur'an" || selectedRubric?.title==='Hafalan Surah Pendek') && <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10,marginTop:12}}><label><span style={labelStyle}>Surah / Juz / Ayat yang dipelajari atau dihafal</span><input style={fieldStyle} value={evalForm.memorization_target||''} onChange={e=>setEvalForm({...evalForm,memorization_target:e.target.value})} placeholder="Contoh: Al-Baqarah, Juz 1, ayat 1–5"/></label><label><span style={labelStyle}>Capaian bacaan / hafalan</span><input style={fieldStyle} value={evalForm.memorization_progress||''} onChange={e=>setEvalForm({...evalForm,memorization_progress:e.target.value})} placeholder="Contoh: Lancar sampai ayat 5"/></label></div>}
      {selectedRubric?.title==='Tahfizh' && <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10,marginTop:12}}><label><span style={labelStyle}>Target hafalan</span><input style={fieldStyle} value={evalForm.memorization_target||''} onChange={e=>setEvalForm({...evalForm,memorization_target:e.target.value})} placeholder="Surah / juz target"/></label><label><span style={labelStyle}>Capaian hafalan</span><input style={fieldStyle} value={evalForm.memorization_progress||''} onChange={e=>setEvalForm({...evalForm,memorization_progress:e.target.value})} placeholder="Capaian ziyadah / murojaah"/></label></div>}
      {selectedRubric && <div style={{marginTop:14}}><h4>Daftar materi semester yang sudah diajarkan</h4>{curriculumForForm.length?curriculumForForm.map(x=><label key={x.id} style={{display:'flex',gap:9,alignItems:'center',padding:'8px 0',borderBottom:'1px solid #edf1ed',fontSize:13}}><input type="checkbox" checked={selectedCurriculumItems.includes(x.id)} onChange={e=>setSelectedCurriculumItems(old=>e.target.checked?[...old,x.id]:old.filter(id=>id!==x.id))}/><span><b>{x.item_title}</b>{x.description&&<small style={{display:'block',color:'#718075'}}>{x.description}</small>}</span></label>):<p style={{fontSize:13,color:'#a16a31'}}>Admin belum menambahkan daftar materi untuk {levelName} · {selectedRubric.title} pada periode ini.</p>}<h4>{selectedRubric.title} · Komponen dan bobot</h4>{activeCriteria.map(c=><div key={c.id} style={{padding:'12px 0',borderBottom:'1px solid #e7eee8'}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:8,fontSize:13}}><b>{c.name}</b><b>{c.weight}%</b></div>
        <input aria-label={'Nilai '+c.name} type="range" min="0" max="100" step="1" value={scores[c.id] ?? 80} onChange={e=>setScores({...scores,[c.id]:Number(e.target.value)})} style={{width:'100%',accentColor:'#28734c'}}/>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'#66786b'}}><span>Nilai: {scores[c.id] ?? 80}</span><span>{gradeFor(scores[c.id] ?? 80)}</span></div>
        {c.descriptions && <small style={{color:'#718075'}}>{c.descriptions.A || ''}</small>}
      </div>)}
      <div style={{marginTop:12,padding:14,borderRadius:12,background:'#edf5ee',display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><b>Nilai akhir tertimbang</b><strong>{academicScore.toFixed(2)} · {gradeFor(academicScore)}</strong></div></div>}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:10,marginTop:14}}>
        {['strengths','improvement_note','teacher_note','next_target'].map((key,i)=><label key={key}><span style={labelStyle}>{['Apresiasi / keunggulan','Perlu ditingkatkan','Catatan pengajar','Target berikutnya'][i]}</span><textarea style={{...fieldStyle,minHeight:70,resize:'vertical'}} value={notes[key]||''} onChange={e=>setNotes({...notes,[key]:e.target.value})}/></label>)}
      </div>
      <div style={{display:'flex',gap:8,marginTop:14,flexWrap:'wrap'}}><button style={btn} disabled={busy}>{busy?'Menyimpan...':'Simpan evaluasi'}</button><button type="button" style={softBtn} onClick={()=>{setEditingEvaluation(null);setEvalForm({student_id:'',period_id:'',rubric_id:'',iqra_jilid_start:'',iqra_jilid_end:'',iqra_start_date:'',iqra_end_date:'',iqra_page_start:'',iqra_page_end:'',memorization_target:'',memorization_progress:'',assessment_date:new Date().toISOString().slice(0,10)});setScores({});setNotes({});}}>Kosongkan form</button></div>
    </form>}

    {tab==='evaluations' && <div style={panel}>
      <h3 style={{marginTop:0}}>Rekap evaluasi dan rapor</h3>
      {!evaluations.length && <p style={{color:'#6d7d71'}}>Belum ada evaluasi yang tersimpan.</p>}
      {evaluations.map(item=><div key={item.id} style={{padding:'13px 0',borderBottom:'1px solid #e6ede7'}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><div><b>{item.academic_students?.full_name || students.find(s=>s.id===item.student_id)?.full_name || 'Santri'}</b><div style={{fontSize:12,color:'#718075'}}>{rubrics.find(r=>r.id===item.rubric_id)?.title || 'Materi'} · {item.academic_periods?.name || periods.find(p=>p.id===item.period_id)?.name || '-'} · {item.assessment_date}</div></div><div style={{display:'flex',gap:6,flexWrap:'wrap'}}><button style={softBtn} onClick={()=>editEvaluation(item)}>Edit</button><button style={softBtn} onClick={async()=>{const {data}=await supabase.from('academic_scores').select('*, academic_rubric_criteria(name)').eq('evaluation_id',item.id);const {data:lessonRows}=await supabase.from('academic_evaluation_items').select('academic_curriculum_items(item_title)').eq('evaluation_id',item.id);const rows=(data||[]).map(x=>'<tr><td>'+escapeHtml(x.academic_rubric_criteria?.name)+'</td><td>'+escapeHtml(x.score)+'</td><td>'+gradeFor(x.score)+'</td></tr>').join('');printReport({...item,_scoreRows:rows,_curriculumItems:(lessonRows||[]).map(x=>x.academic_curriculum_items?.item_title)});}}>Cetak rapor</button></div></div>
        <div style={{fontSize:13,marginTop:6}}>Materi: {rubrics.find(r=>r.id===item.rubric_id)?.title || '-'} {(item.iqra_jilid_start||item.iqra_jilid) ? `· Iqra jilid ${item.iqra_jilid_start||item.iqra_jilid} hlm ${item.iqra_page_start} → jilid ${item.iqra_jilid_end||item.iqra_jilid} hlm ${item.iqra_page_end}` : item.memorization_target ? `· ${item.memorization_target}` : ''}</div>
        {rubrics.find(r=>r.id===item.rubric_id)?.title==='Bacaan Iqra' && (()=>{const j=iqraJourney(item);return <div style={{marginTop:9,padding:11,background:'#f0f6f1',borderRadius:10,fontSize:12}}><b>Perkembangan Iqra semester</b><div>Pertemuan perdana: {j.first?`${j.first.assessment_date} · Jilid ${j.first.iqra_jilid||'-'} halaman ${j.first.iqra_page_start||'-'}–${j.first.iqra_page_end||'-'}`:'Belum dicatat'}</div><div>Pertemuan terakhir: {j.last?`${j.last.assessment_date} · Jilid ${j.last.iqra_jilid||'-'} halaman ${j.last.iqra_page_start||'-'}–${j.last.iqra_page_end||'-'}`:'Belum dicatat'}</div><div style={{marginTop:4}}><b>Status: {j.status}</b> · Predikat: {j.grade}</div></div>})()}
        {item.teacher_note&&<div style={{fontSize:12,marginTop:7,color:'#52685a'}}>Catatan pengajar: {item.teacher_note}</div>}
      </div>)}
    </div>}
  </section>;
}
