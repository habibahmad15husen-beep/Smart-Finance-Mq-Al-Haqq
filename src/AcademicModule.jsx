import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { jsPDF } from 'jspdf';
import lpptkaLogoBase64 from './logo-lpptka.base64?raw';
import { BookOpen, ClipboardCheck, FileText, UsersRound } from 'lucide-react';

const GRADE = [
  { grade: 'A+', min: 96 },
  { grade: 'A', min: 90 },
  { grade: 'B+', min: 85 },
  { grade: 'B', min: 80 },
  { grade: 'C', min: 0 }
];
const gradeFor = value => GRADE.find(x => Number(value) >= x.min)?.grade || 'C';
const iqroGradeFor = value => { const n=Number(value); return n>=90?'A':n>=80?'B':n>=76?'C':n>=70?'C-':'D'; };
const academicGradeFor = value => { const n=Number(value); return n>=90?'A':n>=80?'B':n>=76?'C':n>=70?'C-':'D'; };
const iqroDecisionFor = value => Number(value)>=70?'LANJUT':'ULANGI';
const formatReadingCorrection = value => { if(!value)return '-'; try{const data=typeof value==='string'?JSON.parse(value):value;const p=data?.pra_quran;if(p)return `Bacaan: ${p.bacaan_score??'-'}/100 · Tajwid: ${p.tajwid_score??'-'}/100 · Bobot 60% : 40%`;return typeof data==='string'?data:JSON.stringify(data);}catch{return String(value);} };
const pct = (present, total) => Number(total) > 0 ? Math.round((Number(present) / Number(total)) * 1000) / 10 : 0;
const localDateString = () => { const now = new Date(); const pad = value => String(value).padStart(2, '0'); return `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`; };
const escapeHtml = value => String(value ?? '-').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fieldStyle = { width: '100%', padding: '11px 12px', border: '1px solid #d8e2da', borderRadius: 10, background: '#fff', color: '#203c2c', fontSize: 14, boxSizing: 'border-box' };
const btn = { border: 0, borderRadius: 10, padding: '10px 14px', background: '#246b48', color: '#fff', fontWeight: 700, cursor: 'pointer' };
const softBtn = { ...btn, background: '#edf4ee', color: '#28583d', border: '1px solid #d5e4d8' };
const panel = { background: '#fff', border: '1px solid #e1e9e2', borderRadius: 14, padding: 16, boxShadow: '0 3px 14px rgba(30,70,42,.04)' };
const labelStyle = { display: 'block', fontSize: 12, color: '#64766a', fontWeight: 700, marginBottom: 6 };
const menuActionStyle = { display:'block', width:'100%', textAlign:'left', border:0, background:'transparent', padding:'10px 12px', borderRadius:8, color:'#28583d', fontSize:13, cursor:'pointer' };


function MQSelect({children,value,onChange,style,disabled=false,required=false,'aria-label':ariaLabel}) {
  const [open,setOpen]=useState(false);
  const [menuRect,setMenuRect]=useState(null);
  const rootRef=React.useRef(null);
  const menuRef=React.useRef(null);
  const toggleMenu=()=>{
    if(open){setOpen(false);return;}
    const rect=rootRef.current?.getBoundingClientRect();
    if(rect){
      const gap=6,viewportPadding=8;
      const desiredHeight=Math.min(280,Math.max(44,React.Children.count(children)*48+10));
      const below=window.innerHeight-rect.bottom-gap-viewportPadding;
      const above=rect.top-gap-viewportPadding;
      const placeAbove=below<Math.min(desiredHeight,150)&&above>below;
      const available=Math.max(100,Math.min(desiredHeight,placeAbove?above:below));
      setMenuRect({left:rect.left,width:rect.width,top:placeAbove?Math.max(viewportPadding,rect.top-gap-available):Math.min(window.innerHeight-viewportPadding-available,rect.bottom+gap),maxHeight:available});
    }
    setOpen(true);
  };
  const options=React.Children.toArray(children).filter(x=>React.isValidElement(x)&&x.type==='option').map((x,i)=>({key:x.key??i,value:String(x.props.value??x.props.children??''),label:x.props.children,disabled:!!x.props.disabled}));
  const selected=options.find(x=>x.value===String(value??''));
  useEffect(()=>{
    if(!open)return;
    const close=e=>{if(rootRef.current&&!rootRef.current.contains(e.target)&&menuRef.current&&!menuRef.current.contains(e.target))setOpen(false);};
    const key=e=>{if(e.key==='Escape')setOpen(false);};
    const reposition=()=>{if(!rootRef.current)return;const rect=rootRef.current.getBoundingClientRect();setMenuRect({top:Math.min(rect.bottom+6,window.innerHeight-240),left:Math.max(8,Math.min(rect.left,window.innerWidth-rect.width-8)),width:rect.width,maxHeight:Math.max(120,window.innerHeight-rect.bottom-16)});};
    document.addEventListener('pointerdown',close);
    document.addEventListener('keydown',key);
    window.addEventListener('resize',reposition);
    window.addEventListener('scroll',reposition,true);
    return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key);window.removeEventListener('resize',reposition);window.removeEventListener('scroll',reposition,true);};
  },[open]);
  const choose=option=>{if(option.disabled)return;onChange?.({target:{value:option.value}});setOpen(false);};
  const menu=open&&menuRect?createPortal(<div ref={menuRef} role="listbox" aria-label={ariaLabel||'Pilihan'} style={{position:'fixed',zIndex:2147483647,top:menuRect.top,left:menuRect.left,width:menuRect.width,maxHeight:menuRect.maxHeight,overflowY:'auto',overscrollBehavior:'contain',background:'#fff',color:'#203b2b',border:'1px solid #b9cbbd',borderRadius:12,boxShadow:'0 12px 30px rgba(18,55,35,.18)',padding:5,boxSizing:'border-box'}}>
    {options.map(option=><button key={option.key} type="button" role="option" aria-selected={String(value??'')===option.value} disabled={option.disabled} onClick={()=>choose(option)}
      style={{display:'block',width:'100%',minHeight:44,textAlign:'left',padding:'10px 12px',border:0,borderRadius:8,background:String(value??'')===option.value?'#e8f2ea':'#fff',color:option.disabled?'#91a096':'#203b2b',fontFamily:'inherit',fontSize:'inherit',fontWeight:String(value??'')===option.value?700:500,cursor:option.disabled?'not-allowed':'pointer'}}>
      {option.label}
      {String(value??'')===option.value&&<span style={{float:'right',color:'#246b48'}}>✓</span>}
    </button>)}
  </div>,document.body):null;
  return <div ref={rootRef} style={{position:'relative',width:style?.width||'100%',minWidth:0}}>
    <button type="button" aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open} disabled={disabled} onClick={toggleMenu}
      style={{...style,width:style?.width||'100%',minHeight:48,display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,textAlign:'left',fontFamily:'inherit',fontWeight:600,color:'#203b2b',background:'#fff',border:'1.5px solid #aebfb2',borderRadius:10,padding:'11px 13px',cursor:disabled?'not-allowed':'pointer',opacity:disabled?.65:1,boxShadow:open?'0 0 0 3px rgba(40,123,80,.14)':'none'}}>
      <span style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{selected?.label??(options[0]?.label??'Pilih...')}</span>
      <span aria-hidden="true" style={{fontSize:12,color:'#35684b',flexShrink:0}}>{open?'▲':'▼'}</span>
    </button>
    {required&&<input aria-hidden="true" tabIndex={-1} value={value??''} required readOnly style={{position:'absolute',width:1,height:1,opacity:0,pointerEvents:'none',bottom:0,left:0}}/>}
    {menu}
  </div>;
}

export default function AcademicModule({ supabase, institutionId, institutionName, role = 'admin' }) {
  const [memberRole,setMemberRole]=useState(role);
  const [currentUserId,setCurrentUserId]=useState('');
  const isTeacher = role === 'teacher' || memberRole === 'teacher';
  const [tab, setTab] = useState('dashboard');
  const [sessionRestored,setSessionRestored]=useState(false);
  const [attendanceForm,setAttendanceForm]=useState({student_id:'',period_id:'',meetings_total:0,meetings_present:0,meetings_excused:0,meetings_sick:0,meetings_absent:0});
  const [students, setStudents] = useState([]);
  const [studentSearch,setStudentSearch]=useState('');
  const [openStudentMenu,setOpenStudentMenu]=useState(null);
  const [openClassMenu,setOpenClassMenu]=useState(null);
  const [studentStatusFilter,setStudentStatusFilter]=useState('all');
  const [studentLevelFilter,setStudentLevelFilter]=useState('all');
  const [studentClassFilter,setStudentClassFilter]=useState('all');
  const [showStudentFilters,setShowStudentFilters]=useState(false);
  const [studentImportPreview,setStudentImportPreview]=useState([]);
  const [studentImportName,setStudentImportName]=useState('');
  const [studentImportBusy,setStudentImportBusy]=useState(false);
  const [classes, setClasses] = useState([]);
  const [periods, setPeriods] = useState([]);
  const activePeriod = periods.find(p=>p.active===true) || null;
  const [rubrics, setRubrics] = useState([]);
  const [criteria, setCriteria] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [iqroExams,setIqroExams]=useState([]);
  const [praQuranExams,setPraQuranExams]=useState([]);
  const [qiroatulPraTahfizhExams,setQiroatulPraTahfizhExams]=useState([]);
  const [qiroatulPraTahfizhScores,setQiroatulPraTahfizhScores]=useState({fluency:'',tajwid_mad:'',makharij:'',itmamul:'',gharib:''});
  const [praQuranExamScores,setPraQuranExamScores]=useState({fluency:'',tajwid:'',hamzah:'',});
  const [iqroExamStudentId,setIqroExamStudentId]=useState('');
  const [levelExamType,setLevelExamType]=useState('iqro_to_pra_quran');
  const [iqroExamDate,setIqroExamDate]=useState(new Date().toISOString().slice(0,10));
  const [iqroExamScores,setIqroExamScores]=useState({fluency:'',accuracy:'',length:'',tajwid:''});
  const [iqroExamNote,setIqroExamNote]=useState('');
  const [iqroReportStudentId,setIqroReportStudentId]=useState('');
  const [iqroReportPeriodId,setIqroReportPeriodId]=useState('');
  const [assignments, setAssignments] = useState([]);
  const [attendanceSummaries,setAttendanceSummaries]=useState([]);
  const [meetings,setMeetings]=useState([]);
  const [teachers,setTeachers]=useState([]);
  const [reportSettings,setReportSettings]=useState({leader_name:'',leader_signature_path:''});
  const [reportTeacherSignatures,setReportTeacherSignatures]=useState([]);
  const [reportSignatureTeacherId,setReportSignatureTeacherId]=useState('');
  const [reportSettingsLoading,setReportSettingsLoading]=useState(false);
  const [reportSignatureBusy,setReportSignatureBusy]=useState(false);
  const [substitutionRequests,setSubstitutionRequests]=useState([]);
  const [absenceRequests,setAbsenceRequests]=useState([]);
  const [temporaryAssignments,setTemporaryAssignments]=useState([]);
  const [leaveSubstituteByRequest,setLeaveSubstituteByRequest]=useState({});
  const [leaveSubstituteConfirmed,setLeaveSubstituteConfirmed]=useState({});
  const [absenceStartDate,setAbsenceStartDate]=useState(new Date().toISOString().slice(0,10));
  const [absenceEndDate,setAbsenceEndDate]=useState(new Date().toISOString().slice(0,10));
  const [absenceClassIds,setAbsenceClassIds]=useState([]);
  const [absenceReason,setAbsenceReason]=useState('');
  const [absenceRequestType,setAbsenceRequestType]=useState('single_meeting');
  const [singleDayAction,setSingleDayAction]=useState('reschedule');
  const [proposedReplacementDate,setProposedReplacementDate]=useState('');
  const [proposedSubstituteByClass,setProposedSubstituteByClass]=useState({});
  const [editingAbsenceRequest,setEditingAbsenceRequest]=useState(null);
  const [recapMonth,setRecapMonth]=useState(new Date().toISOString().slice(0,7));
  const [recapRows,setRecapRows]=useState([]);
  const [recapTeacherId,setRecapTeacherId]=useState('all');
  const [recapClassId,setRecapClassId]=useState('all');
  const [recapLoading,setRecapLoading]=useState(false);
  const [substituteTeacherId,setSubstituteTeacherId]=useState('');
  const [substitutionReason,setSubstitutionReason]=useState('');
  const [adminSubstituteId,setAdminSubstituteId]=useState('');
  const [adminSubstitutionReason,setAdminSubstitutionReason]=useState('');
  const [dailyTeachingMode,setDailyTeachingMode]=useState('offline');
  const [dailyMeetingUrl,setDailyMeetingUrl]=useState('');
  const [openTeacherMenu,setOpenTeacherMenu]=useState(null);
  const [teacherStatusDialog,setTeacherStatusDialog]=useState(null);
  const [teacherStatusDate,setTeacherStatusDate]=useState(new Date().toISOString().slice(0,10));
  const [teacherStatusReason,setTeacherStatusReason]=useState('');
  const emptyTeacherForm={full_name:'',birth_place:'',birth_date:'',gender:'',phone:'',email:'',address:'',status:'active',user_id:''};
  const [teacherForm,setTeacherForm]=useState(emptyTeacherForm);
  const [editingTeacher,setEditingTeacher]=useState(null);
  const [teacherAccounts,setTeacherAccounts]=useState([]);
  const [reportSettings,setReportSettings]=useState({leader_name:'',leader_signature_path:null});
  const [teacherReportSignatures,setTeacherReportSignatures]=useState([]);
  const [reportSignatureBusy,setReportSignatureBusy]=useState(false);
  const [reportSignatureNotice,setReportSignatureNotice]=useState('');
  const [examinerAssignments,setExaminerAssignments]=useState([]);
  const [examinerTeacherId,setExaminerTeacherId]=useState('');
  const [examinerScope,setExaminerScope]=useState('iqro_to_pra_quran');
  const examinerScopes=[{value:'iqro_to_pra_quran',label:'Iqro’ Jilid 6 → Pra Quran'},{value:'pra_quran_to_qiroatul_quran',label:'Pra Quran → Qiroatul Quran'},{value:'qiroatul_quran_to_pra_tahfizh',label:'Qiroatul Quran → Pra Tahfizh'},{value:'pra_tahfizh_to_tahfizh',label:'Pra Tahfizh → Tahfizh'}];
  const [teacherAccountDialog,setTeacherAccountDialog]=useState(null);
  const [teacherAccountForm,setTeacherAccountForm]=useState({username:'',password:''});
  const [adminActivationPassword,setAdminActivationPassword]=useState('');
  const [editingClass,setEditingClass]=useState(null);

  const [dailyClassId,setDailyClassId]=useState('');
  const [dailyPeriodId,setDailyPeriodId]=useState('');
  const [dailyDate,setDailyDate]=useState(localDateString());
  const [dailyMeeting,setDailyMeeting]=useState(null);
  const [dailyAttendance,setDailyAttendance]=useState({});
  const [dailyReadings,setDailyReadings]=useState({});
  const [dailySharedPosition,setDailySharedPosition]=useState({juz:'',surah:'',page:''});
  const [dailyTaught,setDailyTaught]=useState([]);
  const [dailyMaterialDetails,setDailyMaterialDetails]=useState({});
  const [dailyDone,setDailyDone]=useState([]);
  const [dailyHistory,setDailyHistory]=useState([]);
  const [dailyLoading,setDailyLoading]=useState(false);
  const [historyClassId,setHistoryClassId]=useState('');
  const [historyDate,setHistoryDate]=useState(new Date().toISOString().slice(0,10));
  const [historyRange,setHistoryRange]=useState('week');
  const [historyRows,setHistoryRows]=useState([]);
  const [historyMeeting,setHistoryMeeting]=useState(null);
  const [historyAttendance,setHistoryAttendance]=useState([]);
  const [historyReadings,setHistoryReadings]=useState([]);
  const [historyMaterials,setHistoryMaterials]=useState([]);
  const [historyStudentFilter,setHistoryStudentFilter]=useState('');
  const [historyLoading,setHistoryLoading]=useState(false);

  const [curriculumItems,setCurriculumItems]=useState([]);
  const [selectedCurriculumItems,setSelectedCurriculumItems]=useState([]);
  const [subjectScores,setSubjectScores]=useState({});
  const [subjectItems,setSubjectItems]=useState({});
  const [subjectProgress,setSubjectProgress]=useState({});
  const [subjectNotes,setSubjectNotes]=useState({});
  const [examClassId,setExamClassId]=useState('');
  const [examPeriodId,setExamPeriodId]=useState('');
  const [examDay,setExamDay]=useState('1');
  const [examDates,setExamDates]=useState({'1':'','2':'','3':''});
  const [examScheduleClassIds,setExamScheduleClassIds]=useState([]);
  const [examScheduleLoaded,setExamScheduleLoaded]=useState(false);
  const [examSubjects,setExamSubjects]=useState([]);
  const [examSubjectPlans,setExamSubjectPlans]=useState({'1':[],'2':[],'3':[]});
  const [examScheduleRows,setExamScheduleRows]=useState([]);
  const [examSavedRows,setExamSavedRows]=useState([]);
  const [examScores,setExamScores]=useState({});
  const [examStatuses,setExamStatuses]=useState({});
  const [examMakeups,setExamMakeups]=useState({});
  const [examNotes,setExamNotes]=useState({});
  const [examLoaded,setExamLoaded]=useState(false);

  const [curriculumForm,setCurriculumForm]=useState({period_id:'',level:'Iqro',subject:'Doa & Adab',item_title:'',description:'',material_type:'regular',cycle_code:'A',record_mode:'class_progress'});
  const [bankCycle,setBankCycle]=useState('A');
  const [bankLevel,setBankLevel]=useState('Iqro');
  const [bankSubject,setBankSubject]=useState('Hafalan Surah Pendek');
  const [bankPeriodId,setBankPeriodId]=useState('');
  const bankLevelAliases = bankLevel==='Pra-Qur’an' ? ['Pra-Qur’an','Pra Qur’an','Pra Quran','Pra-Quran','Qiroatul Qur’an','Qiroatul Quran','Qiraatul Qur’an'] : bankLevel==='Iqro' ? ['Iqro','Iqra'] : ['Iqro','Iqra','Pra-Qur’an','Pra Qur’an','Pra Quran','Pra-Quran','Qiroatul Qur’an','Qiroatul Quran','Qiraatul Qur’an'];
  const bankVisibleItems = curriculumItems.filter(x=>x.period_id===bankPeriodId&&x.material_type==='regular'&&x.active!==false&&x.material_role!=='lesson_fragment'&&(bankLevel==='Pra Tahfizh'||x.cycle_code===bankCycle)&&bankLevelAliases.includes(x.level)).sort((a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0));
  const bankFragmentsFor = parentId => curriculumItems.filter(x=>x.parent_item_id===parentId&&x.material_role==='lesson_fragment'&&x.active!==false).sort((a,b)=>Number(a.meeting_number||9999)-Number(b.meeting_number||9999));
  const [bankItemTitle,setBankItemTitle]=useState('');
  const [editingBankItem,setEditingBankItem]=useState(null);
  const [bankEditForm,setBankEditForm]=useState({item_title:'',subject:'',sort_order:1});
  const [fragmentParentId,setFragmentParentId]=useState('');
  const [fragmentTitle,setFragmentTitle]=useState('');
  const [fragmentMeeting,setFragmentMeeting]=useState('');
  const [teacherUserId, setTeacherUserId] = useState('');
  const [assignmentClassId, setAssignmentClassId] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 4000); return () => clearTimeout(timer); }, [notice]);
  const [error, setError] = useState('');
  const LEVELS = ['Iqro','Pra Qur’an','Qiroatul Qur’an','Pra Tahfizh','Tahfizh'];
  const [studentForm, setStudentForm] = useState({ full_name: '', gender: '', level: 'Iqro', birth_place: '', birth_date: '', class_id: '', father_name: '', father_whatsapp: '', mother_name: '', mother_whatsapp: '', entry_year: String(new Date().getFullYear()), joined_date: new Date().toISOString().slice(0,10), address: '' });
  const [editingStudent,setEditingStudent]=useState(null);
  const [profileStudent,setProfileStudent]=useState(null);
  const [profileData,setProfileData]=useState({evaluations:[],attendance:[],readings:[]});
  const [profileLoading,setProfileLoading]=useState(false);
  const [profileClassHistory,setProfileClassHistory]=useState([]);
  const [profileStatusHistory,setProfileStatusHistory]=useState([]);
  const [showMoveForm,setShowMoveForm]=useState(false);
  const [statusDialog,setStatusDialog]=useState(null);
  const [deleteDialog,setDeleteDialog]=useState(null);
  const [deleteConfirmation,setDeleteConfirmation]=useState('');
  const [statusReason,setStatusReason]=useState('');
  const [statusDate,setStatusDate]=useState(new Date().toISOString().slice(0,10));
  const [showClassOptions,setShowClassOptions]=useState(false);
  const [moveForm,setMoveForm]=useState({to_class_id:'',effective_date:new Date().toISOString().slice(0,10),reason:'',movement_type:'class_transfer',exam_date:'',examiner_note:''});
  const [promotionTargets,setPromotionTargets]=useState({});
  const [examEntryMode,setExamEntryMode]=useState('first');
  const [levelExamNominations,setLevelExamNominations]=useState([]);
  const [nominationScope,setNominationScope]=useState('iqro_to_pra_quran');
  const [nominationClassId,setNominationClassId]=useState('');
  const [nominationStudentIds,setNominationStudentIds]=useState([]);
  const [nominationNote,setNominationNote]=useState('');
  async function openStudentProfile(student){
    setProfileStudent(student);setProfileLoading(true);setProfileData({evaluations:[],attendance:[],readings:[]});setError('');
    const [ev,att,reads,moves,statuses]=await Promise.all([
      supabase.from('academic_evaluations').select('id,period_id,rubric_id,assessment_date,iqra_jilid_start,iqra_jilid_end,iqra_page_start,iqra_page_end,memorization_target,memorization_progress,teacher_note,academic_periods(name),academic_rubrics(title)').eq('institution_id',institutionId).eq('student_id',student.id).order('assessment_date',{ascending:false}).limit(30),
      supabase.from('academic_attendance_summaries').select('period_id,meetings_total,meetings_present,meetings_excused,meetings_sick,meetings_absent,academic_periods(name)').eq('institution_id',institutionId).eq('student_id',student.id),
      supabase.from('academic_reading_evaluations').select('id,subject,previous_position,current_position,score,correction_note,teacher_note,created_at,academic_meetings(meeting_date)').eq('institution_id',institutionId).eq('student_id',student.id) .order('created_at',{ascending:false}).limit(20),
      supabase.from('academic_student_class_history').select('*').eq('institution_id',institutionId).eq('student_id',student.id).order('effective_date',{ascending:false}).order('created_at',{ascending:false}),
      supabase.from('academic_student_status_history').select('*').eq('institution_id',institutionId).eq('student_id',student.id).order('effective_date',{ascending:false}).order('created_at',{ascending:false})
    ]);
    const failure=ev.error||att.error||reads.error||moves.error||statuses.error;
    if(failure)setError('Sebagian riwayat profil tidak dapat dimuat: '+failure.message);
    setProfileData({evaluations:ev.data||[],attendance:att.data||[],readings:reads.data||[]});setProfileClassHistory(moves.data||[]);setProfileStatusHistory(statuses.data||[]);setMoveForm({to_class_id:'',effective_date:new Date().toISOString().slice(0,10),reason:''});setShowMoveForm(false);setProfileLoading(false);
  }

  const [classForm, setClassForm] = useState({ name: '', level: 'Iqro', gender: '', teacher_name: '', class_type: 'weekday' });
  const [classScheduleForm,setClassScheduleForm]=useState({});
  const classScheduleDays=[{day:1,label:'Senin',group:'weekday'},{day:2,label:'Selasa',group:'weekday'},{day:3,label:'Rabu',group:'weekday'},{day:4,label:'Kamis',group:'weekday'},{day:5,label:'Jumat',group:'weekend'},{day:6,label:'Sabtu',group:'weekend'},{day:0,label:'Ahad',group:'weekend'}];
  const [periodForm, setPeriodForm] = useState({ name: '', start_date: '', end_date: '', cycle_iqro:'A', cycle_quran:'A' });
  const [editingPeriod,setEditingPeriod]=useState(null);
  const [evalForm, setEvalForm] = useState({ student_id: '', period_id: '', rubric_id: '', iqra_jilid_start:'', iqra_jilid_end:'', iqra_start_date:'', iqra_end_date:'', iqra_page_start:'', iqra_page_end:'', memorization_target:'', memorization_progress:'', assessment_date: new Date().toISOString().slice(0,10) });
  const [scores, setScores] = useState({});
  const [notes, setNotes] = useState({});
  const [editingEvaluation, setEditingEvaluation] = useState(null);

  const visibleStudents=students.filter(s=>{
    const q=studentSearch.trim().toLocaleLowerCase('id');
    const searchable=[s.full_name,s.student_number,s.student_code,s.father_name,s.father_whatsapp,s.mother_name,s.mother_whatsapp].join(' ').toLocaleLowerCase('id');
    const level=s.level||classes.find(c=>c.id===s.class_id)?.level||'';
    return (!q||searchable.includes(q))&&(studentStatusFilter==='all'||(studentStatusFilter==='active'?s.active!==false:s.active===false))&&(studentLevelFilter==='all'||level===studentLevelFilter)&&(studentClassFilter==='all'||s.class_id===studentClassFilter);
  });
  const selectedStudent=students.find(x=>x.id===evalForm.student_id);
  const iqroExamStudent=students.find(x=>x.id===iqroExamStudentId);
  const iqroExamClass=classes.find(x=>x.id===iqroExamStudent?.class_id);
  const iqroExamLevel=String(iqroExamStudent?.level||iqroExamClass?.level||'').toLowerCase();
  const levelExamOptions=[{value:'iqro_to_pra_quran',label:'Iqro’ Jilid 6 → Pra Quran',source:['iqro','iqra']},{value:'pra_quran_to_qiroatul_quran',label:'Pra Quran → Qiroatul Quran',source:['praquran','praalquran']},{value:'qiroatul_quran_to_pra_tahfizh',label:'Qiroatul Quran → Pra Tahfizh',source:['qiroatulquran','qiraatulquran']}];
  const levelExamSelected=levelExamOptions.find(x=>x.value===levelExamType)||levelExamOptions[0];
  const levelExamHistory=levelExamType==='pra_quran_to_qiroatul_quran'?praQuranExams:levelExamType==='qiroatul_quran_to_pra_tahfizh'?qiroatulPraTahfizhExams:iqroExams;
  const pendingNominations=levelExamNominations.filter(n=>n.exam_scope===levelExamType&&n.status==='pending');
  const nominatedStudentIds=new Set(levelExamNominations.filter(n=>n.exam_scope===levelExamType&&n.status!=='cancelled').map(n=>n.student_id));
  const latestLevelExamByStudent=new Map();levelExamHistory.forEach(exam=>{const prior=latestLevelExamByStudent.get(exam.student_id);if(!prior||String(exam.exam_date||'')>String(prior.exam_date||''))latestLevelExamByStudent.set(exam.student_id,exam);});
  const levelExamEligibleStudents=students.filter(x=>{const cl=classes.find(y=>y.id===x.class_id);const lv=String(x.level||cl?.level||'').toLowerCase().replace(/[^a-z]/g,'');const latest=latestLevelExamByStudent.get(x.id);const eligible=levelExamSelected.source.some(prefix=>lv.includes(prefix));return eligible&&nominatedStudentIds.has(x.id)&&(examEntryMode==='first'?!latest:!!latest&&!latest.passed);});
  const iqroExamEligibleStudents=levelExamEligibleStudents;
  const selectedClass=classes.find(x=>x.id===selectedStudent?.class_id);
  const examClass=classes.find(x=>x.id===examClassId);
  const examClassStudents=students.filter(x=>x.class_id===examClassId).sort((a,b)=>a.full_name.localeCompare(b.full_name,'id'));
  const examLevel=String(examClass?.level||'');
  const examLevelKey=examLevel.toLowerCase().replace(/[^a-z]/g,'');
  const examIsIqro=examLevelKey.includes('iqro')||examLevelKey.includes('iqra');
  const examSharedQuran=examLevelKey.includes('praquran')||examLevelKey.includes('praalquran')||examLevelKey.includes('qiroatulquran')||examLevelKey.includes('qiraatulquran');
  const examLevelAliases=examIsIqro?['Iqro','Iqra']:examSharedQuran?['Pra-Qur’an','Pra Qur’an','Pra Quran','Pra-Quran','Qiroatul Qur’an','Qiroatul Quran','Qiraatul Qur’an']:[];
  const examPeriod=periods.find(p=>p.id===examPeriodId);
  const examCycle=examIsIqro?(examPeriod?.cycle_iqro||'A'):(examPeriod?.cycle_quran||'A');
  const examSubjectNames=['Hafalan Surah Pendek','Doa Harian','Tauhid','Kisah Islami','Fiqih'];
  const examMaterialItems=curriculumItems.filter(x=>x.period_id===examPeriodId&&x.active!==false&&x.material_role!=='lesson_fragment'&&x.material_type==='regular'&&examLevelAliases.includes(x.level)&&x.cycle_code===examCycle&&['Hafalan Surah Pendek','Doa & Adab','Doa Harian','Tauhid','Kisah Islami','Fiqih'].includes(x.subject)).sort((a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0)||String(a.item_title).localeCompare(String(b.item_title),'id'));
  const examDayItems=examMaterialItems.filter(x=>examSubjects.includes(x.subject==='Doa & Adab'?'Doa Harian':x.subject));
  const examAvailableSubjects=examSubjectNames.filter(name=>examMaterialItems.some(x=>(x.subject==='Doa & Adab'?'Doa Harian':x.subject)===name));
  const examMissingSubjects=examSubjectNames.filter(name=>!examAvailableSubjects.includes(name));

  const levelKey=String(selectedClass?.level||'').toLowerCase().replace(/[^a-z]/g,'');
  const subjectMap={
    iqra:['Fiqih','Doa & Adab','Hafalan Surah Pendek','Kisah Islami'],
    praalquran:["Bacaan Al-Qur'an",'Fasohhatullisan','Hafalan Surah Pendek','Tauhid','Fiqih','Doa & Adab'],
    qiraatulquran:["Bacaan Al-Qur'an",'Fasohhatullisan','Teori Ilmu Tajwid','Hafalan Surah Pendek','Tauhid','Fiqih','Doa & Adab']
  };
  const requiredSubjects=(levelKey.includes('iqra')||levelKey.includes('iqro'))?subjectMap.iqra:(levelKey.includes('praalquran')||levelKey.includes('praquran'))?subjectMap.praalquran:(levelKey.includes('qiraatulquran')||levelKey.includes('qiroatulquran'))?subjectMap.qiraatulquran:[];
  const allowedRubrics=rubrics.filter(r=>requiredSubjects.includes(r.title));
  const levelName=selectedClass?.level||'';
  const selectedRubric = rubrics.find(x => x.id === evalForm.rubric_id);
  const curriculumForForm=curriculumItems.filter(x=>x.period_id===evalForm.period_id && x.level===levelName && x.subject===selectedRubric?.title);
  const activeCriteria = useMemo(() => criteria.filter(x => x.rubric_id === evalForm.rubric_id).sort((a,b) => a.sort_order-b.sort_order), [criteria, evalForm.rubric_id]);
  const academicScore = activeCriteria.length ? activeCriteria.reduce((sum,c) => sum + Number(scores[c.id] ?? 0) * Number(c.weight) / 100, 0) : 0;
  const attendance = pct(evalForm.meetings_present, evalForm.meetings_total);

  function iqraJourney(item){const rows=evaluations.filter(x=>x.student_id===item.student_id&&x.period_id===item.period_id&&rubrics.find(r=>r.id===x.rubric_id)?.title==='Bacaan Iqra').sort((a,b)=>String(a.assessment_date).localeCompare(String(b.assessment_date)));const first=rows[0]||null,last=rows[rows.length-1]||null;const start=item.iqra_jilid_start||first?.iqra_jilid||null;const end=item.iqra_jilid_end||item.iqra_jilid||last?.iqra_jilid||null;const startPage=item.iqra_page_start||first?.iqra_page_start||null;const endPage=item.iqra_page_end||last?.iqra_page_end||null;const startDate=item.iqra_start_date||first?.assessment_date||null;const endDate=item.iqra_end_date||item.assessment_date||last?.assessment_date||null;const position=(j,p)=>Number(j||0)*10000+Number(p||0);const status=!start||!end?'Belum ada data':position(end,endPage)>position(start,startPage)?'Meningkat':position(end,endPage)===position(start,startPage)?'Tetap':'Perlu ditinjau';const score=item.academic_scores||[];const total=score.reduce((sum,x)=>sum+Number(x.score||0)*Number(x.academic_rubric_criteria?.weight||0)/100,0);return {first:{assessment_date:startDate,iqra_jilid:start,iqra_page_start:startPage,iqra_page_end:startPage},last:{assessment_date:endDate,iqra_jilid:end,iqra_page_start:endPage,iqra_page_end:endPage},status,grade:score.length?gradeFor(total):'-',score:score.length?total:null};}

  async function loadReportSettings(){
    if(!institutionId)return;
    setReportSettingsLoading(true);
    try{
      const [settingsResult,signaturesResult]=await Promise.all([
        supabase.from('academic_report_settings').select('institution_id,leader_name,leader_signature_path').eq('institution_id',institutionId).maybeSingle(),
        supabase.from('academic_teacher_report_signatures').select('teacher_id,user_id,signature_path').eq('institution_id',institutionId)
      ]);
      if(settingsResult.error)throw settingsResult.error;
      if(signaturesResult.error)throw signaturesResult.error;
      setReportSettings(settingsResult.data||{leader_name:'',leader_signature_path:''});
      setReportTeacherSignatures(signaturesResult.data||[]);
    }catch(e){setError('Pengaturan tanda tangan rapor belum dapat dimuat. Pastikan migrasi database sudah diterapkan. '+(e.message||''));}
    finally{setReportSettingsLoading(false);}
  }

  async function saveReportLeaderName(){
    setReportSignatureBusy(true);setError('');setNotice('');
    try{
      const payload={institution_id:institutionId,leader_name:String(reportSettings.leader_name||'').trim(),updated_at:new Date().toISOString(),updated_by:currentUserId||null};
      const {error:e}=await supabase.from('academic_report_settings').upsert(payload,{onConflict:'institution_id'});
      if(e)throw e;setNotice('Nama Pimpinan Markaz berhasil disimpan.');await loadReportSettings();
    }catch(e){setError('Nama Pimpinan Markaz gagal disimpan: '+e.message);}
    finally{setReportSignatureBusy(false);}
  }

  async function uploadReportSignature(file,kind,teacherId=''){
    if(!file)return;
    if(file.type!=='image/png'){setError('Gunakan berkas PNG agar tanda tangan tetap jelas.');return;}
    if(file.size>1024*1024){setError('Ukuran tanda tangan maksimal 1 MB.');return;}
    setReportSignatureBusy(true);setError('');setNotice('');
    try{
      const path=kind==='leader'?`${institutionId}/leader.png`:`${institutionId}/teachers/${teacherId}.png`;
      const {error:uploadError}=await supabase.storage.from('academic-report-signatures').upload(path,file,{upsert:true,contentType:'image/png'});
      if(uploadError)throw uploadError;
      if(kind==='leader'){
        const {error:e}=await supabase.from('academic_report_settings').upsert({institution_id:institutionId,leader_name:String(reportSettings.leader_name||'').trim(),leader_signature_path:path,updated_at:new Date().toISOString(),updated_by:currentUserId||null},{onConflict:'institution_id'});if(e)throw e;
      }else{
        const teacher=teachers.find(t=>t.id===teacherId);const userId=teacher?.user_id||teacherAccounts.find(a=>a.teacher_id===teacherId)?.user_id;
        if(!userId)throw new Error('Akun login guru belum terhubung. Hubungkan akun guru terlebih dahulu.');
        const {error:e}=await supabase.from('academic_teacher_report_signatures').upsert({institution_id:institutionId,teacher_id:teacherId,user_id:userId,signature_path:path,updated_at:new Date().toISOString(),updated_by:currentUserId||null},{onConflict:'institution_id,teacher_id'});if(e)throw e;
      }
      setNotice('Tanda tangan berhasil disimpan.');await loadReportSettings();
    }catch(e){setError('Unggah tanda tangan gagal: '+e.message);}
    finally{setReportSignatureBusy(false);}
  }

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
      supabase.from('academic_curriculum_items').select('*').eq('institution_id',institutionId).eq('active',true).order('sort_order').order('item_title'),
      supabase.from('academic_teachers').select('*').eq('institution_id',institutionId).order('full_name'),
      supabase.from('academic_attendance_summaries').select('student_id,meetings_total,meetings_present,meetings_excused,meetings_sick,meetings_absent,period_id').eq('institution_id',institutionId),
      supabase.from('academic_meetings').select('id,class_id,meeting_date,status,teaching_mode,online_meeting_url,teacher_user_id,substitute_teacher_user_id,substitution_request_id,session_outcome,last_taught_by_user_id,absence_request_id').eq('institution_id',institutionId).order('meeting_date',{ascending:false}).limit(500),
      supabase.from('academic_teacher_substitution_requests').select('*').eq('institution_id',institutionId).order('created_at',{ascending:false}).limit(100),
      supabase.from('academic_teacher_absence_requests').select('*').eq('institution_id',institutionId).order('created_at',{ascending:false}).limit(100),
      supabase.from('academic_teacher_temporary_assignments').select('*').eq('institution_id',institutionId).order('start_date',{ascending:false}).limit(500),
      supabase.from('academic_teacher_accounts').select('id,teacher_id,username,user_id').eq('institution_id',institutionId),
      supabase.from('academic_examiner_assignments').select('*').eq('institution_id',institutionId).order('created_at',{ascending:false}),
      supabase.from('academic_iqro_level_exams').select('*').eq('institution_id',institutionId).order('exam_date',{ascending:false}),
      supabase.from('academic_pra_quran_level_exams').select('*').eq('institution_id',institutionId).order('exam_date',{ascending:false}),
      supabase.from('academic_qiroatul_pra_tahfizh_level_exams').select('*').eq('institution_id',institutionId).order('exam_date',{ascending:false})
    ]);
    const failed = tasks.find(x => x.error);
    if (failed) { setError(failed.error.message); return; }
    setStudents([...(tasks[0].data || [])].sort((a,b)=>String(a.full_name||'').localeCompare(String(b.full_name||''),'id',{sensitivity:'base',numeric:true})));
    setClasses((tasks[1].data || []).filter(Boolean));
    setPeriods(tasks[2].data || []);
    if(!examClassId&&(tasks[1].data||[]).length)setExamClassId(tasks[1].data[0].id);
    setRubrics(tasks[3].data || []);
    setCriteria(tasks[4].data || []);
    setEvaluations(tasks[5].data || []);
    setIqroExams(tasks[16]?.data || []);
    setPraQuranExams(tasks[17]?.data || []);
    setQiroatulPraTahfizhExams(tasks[18]?.data || []);
    setAssignments((tasks[6].data || []).filter(Boolean));
    setCurriculumItems(tasks[7].data || []);
    setTeachers(tasks[8].data || []);
    if(!reportSignatureTeacherId&&(tasks[8].data||[]).length)setReportSignatureTeacherId(tasks[8].data[0].id);
    setAttendanceSummaries(tasks[9].data || []);
    setMeetings((tasks[10].data || []).filter(Boolean));
    setSubstitutionRequests(tasks[11].data || []);
    setAbsenceRequests((tasks[12].data || []).filter(Boolean));
    setTemporaryAssignments((tasks[13].data || []).filter(Boolean));
    setTeacherAccounts(tasks[14].data || []);
    setExaminerAssignments(tasks[15]?.data || []);
    const {data:nominations,error:nominationError}=await supabase.from('academic_level_exam_nominations').select('*').eq('institution_id',institutionId).order('nominated_at',{ascending:false});
    if(nominationError){setError('Daftar pengajuan ujian gagal dimuat: '+nominationError.message);return;}else setLevelExamNominations(nominations||[]);
  }

  useEffect(() => { if(examClassId&&activePeriod?.id){loadSemesterExamSchedule();loadSemesterExamRows();} }, [examClassId,activePeriod?.id,institutionId]);
  useEffect(()=>{
    if(!institutionId||!currentUserId)return;
    let active=true;
    (async()=>{
      const [settingsRes,signaturesRes]=await Promise.all([
        supabase.from('academic_report_settings').select('institution_id,leader_name,leader_signature_path').eq('institution_id',institutionId).maybeSingle(),
        supabase.from('academic_teacher_report_signatures').select('teacher_id,user_id,signature_path').eq('institution_id',institutionId)
      ]);
      if(!active)return;
      if(!settingsRes.error&&settingsRes.data)setReportSettings({leader_name:settingsRes.data.leader_name||'',leader_signature_path:settingsRes.data.leader_signature_path||null});
      if(!signaturesRes.error)setTeacherReportSignatures(signaturesRes.data||[]);
    })();
    return ()=>{active=false;};
  },[institutionId,currentUserId,supabase]);
  async function saveReportLeaderSettings(){
    if(isTeacher)return;
    setReportSignatureBusy(true);setReportSignatureNotice('');
    try{
      const {error:e}=await supabase.from('academic_report_settings').upsert({institution_id:institutionId,leader_name:reportSettings.leader_name.trim(),leader_signature_path:reportSettings.leader_signature_path||null,updated_at:new Date().toISOString(),updated_by:currentUserId||null},{onConflict:'institution_id'});
      if(e)throw e;
      setReportSignatureNotice('Identitas Pimpinan Markaz berhasil disimpan.');
    }catch(e){setReportSignatureNotice('Gagal menyimpan. Pastikan migration rapor sudah diterapkan. '+(e?.message||''));}
    finally{setReportSignatureBusy(false);}
  }
  async function uploadReportSignature(file,kind,teacherId=null){
    if(!file||file.type!=='image/png'){setReportSignatureNotice('Gunakan file PNG.');return;}
    if(file.size>1048576){setReportSignatureNotice('Ukuran file maksimal 1 MB.');return;}
    setReportSignatureBusy(true);setReportSignatureNotice('');
    try{
      const path=institutionId+'/'+(kind==='leader'?'leader.png':'teachers/'+teacherId+'.png');
      const {error:uploadError}=await supabase.storage.from('academic-report-signatures').upload(path,file,{upsert:true,contentType:'image/png'});
      if(uploadError)throw uploadError;
      if(kind==='leader'){
        const {error:e}=await supabase.from('academic_report_settings').upsert({institution_id:institutionId,leader_name:reportSettings.leader_name.trim(),leader_signature_path:path,updated_at:new Date().toISOString(),updated_by:currentUserId||null},{onConflict:'institution_id'});
        if(e)throw e;
        setReportSettings(old=>({...old,leader_signature_path:path}));
      }else{
        const teacher=teachers.find(t=>t.id===teacherId);
        const userId=teacher?.user_id||teacherAccounts.find(a=>a.teacher_id===teacherId)?.user_id;
        if(!userId)throw new Error('Akun login guru belum terhubung.');
        const {error:e}=await supabase.from('academic_teacher_report_signatures').upsert({institution_id:institutionId,teacher_id:teacherId,user_id:userId,signature_path:path,updated_at:new Date().toISOString(),updated_by:currentUserId||null},{onConflict:'institution_id,teacher_id'});
        if(e)throw e;
        setTeacherReportSignatures(old=>[...old.filter(x=>x.teacher_id!==teacherId),{teacher_id:teacherId,user_id:userId,signature_path:path}]);
      }
      setReportSignatureNotice('Tanda tangan berhasil disimpan.');
    }catch(e){setReportSignatureNotice('Upload gagal. Pastikan migration dan bucket sudah aktif. '+(e?.message||''));}
    finally{setReportSignatureBusy(false);}
  }

  useEffect(()=>{if(tab==='reportSettings'&&!isTeacher)loadReportSettings();},[tab,institutionId,isTeacher]);
  const initialPeriodKeyRef=useRef(null);
useEffect(()=>{
  if(!sessionRestored||!activePeriod?.id)return;
  const periodKey=`${institutionId}:${activePeriod.id}`;
  const isInitialPeriod=initialPeriodKeyRef.current===null;
  const periodChanged=!isInitialPeriod&&initialPeriodKeyRef.current!==periodKey;
  initialPeriodKeyRef.current=periodKey;
  if(isInitialPeriod){
    setDailyPeriodId(old=>old||activePeriod.id);
    setExamPeriodId(old=>old||activePeriod.id);
    setAttendanceForm(old=>({...old,period_id:old.period_id||activePeriod.id}));
    setEvalForm(old=>({...old,period_id:old.period_id||activePeriod.id}));
    setIqroReportPeriodId(old=>old||activePeriod.id);
  }else if(periodChanged){
    setDailyPeriodId(activePeriod.id);
    setExamPeriodId(activePeriod.id);
    setAttendanceForm(old=>({...old,period_id:activePeriod.id}));
    setEvalForm(old=>({...old,period_id:activePeriod.id}));
    setIqroReportPeriodId(activePeriod.id);
    setDailyMeeting(null);
    setExamLoaded(false);
    setExamScheduleLoaded(false);
    setExamScores({});
    setExamStatuses({});
    setExamDates({'1':'','2':'','3':''});
  }
},[sessionRestored,activePeriod?.id,institutionId]);
  useEffect(() => { loadAll(); (async()=>{const {data:userData}=await supabase.auth.getUser();if(userData.user){setCurrentUserId(userData.user.id);const {data:member}=await supabase.from('academic_members').select('role').eq('institution_id',institutionId).eq('user_id',userData.user.id).maybeSingle();if(member?.role)setMemberRole(member.role);}})(); }, [institutionId]);
  useEffect(()=>{if(sessionRestored&&tab==='daily'&&(!dailyMeeting||dailyMeeting.status==='completed')){setDailyDate(localDateString());setDailyMeeting(null);}},[sessionRestored,tab]);
  useEffect(()=>{
    if(!currentUserId||!institutionId)return;
    const key='mqku-academic-session-v1:'+institutionId+':'+currentUserId;
    try{
      const raw=window.localStorage.getItem(key);
      if(raw){
        const saved=JSON.parse(raw);
        if(saved&&typeof saved==='object'){
          if(typeof saved.tab==='string')setTab(saved.tab);
          if(saved.studentForm&&typeof saved.studentForm==='object')setStudentForm(old=>({...old,...saved.studentForm}));
          if(saved.dailyClassId)setDailyClassId(saved.dailyClassId);
          if(saved.dailyPeriodId)setDailyPeriodId(saved.dailyPeriodId);
          if(saved.dailyDate)setDailyDate(saved.dailyDate);
          if(saved.dailyMeeting&&typeof saved.dailyMeeting==='object')setDailyMeeting(saved.dailyMeeting);
          if(saved.dailyAttendance)setDailyAttendance(saved.dailyAttendance);
          if(saved.dailyReadings)setDailyReadings(saved.dailyReadings);
          if(saved.dailySharedPosition)setDailySharedPosition(saved.dailySharedPosition);
          if(Array.isArray(saved.dailyTaught))setDailyTaught(saved.dailyTaught);
          if(saved.dailyMaterialDetails)setDailyMaterialDetails(saved.dailyMaterialDetails);
        }
      }
    }catch(e){console.warn('Pemulihan sesi Akademik MQKU dilewati:',e);}
    setSessionRestored(true);
  },[currentUserId,institutionId]);
  useEffect(()=>{
    if(!sessionRestored||!currentUserId||!institutionId)return;
    const key='mqku-academic-session-v1:'+institutionId+':'+currentUserId;
    const payload={tab,studentForm,dailyClassId,dailyPeriodId,dailyDate,dailyMeeting,dailyAttendance,dailyReadings,dailySharedPosition,dailyTaught,dailyMaterialDetails};
    try{window.localStorage.setItem(key,JSON.stringify(payload));}catch(e){console.warn('Sesi belum dapat disimpan di perangkat:',e);}
  },[sessionRestored,currentUserId,institutionId,tab,studentForm,dailyClassId,dailyPeriodId,dailyDate,dailyMeeting,dailyAttendance,dailyReadings,dailySharedPosition,dailyTaught,dailyMaterialDetails]);

  async function submitRow(table, values, successText, reset) {
    setBusy(true); setError(''); setNotice('');
    const payload = { ...values, institution_id: institutionId };
    if (table === 'academic_students') { payload.student_code = payload.student_code?.trim() || null; payload.class_id = payload.class_id || null; }
    const { error: saveError } = await supabase.from(table).insert(payload);
    if (saveError) setError(saveError.message);
    else { setNotice(successText); reset?.(); await loadAll(); }
    setBusy(false);
  }

  function startPeriodEdit(period) {
    setEditingPeriod(period.id);
    setPeriodForm({name:period.name||'',start_date:period.start_date||'',end_date:period.end_date||'',cycle_iqro:period.cycle_iqro||'A',cycle_quran:period.cycle_quran||'A'});
    setError('');setNotice('');
  }

  async function savePeriod(event) {
    event.preventDefault();
    if(busy)return;
    if(!periodForm.name.trim()){setError('Nama periode wajib diisi.');return;}
    if(periodForm.end_date<=periodForm.start_date){setError('Tanggal selesai harus setelah tanggal mulai.');return;}
    setBusy(true);setError('');setNotice('');
    const {error:e}=await supabase.from('academic_periods').update({...periodForm,name:periodForm.name.trim()}).eq('id',editingPeriod).eq('institution_id',institutionId);
    if(e)setError(e.message);
    else{setNotice('Periode berhasil diperbarui.');setEditingPeriod(null);setPeriodForm({name:'',start_date:'',end_date:'',cycle_iqro:'A',cycle_quran:'A'});await loadAll();}
    setBusy(false);
  }

  async function togglePeriodActive(period) {
    if(busy)return;
    setBusy(true);setError('');setNotice('');
    const {error:e}=await supabase.from('academic_periods').update({active:period.active===false}).eq('id',period.id).eq('institution_id',institutionId);
    if(e)setError(e.message);
    else{setNotice(period.active===false?'Periode berhasil diaktifkan.':'Periode berhasil dinonaktifkan.');await loadAll();}
    setBusy(false);
  }

  async function deletePeriod(period) {
    if(busy)return;
    const tables=['academic_evaluations','academic_meetings','academic_attendance_summaries','academic_teacher_substitution_requests','academic_curriculum_items','academic_class_material_progress','academic_meeting_material_details'];
    setBusy(true);setError('');setNotice('');
    for(const table of tables){
      const {count,error:e}=await supabase.from(table).select('id',{count:'exact',head:true}).eq('institution_id',institutionId).eq('period_id',period.id);
      if(e){setError('Tidak dapat memeriksa keterkaitan data periode: '+e.message);setBusy(false);return;}
      if((count||0)>0){setError('Periode tidak dapat dihapus karena masih memiliki data terkait ('+table+'). Nonaktifkan periode ini agar riwayat tetap aman.');setBusy(false);return;}
    }
    const {error:e}=await supabase.from('academic_periods').delete().eq('id',period.id).eq('institution_id',institutionId);
    if(e)setError(e.message);
    else{setNotice('Periode berhasil dihapus.');if(editingPeriod===period.id){setEditingPeriod(null);setPeriodForm({name:'',start_date:'',end_date:'',cycle_iqro:'A',cycle_quran:'A'});}await loadAll();}
    setBusy(false);
  }

  async function saveBankMaterial(event) {
    event.preventDefault();
    if(busy)return;
    const period=periods.find(x=>x.id===bankPeriodId);
    const title=bankItemTitle.trim();
    if(!period){setError('Pilih folder periode akademik terlebih dahulu.');return;}
    if(!title){setError('Isi nama materi terlebih dahulu.');return;}
    if(bankLevel==='Pra Tahfizh'){setError('Pra Tahfizh merupakan kumpulan materi dan tidak menerima input materi baru.');return;}
    const targetLevels=bankLevel==='Pra-Qur’an'?['Pra-Qur’an','Pra Qur’an','Pra Quran','Pra-Quran','Qiroatul Qur’an','Qiroatul Quran','Qiraatul Qur’an']:['Iqro','Iqra'];
    const same=curriculumItems.filter(x=>x.period_id===period.id&&targetLevels.includes(x.level)&&x.material_type==='regular'&&x.cycle_code===bankCycle);
    if(same.some(x=>String(x.item_title||'').trim().toLocaleLowerCase('id')===title.toLocaleLowerCase('id'))){setError('Materi tersebut sudah ada pada folder periode dan jenjang ini.');return;}
    setBusy(true);setError('');setNotice('');
    const nextOrder=same.reduce((max,x)=>Math.max(max,Number(x.sort_order)||0),0)+1;
    const {error:e}=await supabase.from('academic_curriculum_items').insert({
      institution_id:institutionId,period_id:period.id,level:bankLevel,subject:bankSubject,
      item_title:title,description:null,material_type:'regular',cycle_code:bankCycle,material_role:'assessment_group',parent_item_id:null,meeting_number:null,
      record_mode:'class_progress',sort_order:nextOrder,active:true
    });
    if(e)setError('Materi gagal disimpan: '+e.message);
    else{setNotice('Materi berhasil ditambahkan pada folder '+period.name+' · urutan '+nextOrder+'.');setBankItemTitle('');await loadAll();}
    setBusy(false);
  }
  async function saveBankFragment(event,parent){
    event.preventDefault(); if(busy)return;
    const title=fragmentTitle.trim(), meeting=fragmentMeeting===''?null:Number(fragmentMeeting);
    if(!title){setError('Isi nama pecahan materi terlebih dahulu.');return;}
    if(fragmentMeeting!==''&&(!Number.isInteger(meeting)||meeting<1)){setError('Nomor pertemuan harus berupa bilangan bulat positif.');return;}
    const duplicate=curriculumItems.some(x=>x.parent_item_id===parent.id&&x.active!==false&&String(x.item_title||'').trim().toLocaleLowerCase('id')===title.toLocaleLowerCase('id'));
    if(duplicate){setError('Pecahan materi tersebut sudah ada pada materi induk ini.');return;}
    setBusy(true);setError('');setNotice('');
    let parentError=null;
    if(parent.material_role!=='assessment_group'){
      const promoted=await supabase.from('academic_curriculum_items').update({material_role:'assessment_group'}).eq('id',parent.id);
      parentError=promoted.error;
    }
    if(parentError){setError('Materi induk gagal disiapkan: '+parentError.message);setBusy(false);return;}
    const {error:e}=await supabase.from('academic_curriculum_items').insert({institution_id:institutionId,period_id:parent.period_id,level:parent.level,subject:parent.subject,item_title:title,description:null,material_type:'regular',cycle_code:parent.cycle_code,material_role:'lesson_fragment',parent_item_id:parent.id,meeting_number:meeting,record_mode:'class_progress',sort_order:bankFragmentsFor(parent.id).length+1,active:true});
    if(e)setError('Pecahan materi gagal disimpan: '+e.message); else{setNotice('Pecahan materi tersimpan. Materi sebelumnya otomatis dijadikan materi induk. Nomor pertemuan bebas dan tidak harus berurutan.');setFragmentTitle('');setFragmentMeeting('');setFragmentParentId('');await loadAll();}
    setBusy(false);
  }
  function startEditBankItem(item){
    setEditingBankItem(item);
    setBankEditForm({item_title:item.item_title||'',subject:item.subject||'Doa & Adab',sort_order:Number(item.sort_order)||1});
    setError('');setNotice('');
  }
  async function updateBankItem(event){
    event.preventDefault();
    if(!editingBankItem||busy)return;
    const title=bankEditForm.item_title.trim();
    const order=Number(bankEditForm.sort_order);
    if(!title||!Number.isInteger(order)||order<1){setError('Nama materi dan nomor urut yang valid wajib diisi.');return;}
    const sharedLevels=['Pra-Qur’an','Pra Qur’an','Pra Quran','Pra-Quran','Qiroatul Qur’an','Qiroatul Quran','Qiraatul Qur’an'];
    const duplicate=curriculumItems.some(x=>x.id!==editingBankItem.id&&x.period_id===editingBankItem.period_id&&(sharedLevels.includes(editingBankItem.level)?sharedLevels.includes(x.level):x.level===editingBankItem.level)&&x.cycle_code===editingBankItem.cycle_code&&x.material_type==='regular'&&String(x.item_title||'').trim().toLocaleLowerCase('id')===title.toLocaleLowerCase('id'));
    if(duplicate){setError('Nama materi tersebut sudah ada di folder periode ini.');return;}
    setBusy(true);setError('');setNotice('');
    const {error:e}=await supabase.from('academic_curriculum_items').update({item_title:title,subject:bankEditForm.subject,sort_order:order,updated_at:new Date().toISOString()}).eq('id',editingBankItem.id).eq('institution_id',institutionId);
    if(e)setError('Perubahan materi gagal disimpan: '+e.message);
    else{setNotice('Materi berhasil diperbarui.');setEditingBankItem(null);await loadAll();}
    setBusy(false);
  }
  async function removeBankItem(item){
    if(busy)return;
    const confirmed=window.confirm('Hapus materi "'+item.item_title+'"? Materi akan disembunyikan dari daftar aktif, sedangkan riwayat pembelajaran dan penilaian yang sudah memakai materi ini tetap dipertahankan.');
    if(!confirmed)return;
    setBusy(true);setError('');setNotice('');
    const {error:e}=await supabase.from('academic_curriculum_items').update({active:false,updated_at:new Date().toISOString()}).eq('id',item.id).eq('institution_id',institutionId);
    if(e)setError('Materi gagal dihapus: '+e.message);
    else{setNotice('Materi dihapus dari Bank Materi aktif. Riwayat lama tetap aman.');if(editingBankItem?.id===item.id)setEditingBankItem(null);await loadAll();}
    setBusy(false);
  }

  async function saveTeacher(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const payload={...teacherForm,user_id:teacherForm.user_id.trim()||null,active:teacherForm.status==='active',birth_place:teacherForm.birth_place.trim()||null,birth_date:teacherForm.birth_date||null,gender:teacherForm.gender||null,address:teacherForm.address.trim()||null,phone:teacherForm.phone.trim()||null,email:teacherForm.email.trim()||null,institution_id:institutionId,updated_at:new Date().toISOString()};
    const query=editingTeacher
      ? supabase.from('academic_teachers').update(payload).eq('id',editingTeacher.id).eq('institution_id',institutionId)
      : supabase.from('academic_teachers').insert(payload);
    const {error:e}=await query;
    if(e)setError('Data pengajar gagal disimpan: '+e.message);
    else {setNotice(editingTeacher?'Data pengajar diperbarui.':'Pengajar berhasil ditambahkan.');setTeacherForm(emptyTeacherForm);setEditingTeacher(null);await loadAll();}
    setBusy(false);
  }
  async function activateAcademicAdmin(event) {
    event.preventDefault();
    if (busy || memberRole !== 'admin') return;
    if (adminActivationPassword.length < 10) { setError('Kata sandi minimal 10 karakter.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('academic-admin-activate', {
        body: { password: adminActivationPassword }
      });
      if (invokeError) throw invokeError;
      if (data?.error) throw new Error(data.error);
      if (!data?.success) throw new Error('Aktivasi belum dapat diverifikasi.');
      setAdminActivationPassword('');
      setNotice('Akun Admin Akademik berhasil diaktifkan. Silakan uji login di perangkat lain.');
    } catch (e) {
      setError('Aktivasi akun admin gagal: ' + (e?.message || 'Periksa koneksi dan hak akses.'));
    } finally { setBusy(false); }
  }

  async function submitTeacherAccount(event) {
    event.preventDefault();
    if (!teacherAccountDialog || busy) return;
    const username=teacherAccountForm.username.trim().toLowerCase();
    const password=teacherAccountForm.password;
    if (!/^[a-z0-9._-]{3,24}$/.test(username)) { setError('Username harus 3–24 karakter, gunakan huruf kecil, angka, titik, _ atau -.'); return; }
    if (password.length < 10) { setError('Password awal minimal 10 karakter.'); return; }
    setBusy(true);setError('');setNotice('');
    try {
      const {data,error:invokeError}=await supabase.functions.invoke('academic-teacher-account',{body:{action:teacherAccountDialog.action,institution_id:institutionId,teacher_id:teacherAccountDialog.teacher.id,username,password}});
      if(invokeError) throw invokeError;
      if(data?.error) throw new Error(data.error);
      setNotice((data.action==='created'?'Akun login berhasil dibuat untuk ':'Password akun berhasil direset untuk ')+data.teacher_name+'. Username: '+data.username+'. Berikan password awal secara pribadi kepada pengajar.');
      setTeacherAccountDialog(null);setTeacherAccountForm({username:'',password:''});await loadAll();
    } catch(e) { setError('Pengelolaan akun gagal: '+(e?.message||'Periksa koneksi dan hak akses admin.')); }
    finally { setBusy(false); }
  }
  function setTeacherStatus(item,status) { setTeacherStatusDate(new Date().toISOString().slice(0,10));setTeacherStatusReason('');setTeacherStatusDialog({item,status}); }
  async function submitTeacherStatus(){
    if(!teacherStatusDialog||busy)return;
    const {item,status}=teacherStatusDialog;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(teacherStatusDate)){setError('Tanggal status pengajar wajib diisi.');return;}
    if(status!=='active'&&!teacherStatusReason.trim()){setError('Alasan Off/Cuti wajib diisi.');return;}
    setBusy(true);setError('');setNotice('');
    try{
      const payload={status,active:status==='active',updated_at:new Date().toISOString()};
      if(status==='active'){payload.reactivated_date=teacherStatusDate;payload.off_reason=null;}
      else{payload.off_date=teacherStatusDate;payload.reactivated_date=null;payload.off_reason=teacherStatusReason.trim();}
      const {error:e}=await supabase.from('academic_teachers').update(payload).eq('id',item.id).eq('institution_id',institutionId);
      if(e)throw e;
      setNotice('Status '+item.full_name+' berhasil diubah menjadi '+({active:'Aktif',off:'Off',leave:'Cuti'}[status])+'.');
      setTeacherStatusDialog(null);
      await loadAll();
    }catch(e){setError('Perubahan status gagal disimpan: '+(e?.message||'Terjadi kesalahan koneksi.'));}
    finally{setBusy(false);}
  }
  async function saveClass(event) {
    event.preventDefault();
    setError('');setNotice('');
    const name=classForm.name.trim();
    const level=classForm.level;
    if(!name){setError('Nama kelompok/kelas wajib diisi.');return;}
    if(!LEVELS.includes(level)){setError('Pilih jenjang kelompok yang benar.');return;}
    const gender=classForm.gender;
    if(!['L','P'].includes(gender)){setError('Pilih jenis kelompok laki-laki atau perempuan.');return;}
    if(!['weekday','weekend'].includes(classForm.class_type)){setError('Pilih jenis waktu kelas.');return;}
    const allowedDays=classScheduleDays.filter(x=>x.group===classForm.class_type);
    const selectedSchedules=allowedDays.filter(x=>classScheduleForm[x.day]?.enabled).map(x=>({weekday:x.day,start_time:classScheduleForm[x.day].start_time||'',end_time:classScheduleForm[x.day].end_time||''}));
    for(const item of selectedSchedules){if(!item.start_time||!item.end_time||item.end_time<=item.start_time){setError('Lengkapi jam mulai dan selesai dengan benar untuk setiap hari yang dipilih.');return;}}
    const duplicate=classes.find(x=>x.id!==editingClass?.id&&String(x.name||'').trim().toLocaleLowerCase('id')===name.toLocaleLowerCase('id'));
    if(duplicate){setError('Nama kelompok sudah digunakan. Gunakan nama yang berbeda agar mudah dibedakan.');return;}
    if(editingClass){
      const assigned=students.filter(x=>x.class_id===editingClass.id);
      if(editingClass.level!==level&&assigned.length){setError('Jenjang kelompok tidak dapat diubah karena masih memiliki '+assigned.length+' santri. Pindahkan santri melalui proses akademik yang sesuai terlebih dahulu.');return;}
      const incompatible=assigned.filter(x=>x.gender!==gender);
      if(incompatible.length){setError('Jenis kelompok tidak sesuai dengan '+incompatible.length+' santri yang sudah menjadi anggota. Pindahkan santri tersebut terlebih dahulu.');return;}
    }
    setBusy(true);
    try{
      const payload={name,level,gender,class_type:classForm.class_type,institution_id:institutionId,teacher_name:classForm.teacher_name||null};
      let classId=editingClass?.id;
      if(editingClass){
        const {error:e}=await supabase.from('academic_classes').update(payload).eq('id',classId).eq('institution_id',institutionId);
        if(e)throw e;
      }else{
        const {data,error:e}=await supabase.from('academic_classes').insert(payload).select('id').single();
        if(e)throw e;classId=data.id;
      }
      const {data:existingSchedules,error:readError}=await supabase.from('academic_class_schedules').select('id,weekday').eq('class_id',classId).eq('institution_id',institutionId);
      if(readError)throw readError;
      const keepDays=selectedSchedules.map(x=>x.weekday);
      const removeIds=(existingSchedules||[]).filter(x=>!keepDays.includes(Number(x.weekday))).map(x=>x.id);
      if(removeIds.length){const {error:e}=await supabase.from('academic_class_schedules').delete().in('id',removeIds).eq('institution_id',institutionId);if(e)throw e;}
      if(selectedSchedules.length){
        const rows=selectedSchedules.map(x=>({...x,class_id:classId,institution_id:institutionId,active:true}));
        const {error:e}=await supabase.from('academic_class_schedules').upsert(rows,{onConflict:'class_id,weekday'});if(e)throw e;
      }
      setNotice(editingClass?'Kelompok/kelas dan jadwal berhasil diperbarui.':'Kelompok/kelas berhasil ditambahkan beserta jadwalnya.');
      setClassForm({name:'',level:'Iqro',gender:'',teacher_name:'',class_type:'weekday'});setClassScheduleForm({});setEditingClass(null);await loadAll();
    }catch(e){setError('Penyimpanan kelas/jadwal gagal: '+(e?.message||String(e)));}
    finally{setBusy(false);}
  }
  async function toggleClass(item) {
    setBusy(true);setError('');const {error:e}=await supabase.from('academic_classes').update({active:!item.active}).eq('id',item.id).eq('institution_id',institutionId);
    if(e)setError(e.message);else{setNotice(item.active?'Kelas dinonaktifkan; riwayat belajar tetap tersimpan.':'Kelas diaktifkan kembali.');await loadAll();}setBusy(false);
  }
  async function deleteClass(item) {
    const members=students.filter(x=>x.class_id===item.id);
    if(!window.confirm('Hapus permanen kelas "'+item.name+'"? '+members.length+' santri yang masih terhubung akan dilepaskan dari kelas ini. Jadwal, penugasan, pertemuan, progres materi, serta riwayat perpindahan/ujian khusus kelas ini akan dihapus. Riwayat evaluasi santri tetap dipertahankan tanpa keterkaitan kelas. Tindakan ini tidak dapat dibatalkan.'))return;
    const confirmation=window.prompt('Ketik nama kelas untuk konfirmasi: '+item.name);
    const normalizeConfirmation=value=>(value||'').trim().replace(/\s+/g,' ').toLocaleLowerCase('id-ID');
    if(normalizeConfirmation(confirmation)!==normalizeConfirmation(item.name) && normalizeConfirmation(confirmation)!==normalizeConfirmation('HAPUS KELAS '+item.name)){setNotice('Penghapusan kelas dibatalkan. Nama kelas tidak cocok.');return;}
    setBusy(true);setError('');setNotice('');
    try{
      const {error:e}=await supabase.rpc('academic_delete_class',{p_institution_id:institutionId,p_class_id:item.id});
      if(e)throw e;
      if(editingClass?.id===item.id){setEditingClass(null);setClassForm({name:'',level:'Iqro',gender:'',teacher_name:''});}
      setNotice('Kelas "'+item.name+'" berhasil dihapus.');
      await loadAll();
    }catch(e){setError('Penghapusan kelas gagal dan transaksi dibatalkan: '+(e?.message||String(e)));}
    finally{setBusy(false);}
  }
  async function removeAssignment(item) {
    if(!window.confirm('Hapus penugasan guru dari kelas ini? Riwayat pembelajaran tidak dihapus.'))return;
    setBusy(true);setError('');const {error:e}=await supabase.from('academic_class_assignments').delete().eq('id',item.id).eq('institution_id',institutionId);
    if(e)setError(e.message);else{setNotice('Penugasan guru dihapus.');await loadAll();}setBusy(false);
  }

  function resetStudentForm(){setStudentForm({full_name:'',gender:'',level:'Iqro',birth_place:'',birth_date:'',class_id:'',father_name:'',father_whatsapp:'',mother_name:'',mother_whatsapp:'',entry_year:String(new Date().getFullYear()),joined_date:new Date().toISOString().slice(0,10),address:''});setEditingStudent(null);}
  function startEditStudent(item){
    setEditingStudent(item);
    setStudentForm({full_name:item.full_name||'',gender:['L','Laki-laki'].includes(item.gender)?'L':['P','Perempuan'].includes(item.gender)?'P':'',level:item.level||classes.find(c=>c.id===item.class_id)?.level||'Iqro',birth_place:item.birth_place||'',birth_date:item.birth_date||'',class_id:item.class_id||'',father_name:item.father_name||'',father_whatsapp:item.father_whatsapp||'',mother_name:item.mother_name||'',mother_whatsapp:item.mother_whatsapp||'',entry_year:String(item.entry_year||new Date().getFullYear()),joined_date:item.joined_date||'',address:item.address||''});
    setError('');setNotice('');window.scrollTo({top:0,behavior:'smooth'});
  }
  async function moveStudentClass(event){
    event.preventDefault();
    if(!profileStudent||!moveForm.to_class_id||!moveForm.effective_date){setError('Pilih kelas tujuan dan tanggal efektif.');return;}
    const target=classes.find(x=>x.id===moveForm.to_class_id);
    if(!target){setError('Kelas tujuan tidak ditemukan.');return;}
    const currentLevel=profileStudent.level||classes.find(x=>x.id===profileStudent.class_id)?.level||'';
    if(moveForm.movement_type==='class_transfer'&&target.level!==currentLevel){setError('Pindah kelas biasa hanya boleh pada jenjang yang sama.');return;}
    if(moveForm.movement_type==='level_promotion'&&(!moveForm.exam_date||target.level===currentLevel)){setError('Pilih tanggal ujian lulus dan kelas pada jenjang berikutnya.');return;}
    setBusy(true);setError('');setNotice('');
    const {error:e}=await supabase.rpc('move_academic_student_class',{p_institution_id:institutionId,p_student_id:profileStudent.id,p_to_class_id:moveForm.to_class_id,p_effective_date:moveForm.effective_date,p_movement_type:moveForm.movement_type,p_reason:moveForm.reason.trim()||null,p_exam_date:moveForm.movement_type==='level_promotion'?moveForm.exam_date:null,p_exam_result:moveForm.movement_type==='level_promotion'?'LULUS':null,p_examiner_note:moveForm.movement_type==='level_promotion'?(moveForm.examiner_note.trim()||null):null});
    if(e)setError('Perpindahan santri gagal disimpan: '+e.message);
    else{setNotice(moveForm.movement_type==='level_promotion'?'Kenaikan jenjang berhasil disahkan. Santri masuk ke kelas baru dan riwayat ujian tersimpan.':'Perpindahan kelas santri berhasil dicatat.');setShowMoveForm(false);await loadAll();await openStudentProfile({...profileStudent,class_id:target.id,level:target.level});}
    setBusy(false);
  }

  async function approveLevelPromotion(item){
    const targetId=promotionTargets[item.student.id]||'';
    const target=classes.find(x=>x.id===targetId);
    if(!target){setError('Pilih kelas tujuan untuk '+item.student.full_name+'.');return;}
    const from=String(item.student.level||classes.find(x=>x.id===item.student.class_id)?.level||'').toLowerCase().replace(/[^a-z]/g,'');
    const to=String(target.level||'').toLowerCase().replace(/[^a-z]/g,'');
    const next={iqro:['praquran','praalquran'],iqra:['praquran','praalquran'],praquran:['qiroatulquran','qiraatulquran'],praalquran:['qiroatulquran','qiraatulquran'],qiroatulquran:['pratahfizh'],qiraatulquran:['pratahfizh'],pratahfizh:['tahfizh']};
    if(!(next[from]||[]).includes(to)){setError('Kelas tujuan harus tepat satu jenjang di atas jenjang saat ini.');return;}
    setBusy(true);setError('');setNotice('');
    const {error:e}=await supabase.rpc('move_academic_student_class',{p_institution_id:institutionId,p_student_id:item.student.id,p_to_class_id:target.id,p_effective_date:new Date().toISOString().slice(0,10),p_movement_type:'level_promotion',p_reason:'Disahkan melalui menu Kenaikan Level',p_exam_date:item.exam.exam_date,p_exam_result:'LULUS',p_examiner_note:item.exam.teacher_note||null});
    if(e)setError('Pengesahan kenaikan gagal: '+e.message);
    else{setNotice('Kenaikan jenjang '+item.student.full_name+' berhasil disahkan.');setPromotionTargets(old=>({...old,[item.student.id]:''}));await loadAll();}
    setBusy(false);
  }

  async function saveStudent(event) {
    event.preventDefault();
    setError('');setNotice('');
    const name=studentForm.full_name.trim();
    const gender=studentForm.gender;
    const level=studentForm.level;
    const entryYear=Number(studentForm.entry_year);
    const joinedDate=studentForm.joined_date||'';
    const normalizePhone=value=>String(value||'').trim().replace(/[\s().-]/g,'');
    const fatherPhone=normalizePhone(studentForm.father_whatsapp);
    const motherPhone=normalizePhone(studentForm.mother_whatsapp);
    const validPhone=value=>!value||(/^\+?\d{8,15}$/.test(value));
    const validDate=value=>{if(!value)return true;if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const [y,m,d]=value.split('-').map(Number);const check=new Date(Date.UTC(y,m-1,d));return check.getUTCFullYear()===y&&check.getUTCMonth()===m-1&&check.getUTCDate()===d;};
    if(!name){setError('Nama lengkap wajib diisi.');return;}
    if(!['L','P'].includes(gender)){setError('Pilih jenis kelamin yang benar.');return;}
    if(!LEVELS.includes(level)){setError('Pilih jenjang santri yang benar.');return;}
    if(!Number.isInteger(entryYear)||entryYear<2000||entryYear>2100){setError('Tahun masuk MQKU harus antara 2000–2100.');return;}
    if(joinedDate&&!validDate(joinedDate)){setError('Tanggal bergabung tidak valid.');return;}
    if(!editingStudent&&!joinedDate){setError('Tanggal bergabung wajib diisi.');return;}
    if(!validDate(studentForm.birth_date)){setError('Tanggal lahir tidak valid.');return;}
    if(studentForm.birth_date&&studentForm.birth_date>new Date().toISOString().slice(0,10)){setError('Tanggal lahir tidak boleh di masa depan.');return;}
    if(!validPhone(fatherPhone)||!validPhone(motherPhone)){setError('Nomor WhatsApp harus 8–15 digit; boleh diawali tanda +.');return;}
    if(studentForm.class_id){
      const chosenClass=classes.find(x=>x.id===studentForm.class_id);
      if(!chosenClass||chosenClass.active===false||chosenClass.level!==level||chosenClass.gender!==gender){setError('Pilih kelompok aktif yang jenjang dan jenis kelaminnya sesuai dengan data santri.');return;}
    }
    setBusy(true);
    const payload={full_name:name,gender,level,birth_place:studentForm.birth_place.trim()||null,birth_date:studentForm.birth_date||null,address:studentForm.address.trim()||null,father_name:studentForm.father_name.trim()||null,father_whatsapp:fatherPhone||null,mother_name:studentForm.mother_name.trim()||null,mother_whatsapp:motherPhone||null,class_id:studentForm.class_id||null,joined_date:joinedDate||null,entry_year:entryYear,updated_at:new Date().toISOString()};
    try{
      const nameCheck=await supabase.from('academic_students').select('id,full_name,student_number').eq('institution_id',institutionId).ilike('full_name',name).limit(10);
      if(nameCheck.error)throw new Error('Pemeriksaan nama ganda gagal: '+nameCheck.error.message);
      const duplicateIds=new Set((nameCheck.data||[]).filter(x=>x.id!==editingStudent?.id).map(x=>x.id));
      if(fatherPhone){
        const check=await supabase.from('academic_students').select('id,full_name,student_number').eq('institution_id',institutionId).eq('father_whatsapp',fatherPhone).limit(10);
        if(check.error)throw new Error('Pemeriksaan WhatsApp ayah gagal: '+check.error.message);
        (check.data||[]).filter(x=>x.id!==editingStudent?.id).forEach(x=>duplicateIds.add(x.id));
      }
      if(motherPhone){
        const check=await supabase.from('academic_students').select('id,full_name,student_number').eq('institution_id',institutionId).eq('mother_whatsapp',motherPhone).limit(10);
        if(check.error)throw new Error('Pemeriksaan WhatsApp ibu gagal: '+check.error.message);
        (check.data||[]).filter(x=>x.id!==editingStudent?.id).forEach(x=>duplicateIds.add(x.id));
      }
      if(duplicateIds.size){
        const matches=[...(nameCheck.data||[]),...students.filter(x=>duplicateIds.has(x.id))].filter((x,i,arr)=>arr.findIndex(y=>y.id===x.id)===i&&x.id!==editingStudent?.id);
        const summary=matches.slice(0,5).map(x=>x.full_name+' ('+(x.student_number||'tanpa nomor')+')').join('\n');
        if(!window.confirm('Ditemukan kemungkinan data santri ganda berdasarkan nama atau WhatsApp.\n'+summary+'\n\nTetap lanjutkan penyimpanan?')){setBusy(false);return;}
      }
      if(editingStudent){
        const result=await supabase.from('academic_students').update(payload).eq('id',editingStudent.id).eq('institution_id',institutionId);
        if(result.error)throw result.error;
        setNotice('Data santri berhasil diperbarui. Nomor induk tetap: '+(editingStudent.student_number||editingStudent.student_code||'-'));
      }else{
        const {data:generatedNumber,error:generatedError}=await supabase.rpc('create_academic_student',{p_institution_id:institutionId,p_full_name:name,p_gender:gender,p_level:level,p_entry_year:entryYear,p_birth_place:payload.birth_place,p_birth_date:payload.birth_date,p_address:payload.address,p_father_name:payload.father_name,p_father_whatsapp:fatherPhone||null,p_mother_name:payload.mother_name,p_mother_whatsapp:motherPhone||null,p_class_id:payload.class_id});
        if(generatedError)throw generatedError;
        const {error:dateError}=await supabase.from('academic_students').update({joined_date:joinedDate}).eq('institution_id',institutionId).eq('student_number',generatedNumber);
        if(dateError)throw dateError;
        setNotice('Santri berhasil ditambahkan dengan nomor induk '+generatedNumber+'.');
      }
      resetStudentForm();await loadAll();
    }catch(e){setError('Data santri belum tersimpan: '+(e?.message||String(e)));}finally{setBusy(false);}
  }
  function deleteStudent(item){
    setDeleteConfirmation('');
    setDeleteDialog({type:'student',item});
  }
  function deleteClass(item) {
    setDeleteConfirmation('');
    setDeleteDialog({type:'class',item});
  }
  async function confirmPermanentDelete(){
    if(!deleteDialog)return;
    const {type,item}=deleteDialog;
    const expected=type==='student'?item.full_name:item.name;
    if((deleteConfirmation||'').trim().replace(/\s+/g,' ').toLocaleLowerCase('id-ID')!==expected.trim().replace(/\s+/g,' ').toLocaleLowerCase('id-ID')){
      setError(type==='student'?'Nama santri belum sesuai.':'Nama kelas belum sesuai.');
      return;
    }
    setBusy(true);setError('');setNotice('');
    try{
      if(type==='student'){
        const {error:e}=await supabase.rpc('academic_delete_student',{p_institution_id:institutionId,p_student_id:item.id});
        if(e)throw e;
        if(editingStudent?.id===item.id)resetStudentForm();
        if(profileStudent?.id===item.id)setProfileStudent(null);
        if(statusDialog?.id===item.id)setStatusDialog(null);
        if(evalForm.student_id===item.id)setEvalForm(old=>({...old,student_id:''}));
        setNotice('Data santri "'+item.full_name+'" beserta seluruh riwayat terkait berhasil dihapus.');
      }else{
        const {error:e}=await supabase.rpc('academic_delete_class',{p_institution_id:institutionId,p_class_id:item.id});
        if(e)throw e;
        if(editingClass?.id===item.id){setEditingClass(null);setClassForm({name:'',level:'Iqro',gender:'',teacher_name:''});}
        setNotice('Kelas "'+item.name+'" berhasil dihapus.');
      }
      setDeleteDialog(null);setDeleteConfirmation('');
      await loadAll();
    }catch(e){setError('Penghapusan gagal dan transaksi dibatalkan: '+(e?.message||String(e)));}
    finally{setBusy(false);}
  }
  function toggleStudentActive(item){setStatusReason('');setStatusDate(new Date().toISOString().slice(0,10));setStatusDialog(item);}
  async function submitStudentStatus(){
    const item=statusDialog;if(!item)return;const reason=item.active?statusReason.trim():null;
    if(item.active&&!reason){setError('Catatan / alasan Off-Cuti wajib diisi.');return;}
    if(!/^\d{4}-\d{2}-\d{2}$/.test(statusDate)){setError('Tanggal harus diisi dengan benar.');return;}
    setBusy(true);setError('');setNotice('');
    try{
      const {data,error:e}=await supabase.rpc('set_academic_student_status',{p_institution_id:institutionId,p_student_id:item.id,p_active:!item.active,p_effective_date:statusDate,p_reason:reason});
      if(e)throw e;if(!data)throw new Error('Database tidak mengembalikan tanda penyimpanan.');
      const {data:verified,error:verifyError}=await supabase.from('academic_students').select('id,active,off_reason').eq('institution_id',institutionId).eq('id',item.id).single();
      if(verifyError)throw new Error('Perubahan tersimpan, tetapi verifikasi status gagal: '+verifyError.message);
      if(verified.active!==!item.active||(item.active&&verified.off_reason!==reason)||(!item.active&&verified.off_reason))throw new Error('Verifikasi status/alasan tidak cocok.');
      setNotice(verified.active?'Berhasil! Santri aktif kembali.':'Berhasil! Status Off / Cuti dan alasannya tersimpan.');
      setStatusDialog(null);await loadAll();if(profileStudent?.id===item.id)await openStudentProfile({...item,...verified});
    }catch(e){setError('Status santri gagal disimpan: '+(e?.message||String(e)));}finally{setBusy(false);}
  }

  const iqroExamComponents=[{key:'fluency',label:'Kelancaran'},{key:'accuracy',label:'Ketelitian Harakat & Huruf'},{key:'length',label:'Bacaan 2/4/6 Harakat'},{key:'tajwid',label:'Kestabilan Tajwid (Nun Sukun, Mim Sukun & Ghunnah)'}];
  async function submitLevelExamNominations(event){
    event.preventDefault();if(busy)return;
    const ownedClass=classes.find(c=>c.id===nominationClassId&&assignments.some(a=>a.class_id===c.id&&a.teacher_user_id===currentUserId));
    if(!ownedClass){setError('Pilih kelas yang benar-benar menjadi tanggung jawab Anda.');return;}
    if(!nominationStudentIds.length){setError('Pilih minimal satu santri untuk diajukan.');return;}
    const lv=String(ownedClass.level||'').toLowerCase().replace(/[^a-z]/g,'');
    const valid=nominationScope==='iqro_to_pra_quran'?(lv.includes('iqro')||lv.includes('iqra')):nominationScope==='pra_quran_to_qiroatul_quran'?(lv.includes('praquran')||lv.includes('praalquran')):(lv.includes('qiroatulquran')||lv.includes('qiraatulquran'));
    if(!valid){setError('Jenjang kelas tidak sesuai dengan jenis ujian yang dipilih.');return;}
    const rows=nominationStudentIds.filter(id=>students.some(st=>st.id===id&&st.class_id===ownedClass.id&&st.active!==false)).map(student_id=>({institution_id:institutionId,student_id,class_id:ownedClass.id,exam_scope:nominationScope,status:'pending',nominated_by_user_id:currentUserId,teacher_note:nominationNote.trim()||null}));
    if(!rows.length){setError('Tidak ada santri aktif yang valid untuk diajukan.');return;}
    setBusy(true);setError('');setNotice('');
    try{
      const {error:e}=await supabase.from('academic_level_exam_nominations').insert(rows);
      if(e)throw e;
      setNotice(rows.length+' santri berhasil diajukan untuk ujian.');setNominationStudentIds([]);setNominationNote('');
      await loadAll();
    }catch(e){setError('Pengajuan santri gagal disimpan: '+(e?.message||String(e)));}
    finally{setBusy(false);}
  }

  async function saveIqroLevelExam(event){
    event.preventDefault();if(busy)return;
    if(!iqroExamStudentId||!levelExamEligibleStudents.some(x=>x.id===iqroExamStudentId)){setError('Santri belum diajukan oleh guru kelas untuk ujian ini.');return;}
    const values=iqroExamComponents.map(c=>Number(iqroExamScores[c.key]));
    if(values.some((v,i)=>iqroExamScores[iqroExamComponents[i].key]===''||!Number.isFinite(v)||v<0||v>100)){setError('Setiap komponen wajib diisi dengan nilai 0 sampai 100.');return;}
    const average=values.reduce((a,b)=>a+b,0)/4,passed=average>=76;
    const previous=iqroExams.filter(x=>x.student_id===iqroExamStudentId).reduce((m,x)=>Math.max(m,Number(x.attempt_number||0)),0);
    setBusy(true);setError('');setNotice('');
    try{
      const uid=(await supabase.auth.getUser()).data.user?.id||null;
      const {data,error:e}=await supabase.from('academic_iqro_level_exams').insert({institution_id:institutionId,student_id:iqroExamStudentId,class_id:students.find(x=>x.id===iqroExamStudentId)?.class_id||null,exam_date:iqroExamDate,component_scores:Object.fromEntries(iqroExamComponents.map((c,i)=>[c.key,{label:c.label,score:values[i],grade:iqroGradeFor(values[i])}])),average_score:Number(average.toFixed(2)),passed,teacher_note:iqroExamNote||null,attempt_number:previous+1,recorded_by_user_id:uid}).select('*').single();
      if(e)throw e;
      const {error:nominationError}=await supabase.from('academic_level_exam_nominations').update({status:'examined',examined_at:new Date().toISOString(),exam_attempt_id:data.id}).eq('institution_id',institutionId).eq('student_id',iqroExamStudentId).eq('exam_scope','iqro_to_pra_quran').eq('status','pending');
      setIqroExams(old=>[data,...old]);
      setNotice(passed?'Ujian tersimpan. Santri LULUS dan sertifikat PDF sudah dapat dicetak.':'Ujian tersimpan. Santri BELUM LULUS karena rata-rata akhir belum mencapai 76.');
      if(nominationError)setError('Nilai ujian sudah tersimpan, tetapi status pengajuan belum terbarui: '+nominationError.message);
      setIqroExamScores({fluency:'',accuracy:'',length:'',tajwid:''});setIqroExamNote('');
    }catch(e){setError('Nilai ujian gagal disimpan: '+(e?.message||String(e)));}
    finally{setBusy(false);}
  }
  const praQuranExamComponents=[{key:'fluency',label:'Kelancaran dan Ketepatan 1/2 Harokat',minimum:80},{key:'tajwid',label:'Konsistensi Tajwid & Mad 4/6 Harokat',minimum:78},{key:'hamzah',label:'Hamzah Washol & Iltiqoussakinain',minimum:70}];
  async function savePraQuranLevelExam(event){
    event.preventDefault();if(busy)return;
    if(!iqroExamStudentId||!levelExamEligibleStudents.some(x=>x.id===iqroExamStudentId)){setError('Santri belum diajukan oleh guru kelas untuk ujian ini.');return;}
    const values=praQuranExamComponents.map(c=>Number(praQuranExamScores[c.key]));
    if(values.some((v,i)=>praQuranExamScores[praQuranExamComponents[i].key]===''||!Number.isFinite(v)||v<0||v>100)){setError('Isi seluruh komponen dengan nilai antara 0 sampai 100.');return;}
    const average=values.reduce((a,b)=>a+b,0)/3;
    const passed=values.every((v,i)=>v>=praQuranExamComponents[i].minimum)&&average>=76;
    const previous=praQuranExams.filter(x=>x.student_id===iqroExamStudentId).reduce((m,x)=>Math.max(m,Number(x.attempt_number||0)),0);
    setBusy(true);setError('');setNotice('');
    try{
      const uid=(await supabase.auth.getUser()).data.user?.id||null;
      const {data,error:e}=await supabase.from('academic_pra_quran_level_exams').insert({institution_id:institutionId,student_id:iqroExamStudentId,class_id:students.find(x=>x.id===iqroExamStudentId)?.class_id||null,exam_date:iqroExamDate,component_scores:Object.fromEntries(praQuranExamComponents.map((c,i)=>[c.key,{label:c.label,minimum:c.minimum,score:values[i],grade:iqroGradeFor(values[i])}])),average_score:Number(average.toFixed(2)),passed,teacher_note:iqroExamNote||null,attempt_number:previous+1,recorded_by_user_id:uid}).select('*').single();
      if(e)throw e;
      const {error:nominationError}=await supabase.from('academic_level_exam_nominations').update({status:'examined',examined_at:new Date().toISOString(),exam_attempt_id:data.id}).eq('institution_id',institutionId).eq('student_id',iqroExamStudentId).eq('exam_scope','pra_quran_to_qiroatul_quran').eq('status','pending');setPraQuranExams(old=>[data,...old]);setNotice(passed?'Hasil ujian tersimpan. Santri LULUS Pra Quran → Qiroatul Quran.':'Hasil ujian tersimpan. Santri TIDAK LULUS. Periksa komponen yang belum mencapai batas minimum atau rata-rata.');if(nominationError)setError('Nilai ujian sudah tersimpan, tetapi status pengajuan belum terbarui: '+nominationError.message);
      setPraQuranExamScores({fluency:'',tajwid:'',hamzah:''});setIqroExamNote('');
    }catch(e){setError('Nilai ujian Pra Quran → Qiroatul Quran gagal disimpan: '+(e?.message||String(e)));}
    finally{setBusy(false);}
  }

  const qiroatulPraTahfizhComponents=[{key:'fluency',label:'Kelancaran dan Ketepatan 1/2 Harokat',minimum:82},{key:'tajwid_mad',label:'Konsistensi Tajwid & Mad 4/6 Harokat',minimum:82},{key:'makharij',label:'Makhorijul Huruf',minimum:76},{key:'itmamul',label:'Itmamul Harokat',minimum:65},{key:'gharib',label:'Gharib / Malhsusoh Al Kalimah',minimum:65}];
  async function saveQiroatulPraTahfizhExam(event){
    event.preventDefault();if(busy)return;
    if(!iqroExamStudentId||!levelExamEligibleStudents.some(x=>x.id===iqroExamStudentId)){setError('Santri belum diajukan oleh guru kelas untuk ujian ini.');return;}
    const values=qiroatulPraTahfizhComponents.map(c=>Number(qiroatulPraTahfizhScores[c.key]));
    if(values.some((v,i)=>qiroatulPraTahfizhScores[qiroatulPraTahfizhComponents[i].key]===''||!Number.isFinite(v)||v<0||v>100)){setError('Isi seluruh komponen dengan nilai antara 0 sampai 100.');return;}
    const average=values.reduce((a,b)=>a+b,0)/5;
    const passed=values.every((v,i)=>v>=qiroatulPraTahfizhComponents[i].minimum)&&average>=76;
    const previous=qiroatulPraTahfizhExams.filter(x=>x.student_id===iqroExamStudentId).reduce((m,x)=>Math.max(m,Number(x.attempt_number||0)),0);
    setBusy(true);setError('');setNotice('');
    try{
      const uid=(await supabase.auth.getUser()).data.user?.id||null;
      const {data,error:e}=await supabase.from('academic_qiroatul_pra_tahfizh_level_exams').insert({institution_id:institutionId,student_id:iqroExamStudentId,class_id:students.find(x=>x.id===iqroExamStudentId)?.class_id||null,exam_date:iqroExamDate,component_scores:Object.fromEntries(qiroatulPraTahfizhComponents.map((c,i)=>[c.key,{label:c.label,minimum:c.minimum,score:values[i],grade:iqroGradeFor(values[i])}])),average_score:Number(average.toFixed(2)),passed,teacher_note:iqroExamNote||null,attempt_number:previous+1,recorded_by_user_id:uid}).select('*').single();
      if(e)throw e;
      const {error:nominationError}=await supabase.from('academic_level_exam_nominations').update({status:'examined',examined_at:new Date().toISOString(),exam_attempt_id:data.id}).eq('institution_id',institutionId).eq('student_id',iqroExamStudentId).eq('exam_scope','qiroatul_quran_to_pra_tahfizh').eq('status','pending');setQiroatulPraTahfizhExams(old=>[data,...old]);setNotice(passed?'Hasil ujian tersimpan. Santri LULUS Qiroatul Quran → Pra Tahfizh.':'Hasil ujian tersimpan. Santri TIDAK LULUS. Periksa nilai minimum setiap komponen dan rata-rata akhir.');if(nominationError)setError('Nilai ujian sudah tersimpan, tetapi status pengajuan belum terbarui: '+nominationError.message);
      setQiroatulPraTahfizhScores({fluency:'',tajwid_mad:'',makharij:'',itmamul:'',gharib:''});setIqroExamNote('');
    }catch(e){setError('Nilai ujian Qiroatul Quran → Pra Tahfizh gagal disimpan: '+(e?.message||String(e)));}
    finally{setBusy(false);}
  }

  function printIqroExamCertificate(exam){
    if(!exam?.passed){setError('Sertifikat hanya tersedia untuk santri yang lulus.');return;}
    const student=students.find(x=>x.id===exam.student_id),cl=classes.find(x=>x.id===exam.class_id),scores=exam.component_scores||{};
    const rows=iqroExamComponents.map(c=>{const x=scores[c.key]||{};return '<tr><td>'+escapeHtml(c.label)+'</td><td>'+escapeHtml(x.score??'-')+'</td><td>'+escapeHtml(x.grade||iqroGradeFor(x.score))+'</td></tr>';}).join('');
    const birth=[student?.birth_place,student?.birth_date?new Date(student.birth_date+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):''].filter(Boolean).join(', ')||'-';
    const identityRows=[['Nama lengkap',student?.full_name||'Santri'],['Nomor santri',student?.student_number||student?.student_code||'-'],['Tempat, tanggal lahir',birth],['Jenis kelamin',student?.gender||'-'],['Kelompok kelas',cl?.name||'-'],['Alamat',student?.address||'-']].map(([k,v])=>'<tr><td>'+escapeHtml(k)+'</td><td>'+escapeHtml(v)+'</td></tr>').join('');
    const examDate=new Date(exam.exam_date+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
    const w=window.open('','_blank');if(!w){setError('Izinkan pop-up untuk mencetak sertifikat.');return;}
    w.document.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Sertifikat Kelulusan MQKU</title><style>@page{size:A4 landscape;margin:12mm}*{box-sizing:border-box}body{margin:0;font-family:Georgia,serif;color:#214b35}.page{min-height:180mm;border:7px double #b69a50;padding:22px 34px;position:relative;page-break-after:always;break-after:page}.page:last-child{page-break-after:auto;break-after:auto}.front{text-align:center;display:flex;flex-direction:column;justify-content:space-between}.certificate-header{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:2px auto 8px}.logo{width:82px;height:82px;object-fit:contain;flex:0 0 82px}.lpptka-logo{width:76px;height:82px;flex-basis:76px}.certificate-title{flex:1;min-width:0;text-align:center}.institution{font-size:17px;font-weight:bold;margin:0 0 5px;line-height:1.2}.certificate-title h1{font-size:25px;margin:0 0 5px;color:#174c35;line-height:1.15}.subtitle{font-size:11px;letter-spacing:.15px;line-height:1.25;margin:0}.front h1{font-size:25px;margin:0;color:#174c35}.name{font-size:27px;font-weight:bold;margin:12px 0;color:#174c35}.identity{width:78%;margin:10px auto 12px;border-collapse:collapse;text-align:left;font:13px Arial,sans-serif}.identity td{border:1px solid #c5d2c7;padding:7px 10px}.identity td:first-child{width:30%;font-weight:bold;background:#f0f5f0}.declaration{font-size:16px;line-height:1.6;margin:12px auto;max-width:85%}.signatures{display:flex;justify-content:center;gap:60px;margin:22px 5% 4px;font:13px Arial,sans-serif}.sign{width:42%;text-align:center}.signline{margin-top:52px;border-bottom:1px solid #45624f}.signsmall{font-size:11px;margin-top:5px;color:#536b5a}.back h2{text-align:center;font-size:23px;margin:7px 0}.back .sub{text-align:center;font-size:14px;margin:5px 0 20px}.scoretable{margin:18px auto;border-collapse:collapse;width:88%;font:14px Arial,sans-serif}.scoretable td,.scoretable th{border:1px solid #b8c9bb;padding:11px}.scoretable th{background:#edf4ee}.scoretable td:nth-child(2),.scoretable td:nth-child(3),.scoretable th:nth-child(2),.scoretable th:nth-child(3){text-align:center;width:16%}.average{text-align:center;font-size:23px;font-weight:bold;margin:26px 0 10px}.result{text-align:center;font-size:16px;margin:8px}.date{text-align:center;margin-top:25px;font-size:14px}.back .signatures{margin-top:35px;justify-content:space-around}.back .sign{width:38%}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><section class="page front"><div><div class="certificate-header"><img class="logo" src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCABuAG4DASIAAhEBAxEB/8QAGgAAAgMBAQAAAAAAAAAAAAAAAAUCAwQBBv/EADYQAAIBAwIEBAQCCgMAAAAAAAECAwAEERIhBTFBURMiYXEUIzKBQpEGFTNDUnKhscHRYtLx/8QAGQEBAAMBAQAAAAAAAAAAAAAAAAECBAMF/8QAJREBAAICAQMEAgMAAAAAAAAAAAECAxESBCFBBRMiMTJRYZGh/9oADAMBAAIRAxEAPwD2dFFFAUUUovuIeSVGcQRiTwjIr4dT3x23/Kg33F7b2xAlkwSCcAEnA5nbpVb36/FNbKPmeHrQnk3pS+OykvIdHhLEgZZBq3Uk51AYO6kb/etkfCYshp5ZJnGMMxwds45b9aDnDOISXsjrIqRssasVGcgnPXtjB+9UQ8Wma3uJnSPTCucYKljkgY9D370wihtYW0Rqito04zvp7e1VLw+xlUNHGuBgAoxHI5HLsaDkPE4nikllxGiOE16shmONh+dbQQSQCMjnSu44OWA8KZm0vrCyHrqydx35b5rHM1zFOPIYrmaTLNnAYnIVQcYIAGTQehorFb8QSSQROfN9KyD6ZGA82n2rbQFFFFAUUUr4vMHUW6TJG3Ni+QueYGrkDtn7UGe/vkkm1JM8csDbQuCuog9OhyMjHrW+K0juAk95bp4/fHTpms/DYpLqT4y5Kk4CgKoAYjrsTkdj701oOAADA2FK7+9drg2kDxqxUNqZjv3AA3Y+gxTRjhSc4259q8/ceDdW728MXjAkmVvDJ8JsgAjG5YDoP7UFqQyNrBklddKuFiIiDA57b9Op61Wj+FGr200hDQ5VySwA1g9eY3xWa2iktLkztJPd4wqMzN4iqQcgryOMHbnyO9XpMl1YRCGSMYtWXOobfTzHQ5GN6B1b3QmkkjYBHV2AGfqAOM/1q50WRSrDINKbIxrxACL5i+dVYHO2EOc/enFAtkWPhcKFMyO2IkaVgAg6ZPQbferLG6Y6YbhwXbeNyNJkHU6elbWUMpU8jXnJYGs72V5LpoioBEhUO7L6f5JoPSUVVazGe3jlKNGWGSrDBFW0HCQoJYgAbkmkN5HLJdYa1ijklbEc6SHfp2wTjOx7U5ukkktpEiCF2GAJPp+9LOG8MmtbxWlVNCgldB8oPL36nnQM3eGxtsuQkUYxVmsaQxOkHvtSyY/rDiywje3tMPJ2L9B9udSkk+JuC/7qLl6mqXvFI3Lne/HUR9yY5VsjIPcUmuI5muPAlZVTQxVEZvm4IO+Md+Q/OtGvfOd+9cmEdzGI7mNZkByA3Q+hrBT1Cszq0aaZxT4VyxR22mBFjhcuPCWNsM2CDyHLO+ayu628DIset1Qllhjy67ndjy5cs0xhs7fRiyC20g/Eqgn+vOjwoLfSqamKnP1cz69znets5scV5zPZTjO9I8NiDstyrhlxgMFxqOlQT+a0xLqM5YbetYHuHfm2B2FRDDcNup2NYp9QryiIjsvOK2m64uI7aPxJW0pkAtjYZ71i4zAk1skpxiNgScgeX3PLvmi3CuktjceZWBAz1BqHDWaS3uOG3BzLACmT+JDyNehE7hnx35127wZk8NhDaSQRN5tbvnWfv/emlJ7Wwu1uIp5SoKkHDys7DbBx0pxVl1csojwNJZm5AdaIpRKDgEEHBB5iuSxFyrK2l15HFdii8PUS2pmOSTUd9qfLl/BW9jd2HitZH4iGUlnic4fJ5kN/us9tch3ZbdmWQfVDIMMPt1+1egrJe8Ot75R4yecfTIuzL7GotWLK5MUX7+f2widG2dSh7ry/Kp6SV1RsHHpzH2rNPBeWX7dTeQD96gxIo9R1rkLrIvjWsokUdV2K+46VhydLWfH9Ofv9Rg/L5QvWUo2VODQCWOBkk1IaboeUBZhzHRqi8ojHhQbk7M45n2rLHS23qZ7NlutxVx+5HlJgsf7V8H+FdzURPviGPLd23NZZZY4HCSFnmPKGMZc+/atEPDLm8Gb1vh4D+4iO5/matmPpq17xDH7nUZvueMf6oFyWuNNsrXdyDnCHyr/M1MbOwmW6+NvJg9wV06YxhVHb1rZBbxW0QjgjWNB0Aq2tkViPp1x46441VQ0762WNNQT6jmrInEkauORGag9ursW1MpPPB51YihFCjkBgVMbTXlvulSccWnN4sckKRRoQJCCXO5IGcDy77704pdfXC8N1yrboUlOp2L4y2w5Y327dqlcxoqm0lkmtkkmiMLsMlCc4qySRIkLyOqIOZY4AoFPGeKzWjeFbBFOMvLJ9K+g7mvOy3DxXIeVmEpGoTRroffuOordxTi9mboy2cIlnAwJZBlV9gevrVFlwW94k5mnJjRzkvJ9TewqAw4XxT5gE0Sy6gcTRD0zuvQ1kveKMxYqPg0b8K7yt/wBa9Dw/hdtw9fkplyMF23JrLxH9H7W8LSR/ImO+peRPqKaV41/RBZXU0AM9s8cChtOGUsGP/Jq9Vwy9N7b6pE8OVThl5j3B6ivJy29/wWYsy+RticakcdjTngfFOHKrRKgtZHOSpbyk+h6e1Fj+qbsyfCyeCheQjCgHHP1q6sHFPjFiEtnLpCZ1qFBJHcZ7dqkR4d8QspRknSFUxiYq2D0wRzGO9MaoshKLZTPIZHbfJULt0GKvoCoSRpKAHUMAQwyORHI1OigSm4v24milfMuQIk+nTkZZieeRyxyqvjVtdcVuY7e20+BHku5bYN2Pt/mncqs8TrG2hypCtjOD3pbbWzWS+NMy28cSktpbUZT1ZiRv6UHeHcCtbLDsPGmH42Gw9hTSsXD+IpfLjTolChmTOcA8v/K20BRRRQRdFdSrqGU8wRkGkPEf0Zily9kwib+BvpP+qf5GcZGT0pbecUe3uTEsBOgB2zzZOpX29aCnhstx8EbCZvBukBRXxqAHQ9s1Lhllcw3D+IzRIjZKoflyEjmAd/ffnQOExyziaJ2FtKmoqScgnB27Z603oCiiigKKKKAquaGK4jMcyK6Howqyigz3UUxhK2hRHbYueYHcetZLC2mg4fNBIzwkSMVceY6Sc5HOmdFAptJLtuHSzyXDatDaVdAChBOOnbFc4ZPPdhlnklBeMHYY08uuBg7nb0pvRQJuHWd4lxDPISwVWRzL9eOmD1GR13FM5raGeSN5Yw7R5056Zq6igKKKKAooooP/2Q=="/><div class="certificate-title"><div class="institution">MARKAZ QURAN KHAIRU UMMAH</div><h1>SERTIFIKAT KELULUSAN</h1><div class="subtitle">UJIAN KENAIKAN LEVEL IQRO’ JILID 6 KE PRA QURAN</div></div><img class="logo lpptka-logo" src="data:image/jpeg;base64,'+lpptkaLogoBase64.trim()+'"/></div><p>Diberikan dengan penuh penghargaan kepada:</p><div class="name">'+escapeHtml(student?.full_name||'Santri')+'</div><table class="identity">'+identityRows+'</table><div class="declaration">Telah mengikuti seluruh rangkaian ujian kenaikan level dan <b>DINYATAKAN LULUS</b> dari Iqro’ Jilid 6 ke Pra Quran.</div></div><div><div class="date">Ditetapkan pada, '+escapeHtml(examDate)+'</div><div class="signatures"><div class="sign">Pimpinan Markaz Quran Khairu Ummah<div class="signline"></div><div class="signsmall">Nama dan tanda tangan pimpinan</div></div></div></div></section><section class="page back"><h2>RINCIAN HASIL UJIAN</h2><div class="sub">Sertifikat Kelulusan · '+escapeHtml(student?.full_name||'Santri')+'</div><table class="scoretable"><thead><tr><th>Komponen Penilaian</th><th>Nilai</th><th>Predikat</th></tr></thead><tbody>'+rows+'</tbody></table><div class="average">Nilai Akhir: '+Number(exam.average_score).toFixed(2)+'</div><div class="result">Status Kelulusan: <b>LULUS</b></div><div class="date">Markaz Quran Khairu Ummah · '+escapeHtml(examDate)+'</div><div class="signatures"><div class="sign">Penguji<div class="signline"></div><div class="signsmall">Nama dan tanda tangan</div></div><div class="sign">Guru Kelas<div class="signline"></div><div class="signsmall">Nama dan tanda tangan</div></div></div></section><script>window.onload=()=>window.print()<\\/script></body></html>');w.document.close();
  }


  function printQiroatulPraTahfizhCertificate(exam){
    if(!exam?.passed){setError('Sertifikat hanya tersedia untuk santri yang lulus.');return;}
    const student=students.find(x=>x.id===exam.student_id),cl=classes.find(x=>x.id===exam.class_id),scores=exam.component_scores||{};
    const rows=qiroatulPraTahfizhComponents.map(c=>{const x=scores[c.key]||{};return '<tr><td>'+escapeHtml(c.label)+'</td><td>'+escapeHtml(x.score??'-')+'</td><td>'+escapeHtml(x.grade||iqroGradeFor(x.score))+'</td></tr>';}).join('');
    const birth=[student?.birth_place,student?.birth_date?new Date(student.birth_date+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):''].filter(Boolean).join(', ')||'-';
    const identityRows=[['Nama lengkap',student?.full_name||'Santri'],['Nomor santri',student?.student_number||student?.student_code||'-'],['Tempat, tanggal lahir',birth],['Jenis kelamin',student?.gender||'-'],['Kelompok kelas',cl?.name||'-'],['Alamat',student?.address||'-']].map(([k,v])=>'<tr><td>'+escapeHtml(k)+'</td><td>'+escapeHtml(v)+'</td></tr>').join('');
    const examDate=new Date(exam.exam_date+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
    const w=window.open('','_blank');if(!w){setError('Izinkan pop-up untuk mencetak sertifikat.');return;}
    w.document.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Sertifikat Kelulusan MQKU</title><style>@page{size:A4 landscape;margin:12mm}*{box-sizing:border-box}body{margin:0;font-family:Georgia,serif;color:#214b35}.page{min-height:180mm;border:7px double #b69a50;padding:22px 34px;position:relative;page-break-after:always;break-after:page}.page:last-child{page-break-after:auto;break-after:auto}.front{text-align:center;display:flex;flex-direction:column;justify-content:space-between}.certificate-header{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:2px auto 8px}.logo{width:82px;height:82px;object-fit:contain;flex:0 0 82px}.lpptka-logo{width:76px;height:82px;flex-basis:76px}.certificate-title{flex:1;min-width:0;text-align:center}.institution{font-size:17px;font-weight:bold;margin:0 0 5px;line-height:1.2}.certificate-title h1{font-size:25px;margin:0 0 5px;color:#174c35;line-height:1.15}.subtitle{font-size:11px;letter-spacing:.15px;line-height:1.25;margin:0}.front h1{font-size:25px;margin:0;color:#174c35}.name{font-size:27px;font-weight:bold;margin:12px 0;color:#174c35}.identity{width:78%;margin:10px auto 12px;border-collapse:collapse;text-align:left;font:13px Arial,sans-serif}.identity td{border:1px solid #c5d2c7;padding:7px 10px}.identity td:first-child{width:30%;font-weight:bold;background:#f0f5f0}.declaration{font-size:16px;line-height:1.6;margin:12px auto;max-width:85%}.signatures{display:flex;justify-content:center;gap:60px;margin:22px 5% 4px;font:13px Arial,sans-serif}.sign{width:42%;text-align:center}.signline{margin-top:52px;border-bottom:1px solid #45624f}.signsmall{font-size:11px;margin-top:5px;color:#536b5a}.back h2{text-align:center;font-size:23px;margin:7px 0}.back .sub{text-align:center;font-size:14px;margin:5px 0 20px}.scoretable{margin:18px auto;border-collapse:collapse;width:88%;font:14px Arial,sans-serif}.scoretable td,.scoretable th{border:1px solid #b8c9bb;padding:11px}.scoretable th{background:#edf4ee}.scoretable td:nth-child(2),.scoretable td:nth-child(3),.scoretable th:nth-child(2),.scoretable th:nth-child(3){text-align:center;width:16%}.average{text-align:center;font-size:23px;font-weight:bold;margin:26px 0 10px}.result{text-align:center;font-size:16px;margin:8px}.date{text-align:center;margin-top:25px;font-size:14px}.back .signatures{margin-top:35px;justify-content:space-around}.back .sign{width:38%}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><section class="page front"><div><div class="certificate-header"><img class="logo" src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCABuAG4DASIAAhEBAxEB/8QAGgAAAgMBAQAAAAAAAAAAAAAAAAUCAwQBBv/EADYQAAIBAwIEBAQCCgMAAAAAAAECAwAEERIhBTFBURMiYXEUIzKBQpEGFTNDUnKhscHRYtLx/8QAGQEBAAMBAQAAAAAAAAAAAAAAAAECBAMF/8QAJREBAAICAQMEAgMAAAAAAAAAAAECAxESBCFBBRMiMTJRYZGh/9oADAMBAAIRAxEAPwD2dFFFAUUUovuIeSVGcQRiTwjIr4dT3x23/Kg33F7b2xAlkwSCcAEnA5nbpVb36/FNbKPmeHrQnk3pS+OykvIdHhLEgZZBq3Uk51AYO6kb/etkfCYshp5ZJnGMMxwds45b9aDnDOISXsjrIqRssasVGcgnPXtjB+9UQ8Wma3uJnSPTCucYKljkgY9D370wihtYW0Rqito04zvp7e1VLw+xlUNHGuBgAoxHI5HLsaDkPE4nikllxGiOE16shmONh+dbQQSQCMjnSu44OWA8KZm0vrCyHrqydx35b5rHM1zFOPIYrmaTLNnAYnIVQcYIAGTQehorFb8QSSQROfN9KyD6ZGA82n2rbQFFFFAUUUr4vMHUW6TJG3Ni+QueYGrkDtn7UGe/vkkm1JM8csDbQuCuog9OhyMjHrW+K0juAk95bp4/fHTpms/DYpLqT4y5Kk4CgKoAYjrsTkdj701oOAADA2FK7+9drg2kDxqxUNqZjv3AA3Y+gxTRjhSc4259q8/ceDdW728MXjAkmVvDJ8JsgAjG5YDoP7UFqQyNrBklddKuFiIiDA57b9Op61Wj+FGr200hDQ5VySwA1g9eY3xWa2iktLkztJPd4wqMzN4iqQcgryOMHbnyO9XpMl1YRCGSMYtWXOobfTzHQ5GN6B1b3QmkkjYBHV2AGfqAOM/1q50WRSrDINKbIxrxACL5i+dVYHO2EOc/enFAtkWPhcKFMyO2IkaVgAg6ZPQbferLG6Y6YbhwXbeNyNJkHU6elbWUMpU8jXnJYGs72V5LpoioBEhUO7L6f5JoPSUVVazGe3jlKNGWGSrDBFW0HCQoJYgAbkmkN5HLJdYa1ijklbEc6SHfp2wTjOx7U5ukkktpEiCF2GAJPp+9LOG8MmtbxWlVNCgldB8oPL36nnQM3eGxtsuQkUYxVmsaQxOkHvtSyY/rDiywje3tMPJ2L9B9udSkk+JuC/7qLl6mqXvFI3Lne/HUR9yY5VsjIPcUmuI5muPAlZVTQxVEZvm4IO+Md+Q/OtGvfOd+9cmEdzGI7mNZkByA3Q+hrBT1Cszq0aaZxT4VyxR22mBFjhcuPCWNsM2CDyHLO+ayu628DIset1Qllhjy67ndjy5cs0xhs7fRiyC20g/Eqgn+vOjwoLfSqamKnP1cz69znets5scV5zPZTjO9I8NiDstyrhlxgMFxqOlQT+a0xLqM5YbetYHuHfm2B2FRDDcNup2NYp9QryiIjsvOK2m64uI7aPxJW0pkAtjYZ71i4zAk1skpxiNgScgeX3PLvmi3CuktjceZWBAz1BqHDWaS3uOG3BzLACmT+JDyNehE7hnx35127wZk8NhDaSQRN5tbvnWfv/emlJ7Wwu1uIp5SoKkHDys7DbBx0pxVl1csojwNJZm5AdaIpRKDgEEHBB5iuSxFyrK2l15HFdii8PUS2pmOSTUd9qfLl/BW9jd2HitZH4iGUlnic4fJ5kN/us9tch3ZbdmWQfVDIMMPt1+1egrJe8Ot75R4yecfTIuzL7GotWLK5MUX7+f2widG2dSh7ry/Kp6SV1RsHHpzH2rNPBeWX7dTeQD96gxIo9R1rkLrIvjWsokUdV2K+46VhydLWfH9Ofv9Rg/L5QvWUo2VODQCWOBkk1IaboeUBZhzHRqi8ojHhQbk7M45n2rLHS23qZ7NlutxVx+5HlJgsf7V8H+FdzURPviGPLd23NZZZY4HCSFnmPKGMZc+/atEPDLm8Gb1vh4D+4iO5/matmPpq17xDH7nUZvueMf6oFyWuNNsrXdyDnCHyr/M1MbOwmW6+NvJg9wV06YxhVHb1rZBbxW0QjgjWNB0Aq2tkViPp1x46441VQ0762WNNQT6jmrInEkauORGag9ursW1MpPPB51YihFCjkBgVMbTXlvulSccWnN4sckKRRoQJCCXO5IGcDy77704pdfXC8N1yrboUlOp2L4y2w5Y327dqlcxoqm0lkmtkkmiMLsMlCc4qySRIkLyOqIOZY4AoFPGeKzWjeFbBFOMvLJ9K+g7mvOy3DxXIeVmEpGoTRroffuOordxTi9mboy2cIlnAwJZBlV9gevrVFlwW94k5mnJjRzkvJ9TewqAw4XxT5gE0Sy6gcTRD0zuvQ1kveKMxYqPg0b8K7yt/wBa9Dw/hdtw9fkplyMF23JrLxH9H7W8LSR/ImO+peRPqKaV41/RBZXU0AM9s8cChtOGUsGP/Jq9Vwy9N7b6pE8OVThl5j3B6ivJy29/wWYsy+RticakcdjTngfFOHKrRKgtZHOSpbyk+h6e1Fj+qbsyfCyeCheQjCgHHP1q6sHFPjFiEtnLpCZ1qFBJHcZ7dqkR4d8QspRknSFUxiYq2D0wRzGO9MaoshKLZTPIZHbfJULt0GKvoCoSRpKAHUMAQwyORHI1OigSm4v24milfMuQIk+nTkZZieeRyxyqvjVtdcVuY7e20+BHku5bYN2Pt/mncqs8TrG2hypCtjOD3pbbWzWS+NMy28cSktpbUZT1ZiRv6UHeHcCtbLDsPGmH42Gw9hTSsXD+IpfLjTolChmTOcA8v/K20BRRRQRdFdSrqGU8wRkGkPEf0Zily9kwib+BvpP+qf5GcZGT0pbecUe3uTEsBOgB2zzZOpX29aCnhstx8EbCZvBukBRXxqAHQ9s1Lhllcw3D+IzRIjZKoflyEjmAd/ffnQOExyziaJ2FtKmoqScgnB27Z603oCiiigKKKKAquaGK4jMcyK6Howqyigz3UUxhK2hRHbYueYHcetZLC2mg4fNBIzwkSMVceY6Sc5HOmdFAptJLtuHSzyXDatDaVdAChBOOnbFc4ZPPdhlnklBeMHYY08uuBg7nb0pvRQJuHWd4lxDPISwVWRzL9eOmD1GR13FM5raGeSN5Yw7R5056Zq6igKKKKAooooP/2Q=="/><div class="certificate-title"><div class="institution">MARKAZ QURAN KHAIRU UMMAH</div><h1>SERTIFIKAT KELULUSAN</h1><div class="subtitle">UJIAN KENAIKAN LEVEL IQRO’ JILID 6 KE PRA QURAN</div></div><img class="logo lpptka-logo" src="data:image/jpeg;base64,'+lpptkaLogoBase64.trim()+'"/></div><p>Diberikan dengan penuh penghargaan kepada:</p><div class="name">'+escapeHtml(student?.full_name||'Santri')+'</div><table class="identity">'+identityRows+'</table><div class="declaration">Telah mengikuti seluruh rangkaian ujian kenaikan level dan <b>DINYATAKAN LULUS</b> dari Qiroatul Quran ke Pra Tahfizh.</div></div><div><div class="date">Ditetapkan pada, '+escapeHtml(examDate)+'</div><div class="signatures"><div class="sign">Pimpinan Markaz Quran Khairu Ummah<div class="signline"></div><div class="signsmall">Nama dan tanda tangan pimpinan</div></div></div></div></section><section class="page back"><h2>RINCIAN HASIL UJIAN</h2><div class="sub">Sertifikat Kelulusan · '+escapeHtml(student?.full_name||'Santri')+'</div><table class="scoretable"><thead><tr><th>Komponen Penilaian</th><th>Nilai</th><th>Predikat</th></tr></thead><tbody>'+rows+'</tbody></table><div class="average">Nilai Akhir: '+Number(exam.average_score).toFixed(2)+'</div><div class="result">Status Kelulusan: <b>LULUS</b></div><div class="date">Markaz Quran Khairu Ummah · '+escapeHtml(examDate)+'</div><div class="signatures"><div class="sign">Penguji<div class="signline"></div><div class="signsmall">Nama dan tanda tangan</div></div><div class="sign">Guru Kelas<div class="signline"></div><div class="signsmall">Nama dan tanda tangan</div></div></div></section><script>window.onload=()=>window.print()<\\/script></body></html>');w.document.close();
  }



  function printPraQuranToQiroatulCertificate(exam){
    if(!exam?.passed){setError('Sertifikat hanya tersedia untuk santri yang lulus.');return;}
    const student=students.find(x=>x.id===exam.student_id),cl=classes.find(x=>x.id===exam.class_id),scores=exam.component_scores||{};
    const rows=praQuranExamComponents.map(c=>{const x=scores[c.key]||{};return '<tr><td>'+escapeHtml(c.label)+'</td><td>'+escapeHtml(x.score??'-')+'</td><td>'+escapeHtml(x.grade||iqroGradeFor(x.score))+'</td></tr>';}).join('');
    const birth=[student?.birth_place,student?.birth_date?new Date(student.birth_date+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):''].filter(Boolean).join(', ')||'-';
    const identityRows=[['Nama lengkap',student?.full_name||'Santri'],['Nomor santri',student?.student_number||student?.student_code||'-'],['Tempat, tanggal lahir',birth],['Jenis kelamin',student?.gender||'-'],['Kelompok kelas',cl?.name||'-'],['Alamat',student?.address||'-']].map(([k,v])=>'<tr><td>'+escapeHtml(k)+'</td><td>'+escapeHtml(v)+'</td></tr>').join('');
    const examDate=new Date(exam.exam_date+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
    const w=window.open('','_blank');if(!w){setError('Izinkan pop-up untuk mencetak sertifikat.');return;}
    w.document.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Sertifikat Kelulusan MQKU</title><style>@page{size:A4 landscape;margin:12mm}*{box-sizing:border-box}body{margin:0;font-family:Georgia,serif;color:#214b35}.page{min-height:180mm;border:7px double #b69a50;padding:22px 34px;position:relative;page-break-after:always;break-after:page}.page:last-child{page-break-after:auto;break-after:auto}.front{text-align:center;display:flex;flex-direction:column;justify-content:space-between}.certificate-header{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:2px auto 8px}.logo{width:82px;height:82px;object-fit:contain;flex:0 0 82px}.lpptka-logo{width:76px;height:82px;flex-basis:76px}.certificate-title{flex:1;min-width:0;text-align:center}.institution{font-size:17px;font-weight:bold;margin:0 0 5px;line-height:1.2}.certificate-title h1{font-size:25px;margin:0 0 5px;color:#174c35;line-height:1.15}.subtitle{font-size:11px;letter-spacing:.15px;line-height:1.25;margin:0}.front h1{font-size:25px;margin:0;color:#174c35}.name{font-size:27px;font-weight:bold;margin:12px 0;color:#174c35}.identity{width:78%;margin:10px auto 12px;border-collapse:collapse;text-align:left;font:13px Arial,sans-serif}.identity td{border:1px solid #c5d2c7;padding:7px 10px}.identity td:first-child{width:30%;font-weight:bold;background:#f0f5f0}.declaration{font-size:16px;line-height:1.6;margin:12px auto;max-width:85%}.signatures{display:flex;justify-content:center;gap:60px;margin:22px 5% 4px;font:13px Arial,sans-serif}.sign{width:42%;text-align:center}.signline{margin-top:52px;border-bottom:1px solid #45624f}.signsmall{font-size:11px;margin-top:5px;color:#536b5a}.back h2{text-align:center;font-size:23px;margin:7px 0}.back .sub{text-align:center;font-size:14px;margin:5px 0 20px}.scoretable{margin:18px auto;border-collapse:collapse;width:88%;font:14px Arial,sans-serif}.scoretable td,.scoretable th{border:1px solid #b8c9bb;padding:11px}.scoretable th{background:#edf4ee}.scoretable td:nth-child(2),.scoretable td:nth-child(3),.scoretable th:nth-child(2),.scoretable th:nth-child(3){text-align:center;width:16%}.average{text-align:center;font-size:23px;font-weight:bold;margin:26px 0 10px}.result{text-align:center;font-size:16px;margin:8px}.date{text-align:center;margin-top:25px;font-size:14px}.back .signatures{margin-top:35px;justify-content:space-around}.back .sign{width:38%}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><section class="page front"><div><div class="certificate-header"><img class="logo" src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCABuAG4DASIAAhEBAxEB/8QAGgAAAgMBAQAAAAAAAAAAAAAAAAUCAwQBBv/EADYQAAIBAwIEBAQCCgMAAAAAAAECAwAEERIhBTFBURMiYXEUIzKBQpEGFTNDUnKhscHRYtLx/8QAGQEBAAMBAQAAAAAAAAAAAAAAAAECBAMF/8QAJREBAAICAQMEAgMAAAAAAAAAAAECAxESBCFBBRMiMTJRYZGh/9oADAMBAAIRAxEAPwD2dFFFAUUUovuIeSVGcQRiTwjIr4dT3x23/Kg33F7b2xAlkwSCcAEnA5nbpVb36/FNbKPmeHrQnk3pS+OykvIdHhLEgZZBq3Uk51AYO6kb/etkfCYshp5ZJnGMMxwds45b9aDnDOISXsjrIqRssasVGcgnPXtjB+9UQ8Wma3uJnSPTCucYKljkgY9D370wihtYW0Rqito04zvp7e1VLw+xlUNHGuBgAoxHI5HLsaDkPE4nikllxGiOE16shmONh+dbQQSQCMjnSu44OWA8KZm0vrCyHrqydx35b5rHM1zFOPIYrmaTLNnAYnIVQcYIAGTQehorFb8QSSQROfN9KyD6ZGA82n2rbQFFFFAUUUr4vMHUW6TJG3Ni+QueYGrkDtn7UGe/vkkm1JM8csDbQuCuog9OhyMjHrW+K0juAk95bp4/fHTpms/DYpLqT4y5Kk4CgKoAYjrsTkdj701oOAADA2FK7+9drg2kDxqxUNqZjv3AA3Y+gxTRjhSc4259q8/ceDdW728MXjAkmVvDJ8JsgAjG5YDoP7UFqQyNrBklddKuFiIiDA57b9Op61Wj+FGr200hDQ5VySwA1g9eY3xWa2iktLkztJPd4wqMzN4iqQcgryOMHbnyO9XpMl1YRCGSMYtWXOobfTzHQ5GN6B1b3QmkkjYBHV2AGfqAOM/1q50WRSrDINKbIxrxACL5i+dVYHO2EOc/enFAtkWPhcKFMyO2IkaVgAg6ZPQbferLG6Y6YbhwXbeNyNJkHU6elbWUMpU8jXnJYGs72V5LpoioBEhUO7L6f5JoPSUVVazGe3jlKNGWGSrDBFW0HCQoJYgAbkmkN5HLJdYa1ijklbEc6SHfp2wTjOx7U5ukkktpEiCF2GAJPp+9LOG8MmtbxWlVNCgldB8oPL36nnQM3eGxtsuQkUYxVmsaQxOkHvtSyY/rDiywje3tMPJ2L9B9udSkk+JuC/7qLl6mqXvFI3Lne/HUR9yY5VsjIPcUmuI5muPAlZVTQxVEZvm4IO+Md+Q/OtGvfOd+9cmEdzGI7mNZkByA3Q+hrBT1Cszq0aaZxT4VyxR22mBFjhcuPCWNsM2CDyHLO+ayu628DIset1Qllhjy67ndjy5cs0xhs7fRiyC20g/Eqgn+vOjwoLfSqamKnP1cz69znets5scV5zPZTjO9I8NiDstyrhlxgMFxqOlQT+a0xLqM5YbetYHuHfm2B2FRDDcNup2NYp9QryiIjsvOK2m64uI7aPxJW0pkAtjYZ71i4zAk1skpxiNgScgeX3PLvmi3CuktjceZWBAz1BqHDWaS3uOG3BzLACmT+JDyNehE7hnx35127wZk8NhDaSQRN5tbvnWfv/emlJ7Wwu1uIp5SoKkHDys7DbBx0pxVl1csojwNJZm5AdaIpRKDgEEHBB5iuSxFyrK2l15HFdii8PUS2pmOSTUd9qfLl/BW9jd2HitZH4iGUlnic4fJ5kN/us9tch3ZbdmWQfVDIMMPt1+1egrJe8Ot75R4yecfTIuzL7GotWLK5MUX7+f2widG2dSh7ry/Kp6SV1RsHHpzH2rNPBeWX7dTeQD96gxIo9R1rkLrIvjWsokUdV2K+46VhydLWfH9Ofv9Rg/L5QvWUo2VODQCWOBkk1IaboeUBZhzHRqi8ojHhQbk7M45n2rLHS23qZ7NlutxVx+5HlJgsf7V8H+FdzURPviGPLd23NZZZY4HCSFnmPKGMZc+/atEPDLm8Gb1vh4D+4iO5/matmPpq17xDH7nUZvueMf6oFyWuNNsrXdyDnCHyr/M1MbOwmW6+NvJg9wV06YxhVHb1rZBbxW0QjgjWNB0Aq2tkViPp1x46441VQ0762WNNQT6jmrInEkauORGag9ursW1MpPPB51YihFCjkBgVMbTXlvulSccWnN4sckKRRoQJCCXO5IGcDy77704pdfXC8N1yrboUlOp2L4y2w5Y327dqlcxoqm0lkmtkkmiMLsMlCc4qySRIkLyOqIOZY4AoFPGeKzWjeFbBFOMvLJ9K+g7mvOy3DxXIeVmEpGoTRroffuOordxTi9mboy2cIlnAwJZBlV9gevrVFlwW94k5mnJjRzkvJ9TewqAw4XxT5gE0Sy6gcTRD0zuvQ1kveKMxYqPg0b8K7yt/wBa9Dw/hdtw9fkplyMF23JrLxH9H7W8LSR/ImO+peRPqKaV41/RBZXU0AM9s8cChtOGUsGP/Jq9Vwy9N7b6pE8OVThl5j3B6ivJy29/wWYsy+RticakcdjTngfFOHKrRKgtZHOSpbyk+h6e1Fj+qbsyfCyeCheQjCgHHP1q6sHFPjFiEtnLpCZ1qFBJHcZ7dqkR4d8QspRknSFUxiYq2D0wRzGO9MaoshKLZTPIZHbfJULt0GKvoCoSRpKAHUMAQwyORHI1OigSm4v24milfMuQIk+nTkZZieeRyxyqvjVtdcVuY7e20+BHku5bYN2Pt/mncqs8TrG2hypCtjOD3pbbWzWS+NMy28cSktpbUZT1ZiRv6UHeHcCtbLDsPGmH42Gw9hTSsXD+IpfLjTolChmTOcA8v/K20BRRRQRdFdSrqGU8wRkGkPEf0Zily9kwib+BvpP+qf5GcZGT0pbecUe3uTEsBOgB2zzZOpX29aCnhstx8EbCZvBukBRXxqAHQ9s1Lhllcw3D+IzRIjZKoflyEjmAd/ffnQOExyziaJ2FtKmoqScgnB27Z603oCiiigKKKKAquaGK4jMcyK6Howqyigz3UUxhK2hRHbYueYHcetZLC2mg4fNBIzwkSMVceY6Sc5HOmdFAptJLtuHSzyXDatDaVdAChBOOnbFc4ZPPdhlnklBeMHYY08uuBg7nb0pvRQJuHWd4lxDPISwVWRzL9eOmD1GR13FM5raGeSN5Yw7R5056Zq6igKKKKAooooP/2Q=="/><div class="certificate-title"><div class="institution">MARKAZ QURAN KHAIRU UMMAH</div><h1>SERTIFIKAT KELULUSAN</h1><div class="subtitle">UJIAN KENAIKAN LEVEL PRA QURAN KE QIROATUL QURAN</div></div><img class="logo lpptka-logo" src="data:image/jpeg;base64,'+lpptkaLogoBase64.trim()+'"/></div><p>Diberikan dengan penuh penghargaan kepada:</p><div class="name">'+escapeHtml(student?.full_name||'Santri')+'</div><table class="identity">'+identityRows+'</table><div class="declaration">Telah mengikuti seluruh rangkaian ujian kenaikan level dan <b>DINYATAKAN LULUS</b> dari Pra Quran ke Qiroatul Quran.</div></div><div><div class="date">Ditetapkan pada, '+escapeHtml(examDate)+'</div><div class="signatures"><div class="sign">Pimpinan Markaz Quran Khairu Ummah<div class="signline"></div><div class="signsmall">Nama dan tanda tangan pimpinan</div></div></div></div></section><section class="page back"><h2>RINCIAN HASIL UJIAN</h2><div class="sub">Sertifikat Kelulusan · '+escapeHtml(student?.full_name||'Santri')+'</div><table class="scoretable"><thead><tr><th>Komponen Penilaian</th><th>Nilai</th><th>Predikat</th></tr></thead><tbody>'+rows+'</tbody></table><div class="average">Nilai Akhir: '+Number(exam.average_score).toFixed(2)+'</div><div class="result">Status Kelulusan: <b>LULUS</b></div><div class="date">Markaz Quran Khairu Ummah · '+escapeHtml(examDate)+'</div><div class="signatures"><div class="sign">Penguji<div class="signline"></div><div class="signsmall">Nama dan tanda tangan</div></div><div class="sign">Guru Kelas<div class="signline"></div><div class="signsmall">Nama dan tanda tangan</div></div></div></section><script>window.onload=()=>window.print()<\\/script></body></html>');w.document.close();
  }



  function downloadPraQuranToQiroatulCertificate(exam){printPraQuranToQiroatulCertificate(exam);}
  function sharePraQuranToQiroatulCertificate(exam){printPraQuranToQiroatulCertificate(exam);}
  function downloadIqroExamCertificate(exam){printIqroExamCertificate(exam);}
  function shareIqroExamCertificate(exam){printIqroExamCertificate(exam);}
  function downloadQiroatulPraTahfizhCertificate(exam){printQiroatulPraTahfizhCertificate(exam);}
  function shareQiroatulPraTahfizhCertificate(exam){printQiroatulPraTahfizhCertificate(exam);}

  async function loadSemesterExamSchedule(){
    if(!examClassId||!activePeriod?.id)return;
    const currentExamPeriodId=activePeriod.id;
    const {data,error:e}=await supabase.from('academic_semester_exam_days').select('*').eq('institution_id',institutionId).eq('class_id',examClassId).eq('period_id',currentExamPeriodId);
    if(e){setError('Jadwal ujian gagal dimuat: '+e.message);return;}
    const next={'1':'','2':'','3':''},plans={'1':[],'2':[],'3':[]};(data||[]).forEach(r=>{next[String(r.exam_day)]=r.exam_date;const ids=r.curriculum_item_ids||[];plans[String(r.exam_day)]=examSubjectNames.filter(name=>examMaterialItems.some(item=>ids.includes(item.id)&&(item.subject==='Doa & Adab'?'Doa Harian':item.subject)===name));});
    setExamDates(next);setExamScheduleRows(data||[]);setExamSubjectPlans(plans);setExamSubjects(plans[String(examDay)]||[]);setExamScheduleClassIds([examClassId]);setExamScheduleLoaded(true);
  }

  async function saveSemesterExamSchedule(){
    if(isTeacher){setError('Hanya admin yang dapat mengatur tanggal ujian.');return;}
    if(!examClassId||!activePeriod?.id){setError('Pilih kelas dan pastikan Admin telah mengaktifkan periode.');return;}
    const targetClassIds=[...new Set([examClassId,...examScheduleClassIds])];
    const plans={...examSubjectPlans,[String(examDay)]:examSubjects};
    if([1,2,3].some(d=>(plans[String(d)]||[]).length<1)){setError('Admin wajib menetapkan minimal 1 kelompok materi untuk setiap hari ujian.');return;}
    if([1,2,3].some(d=>(plans[String(d)]||[]).length>2)){setError('Maksimal 2 kelompok materi untuk setiap hari ujian.');return;}
    const allChosen=[1,2,3].flatMap(d=>plans[String(d)]||[]);if(new Set(allChosen).size!==allChosen.length){setError('Satu kelompok materi tidak boleh digunakan pada lebih dari satu hari.');return;}
    const dates=[examDates['1'],examDates['2'],examDates['3']];
    if(dates.some(x=>!x)){setError('Lengkapi tanggal untuk Hari 1, Hari 2, dan Hari 3.');return;}
    if(new Set(dates).size!==3){setError('Tanggal Hari 1, 2, dan 3 harus berbeda.');return;}
    const period=activePeriod;
    if((period?.start_date&&dates.some(d=>d<period.start_date))||(period?.end_date&&dates.some(d=>d>period.end_date))){setError('Jadwal belum disimpan. Tanggal ujian harus berada dalam periode '+(period?.name||'yang dipilih')+' ('+(period?.start_date||'-')+' s.d. '+(period?.end_date||'-')+'). Periksa tanggal atau pilih periode yang sesuai.');return;}
    setBusy(true);setError('');setNotice('');
    const userId=(await supabase.auth.getUser()).data.user?.id||null;
    const payload=targetClassIds.flatMap(class_id=>dates.map((exam_date,i)=>({institution_id:institutionId,class_id,period_id:activePeriod.id,exam_day:i+1,exam_date,curriculum_item_ids:examMaterialItems.filter(item=>(plans[String(i+1)]||[]).includes(item.subject==='Doa & Adab'?'Doa Harian':item.subject)).map(item=>item.id),created_by:userId,updated_by:userId,updated_at:new Date().toISOString()})));
    const {error:e}=await supabase.from('academic_semester_exam_days').upsert(payload,{onConflict:'institution_id,class_id,period_id,exam_day'});
    if(e){setError('Jadwal ujian gagal disimpan: '+e.message);setBusy(false);return;}
    setExamSubjectPlans(plans);setNotice('Jadwal tanggal dan materi ujian berhasil diterapkan pada '+targetClassIds.length+' kelas.');await loadSemesterExamSchedule();setBusy(false);
  }

  async function loadSemesterExamRows(){
    if(!examClassId||!activePeriod?.id){setError('Pilih kelas dan pastikan Admin telah mengaktifkan periode.');return;}
    setBusy(true);setError('');
    const {data,error:e}=await supabase.from('academic_semester_exam_scores').select('*').eq('institution_id',institutionId).eq('class_id',examClassId).eq('period_id',activePeriod.id);
    if(e){setError('Data ujian semester gagal dimuat: '+e.message);setBusy(false);return;}
    const scoreMap={},statusMap={},makeupMap={},noteMap={};
    (data||[]).forEach(r=>{const k=r.student_id+':'+r.curriculum_item_id;scoreMap[k]=r.score===null?'':String(r.score);statusMap[k]=r.attendance_status;makeupMap[k]=r.attendance_status==='makeup_completed';noteMap[k]=r.teacher_note||'';});
    setExamSavedRows(data||[]);setExamScores(scoreMap);setExamStatuses(statusMap);setExamMakeups(makeupMap);setExamNotes(noteMap);setExamLoaded(true);setBusy(false);
  }

  async function saveSemesterExamDay(){
    if(!examClassId||!activePeriod?.id||!examDayItems.length){setError('Pilih kelas, pastikan periode aktif tersedia, dan pilih materi ujian hari ini.');return;}
    if(examSubjects.length>2){setError('Maksimal hanya 2 kelompok materi untuk setiap hari ujian.');return;}
    setBusy(true);setError('');setNotice('');
    const userId=(await supabase.auth.getUser()).data.user?.id||null;
    const {data:existingRows,error:existingError}=await supabase.from('academic_semester_exam_scores').select('*').eq('institution_id',institutionId).eq('class_id',examClassId).eq('period_id',activePeriod.id);
    if(existingError){setError('Riwayat nilai tidak dapat diperiksa: '+existingError.message);setBusy(false);return;}
    const payload=[];
    for(const student of examClassStudents){
      for(const item of examDayItems){
        const key=student.id+':'+item.id;
        const raw=examScores[key];
        const score=raw===''||raw===undefined||raw===null?null:Number(raw);
        const isMakeup=!!examMakeups[key];
        const status=score===null?'pending':(isMakeup?'makeup_completed':'present');
        if(score!==null&&(!Number.isFinite(score)||score<0||score>100)){setError('Nilai '+student.full_name+' untuk '+item.item_title+' harus 0–100.');setBusy(false);return;}
        if(isMakeup&&score===null){setError('Nilai ujian susulan '+student.full_name+' untuk '+item.item_title+' belum diisi.');setBusy(false);return;}
        const previous=(existingRows||[]).find(r=>r.student_id===student.id&&r.curriculum_item_id===item.id);
        if(previous&&previous.exam_day&&Number(previous.exam_day)!==Number(examDay)){setError('Materi '+item.item_title+' untuk '+student.full_name+' sudah dijadwalkan pada Hari '+previous.exam_day+'. Periksa jadwal sebelumnya sebelum memindahkannya.');setBusy(false);return;}
        payload.push({institution_id:institutionId,student_id:student.id,class_id:examClassId,period_id:activePeriod.id,curriculum_item_id:item.id,subject:item.subject==='Doa & Adab'?'Doa Harian':item.subject,exam_day:Number(examDay),assessment_date:isMakeup?new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10):(examDates[String(examDay)]||new Date().toISOString().slice(0,10)),score,attendance_status:status,teacher_note:examNotes[key]||null,recorded_by:userId,updated_at:new Date().toISOString()});
      }
    }
    const {error:e}=await supabase.from('academic_semester_exam_scores').upsert(payload,{onConflict:'institution_id,student_id,period_id,curriculum_item_id'});
    if(e){setError('Nilai ujian semester gagal disimpan: '+e.message);setBusy(false);return;}
    setNotice('Penilaian Hari '+examDay+' berhasil disimpan untuk seluruh santri di kelas ini.');await loadSemesterExamRows();setBusy(false);
  }

  async function saveEvaluation(event) {
    event.preventDefault();
    if(!evalForm.student_id||!activePeriod?.id){setError('Pilih santri dan pastikan Admin telah mengaktifkan periode akademik.');return;}
    const currentEvalPeriodId=activePeriod.id;
    if(!requiredSubjects.length||allowedRubrics.length!==requiredSubjects.length){setError('Rubrik semua materi wajib belum tersedia. Hubungi admin.');return;}
    for(const subject of requiredSubjects){
      const rubric=allowedRubrics.find(r=>r.title===subject);
      const cs=criteria.filter(c=>c.rubric_id===rubric?.id);
      if(!rubric||!cs.length){setError('Rubrik atau kriteria penilaian '+subject+' belum tersedia. Hubungi admin.');return;}
      for(const criterion of cs){
        const rawScore=subjectScores[rubric.id]?.[criterion.id];
        if(rawScore===undefined||rawScore===null||String(rawScore).trim()===''){
          setError('Lengkapi nilai '+criterion.name+' pada materi '+subject+'. Nilai tidak boleh terisi otomatis.');
          return;
        }
        const score=Number(rawScore);
        if(!Number.isFinite(score)||score<0||score>100){
          setError('Nilai '+criterion.name+' pada materi '+subject+' harus berupa angka 0–100.');
          return;
        }
      }
      if(subject==='Bacaan Iqra'){
        const p=subjectProgress[rubric.id]||{};
        if(!p.iqra_start_date||!p.iqra_end_date||!p.iqra_jilid_start||!p.iqra_jilid_end||!p.iqra_page_start||!p.iqra_page_end){setError('Lengkapi seluruh data perkembangan Bacaan Iqra.');return;}
        if(p.iqra_end_date<p.iqra_start_date||Number(p.iqra_jilid_end)*10000+Number(p.iqra_page_end)<Number(p.iqra_jilid_start)*10000+Number(p.iqra_page_start)){setError('Periksa kembali tanggal dan capaian awal/akhir Iqra.');return;}
      }
    }
    const student=students.find(x=>x.id===evalForm.student_id);
    if(!student){setError('Data santri tidak ditemukan. Muat ulang halaman lalu coba kembali.');return;}
    setBusy(true);setError('');setNotice('');
    try {
      const userResult=await supabase.auth.getUser();
      if(userResult.error||!userResult.data.user?.id)throw new Error('Sesi login tidak valid. Silakan login kembali.');
      const userId=userResult.data.user.id;
      const rows=requiredSubjects.map(subject=>{
        const rubric=allowedRubrics.find(r=>r.title===subject);
        const p=subjectProgress[rubric.id]||{}, n=subjectNotes[rubric.id]||{};
        const cs=criteria.filter(c=>c.rubric_id===rubric.id);
        return {
          evaluation:{
            institution_id:institutionId,student_id:evalForm.student_id,period_id:currentEvalPeriodId,
            class_id:student.class_id||null,rubric_id:rubric.id,assessment_date:evalForm.assessment_date,
            iqra_jilid:p.iqra_jilid_end?Number(p.iqra_jilid_end):null,
            iqra_jilid_start:p.iqra_jilid_start?Number(p.iqra_jilid_start):null,
            iqra_jilid_end:p.iqra_jilid_end?Number(p.iqra_jilid_end):null,
            iqra_start_date:p.iqra_start_date||null,iqra_end_date:p.iqra_end_date||null,
            iqra_page_start:p.iqra_page_start?Number(p.iqra_page_start):null,
            iqra_page_end:p.iqra_page_end?Number(p.iqra_page_end):null,
            memorization_target:p.memorization_target||null,memorization_progress:p.memorization_progress||null,
            meetings_total:0,meetings_present:0,meetings_excused:0,meetings_sick:0,meetings_absent:0,
            teacher_note:n.teacher_note||null,strengths:n.strengths||null,
            improvement_note:n.improvement_note||null,next_target:n.next_target||null,created_by:userId
          },
          scores:cs.map(c=>({criterion_id:c.id,score:Number(subjectScores[rubric.id][c.id]),note:null})),
          items:(subjectItems[rubric.id]||[]).map(curriculum_item_id=>({curriculum_item_id,completion_status:'taught'}))
        };
      });
      const {data,error:saveError}=await supabase.rpc('save_academic_evaluations_atomic',{
        p_institution_id:institutionId,p_rows:rows
      });
      if(saveError)throw saveError;
      const savedCount=Number(data?.saved||0);
      if(savedCount!==requiredSubjects.length)throw new Error('Jumlah materi yang dikonfirmasi tersimpan tidak sesuai. Silakan periksa kembali sebelum mengulangi penyimpanan.');
      setNotice('Semua materi wajib berhasil disimpan sekaligus.');
      setEditingEvaluation(null);setSubjectScores({});setSubjectItems({});setSubjectProgress({});setSubjectNotes({});
      setEvalForm({student_id:'',period_id:periods.find(p=>p.active)?.id||'',rubric_id:'',iqra_jilid_start:'',iqra_jilid_end:'',iqra_start_date:'',iqra_end_date:'',iqra_page_start:'',iqra_page_end:'',memorization_target:'',memorization_progress:'',assessment_date:new Date().toISOString().slice(0,10)});
      await loadAll();
    } catch (err) {
      setError('Penilaian gagal disimpan: '+(err?.message||String(err)));
    } finally {
      setBusy(false);
    }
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

  function studentExportValue(value) {
    return String(value ?? '').replace(/\r?\n/g, ' ').trim();
  }

  function exportStudentsCsv() {
    const headers = ['Nama santri','Nomor induk','Tanggal bergabung','Tempat lahir','Tanggal lahir','Jenjang','Kelas','Jenis kelamin','Nama ayah','WhatsApp ayah','Nama ibu','WhatsApp ibu','Alamat','Status','Catatan / Alasan Off-Cuti'];
    const rows = visibleStudents.map(s => [
      s.full_name, s.student_number || s.student_code, s.joined_date, s.birth_place, s.birth_date,
      s.level || classes.find(c => c.id === s.class_id)?.level, classes.find(c => c.id === s.class_id)?.name,
      s.gender === 'L' ? 'Laki-laki' : s.gender === 'P' ? 'Perempuan' : s.gender,
      s.father_name, s.father_whatsapp, s.mother_name, s.mother_whatsapp, s.address,
      s.active === false ? 'Off / Cuti' : 'Aktif', s.off_reason
    ]);
    const csvCell = value => '"' + studentExportValue(value).replace(/"/g, '""') + '"';
    const csv = '\uFEFF' + [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'data-santri-akademik-mqku.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setNotice('Data ' + visibleStudents.length + ' santri berhasil diekspor ke CSV yang dapat dibuka di Excel.');
  }

  function downloadStudentImportTemplate(){
    const h=['Nama santri','Tanggal bergabung','Tempat lahir','Tanggal lahir','Jenjang','Kelas','Jenis kelamin','Nama ayah','WhatsApp ayah','Nama ibu','WhatsApp ibu','Alamat'];
    const sample=['Nama lengkap santri','2026-12-01','','','Iqro','Nama kelas','Laki-laki','','','','',''];
    const csv='\uFEFF'+[h,sample].map(r=>r.map(v=>'\"'+String(v).replace(/\"/g,'\"\"')+'\"').join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download='template-impor-santri-mqku.csv';a.click();URL.revokeObjectURL(url);
  }
  async function previewStudentImport(file){
    if(!file)return;setStudentImportBusy(true);setError('');
    try{const text=(await file.text()).replace(/^\uFEFF/,'');const lines=text.split(/\r?\n/).filter(x=>x.trim());const parse=line=>{const out=[];let v='',q=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='\"'&&q&&line[i+1]==='\"'){v+='\"';i++;}else if(ch==='\"')q=!q;else if(ch===','&&!q){out.push(v);v='';}else v+=ch;}out.push(v);return out;};
      if(lines.length<2)throw Error('File belum memiliki baris data.');const heads=parse(lines[0]).map(x=>x.trim().toLowerCase());const required=['nama santri','tanggal bergabung','jenjang','kelas','jenis kelamin'];const missing=required.filter(x=>!heads.includes(x));if(missing.length)throw Error('Kolom wajib hilang: '+missing.join(', '));
      const rows=lines.slice(1).map((line,i)=>{const vals=parse(line);const get=k=>String(vals[heads.indexOf(k)]||'').trim();const x={row:i+2,name:get('nama santri'),joined:get('tanggal bergabung'),birthPlace:get('tempat lahir'),birthDate:get('tanggal lahir'),level:get('jenjang'),className:get('kelas'),gender:get('jenis kelamin'),father:get('nama ayah'),fatherWa:get('whatsapp ayah').replace(/[ .()-]/g,''),mother:get('nama ibu'),motherWa:get('whatsapp ibu').replace(/[ .()-]/g,''),address:get('alamat')};x.errors=[];if(!x.name)x.errors.push('Nama wajib');if(!/^\d{4}-\d{2}-\d{2}$/.test(x.joined))x.errors.push('Tanggal bergabung harus YYYY-MM-DD');if(x.birthDate&&!/^\d{4}-\d{2}-\d{2}$/.test(x.birthDate))x.errors.push('Tanggal lahir tidak valid');if(!LEVELS.includes(x.level))x.errors.push('Jenjang tidak valid');x.gender=['L','Laki-laki'].includes(x.gender)?'L':['P','Perempuan'].includes(x.gender)?'P':'';if(!x.gender)x.errors.push('Jenis kelamin tidak valid');const cl=classes.find(z=>z.name.toLowerCase()===x.className.toLowerCase()&&z.level===x.level&&z.gender===x.gender&&z.active!==false);if(!cl)x.errors.push('Kelas aktif tidak cocok');else x.classId=cl.id;for(const p of [x.fatherWa,x.motherWa])if(p&&!/^\+?\d{8,15}$/.test(p))x.errors.push('Nomor WhatsApp tidak valid');if(students.some(s=>s.full_name.toLowerCase()===x.name.toLowerCase()))x.errors.push('Nama sudah terdaftar');x.valid=x.errors.length===0;return x;});
      setStudentImportPreview(rows);setStudentImportName(file.name);setNotice('Pratinjau: '+rows.filter(x=>x.valid).length+' valid, '+rows.filter(x=>!x.valid).length+' perlu diperbaiki.');
    }catch(e){setStudentImportPreview([]);setError('File impor gagal dibaca: '+e.message);}finally{setStudentImportBusy(false);}
  }
  async function saveStudentImport(){const rows=studentImportPreview.filter(x=>x.valid);if(!rows.length)return;if(!window.confirm('Impor '+rows.length+' santri valid? Nomor induk akan dibuat otomatis.'))return;setStudentImportBusy(true);let ok=0;const failed=[];for(const x of rows){try{const {data:n,error:e}=await supabase.rpc('create_academic_student',{p_institution_id:institutionId,p_full_name:x.name,p_gender:x.gender,p_level:x.level,p_entry_year:Number(x.joined.slice(0,4)),p_birth_place:x.birthPlace||null,p_birth_date:x.birthDate||null,p_address:x.address||null,p_father_name:x.father||null,p_father_whatsapp:x.fatherWa||null,p_mother_name:x.mother||null,p_mother_whatsapp:x.motherWa||null,p_class_id:x.classId});if(e)throw e;const {error:de}=await supabase.from('academic_students').update({joined_date:x.joined}).eq('institution_id',institutionId).eq('student_number',n);if(de)throw de;ok++;}catch(e){failed.push('Baris '+x.row+' '+x.name+': '+e.message);}}setStudentImportPreview([]);setStudentImportName('');setNotice('Impor selesai: '+ok+' berhasil, '+failed.length+' gagal. '+failed.join(' | '));await loadAll();setStudentImportBusy(false);}
  function exportMuhaffizhCsv() {
    const eligible = students.filter(s => {
      const classRow = classes.find(c => c.id === s.class_id);
      const level = String(s.level || classRow?.level || '').toLowerCase().replace(/[^a-z]/g, '');
      return level === 'pratahfizh' || level === 'tahfizh' || level === 'tahfiz';
    });
    const headers = ['ID Akademik','ID Lembaga Akademik','Kode/Nomor Santri','Nama Santri','Tempat Lahir','Tanggal Lahir','Jenis Kelamin','Status','Tanggal Bergabung','Level Akademik','ID Kelas Akademik','Nama Kelas Akademik','Catatan Status'];
    const rows = eligible.map(s => {
      const classRow = classes.find(c => c.id === s.class_id);
      const level = s.level || classRow?.level || '';
      const reason = String(s.off_reason || '');
      const status = s.active === false
        ? (reason.toLowerCase().includes('cuti') ? 'cuti' : 'tidak_aktif')
        : 'aktif';
      return [
        s.id, s.institution_id, s.student_number || s.student_code, s.full_name,
        s.birth_place, s.birth_date, s.gender === 'L' ? 'Laki-laki' : s.gender === 'P' ? 'Perempuan' : '',
        status, s.joined_date, level, s.class_id, classRow?.name || '', reason
      ];
    });
    const csvCell = value => '"' + studentExportValue(value).replace(/"/g, '""') + '"';
    const csv = '\uFEFF' + [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mqku-akademik-ke-muhaffizh.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    const missingIdentity = eligible.filter(s => !(s.student_number || s.student_code)).length;
    setNotice('Ekspor Muhaffizh selesai: ' + eligible.length + ' santri Pra Tahfizh/Tahfizh. ' + (missingIdentity ? missingIdentity + ' data belum memiliki nomor induk dan perlu dilengkapi.' : 'Nomor induk tersedia untuk semua data.'));
  }

  function printStudentList() {
    const rows = visibleStudents.map((s, i) => {
      const values = [
        i + 1, s.full_name, s.student_number || s.student_code || '-',
        s.joined_date ? new Date(s.joined_date + 'T00:00:00').toLocaleDateString('id-ID') : '-',
        [s.birth_place, s.birth_date ? new Date(s.birth_date + 'T00:00:00').toLocaleDateString('id-ID') : ''].filter(Boolean).join(', ') || '-',
        s.level || classes.find(c => c.id === s.class_id)?.level || '-',
        classes.find(c => c.id === s.class_id)?.name || '-',
        s.gender === 'L' ? 'Laki-laki' : s.gender === 'P' ? 'Perempuan' : s.gender || '-',
        s.father_name || '-', s.father_whatsapp || '-', s.mother_name || '-', s.mother_whatsapp || '-',
        s.address || '-', s.active === false ? 'Off / Cuti' : 'Aktif', s.off_reason || '-'
      ];
      return '<tr>' + values.map(value => '<td>' + escapeHtml(value) + '</td>').join('') + '</tr>';
    }).join('');
    const popup = window.open('', '_blank');
    if (!popup) { setError('Jendela cetak diblokir browser. Izinkan pop-up untuk aplikasi ini, lalu coba lagi.'); return; }
    popup.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Data Santri Akademik MQKU</title><style>
      @page{size:landscape;margin:12mm}body{font-family:Arial,sans-serif;color:#203c2c;margin:0}h1{font-size:18px;text-align:center;margin:0 0 4px}p{text-align:center;font-size:11px;margin:0 0 14px}table{width:100%;border-collapse:collapse;font-size:9px}th,td{border:1px solid #9eafa3;padding:5px;text-align:left;vertical-align:top}th{background:#e8f0eb}tr{break-inside:avoid} @media screen{body{padding:18px}}
      </style></head><body><h1>MARKAZ QURAN KHAIRU UMMAH</h1><h1>DATA SANTRI AKADEMIK</h1><p>Menampilkan ${visibleStudents.length} dari ${students.length} santri · Dicetak ${new Date().toLocaleString('id-ID')}</p><table><thead><tr>${['No','Nama santri','Nomor induk','Tanggal bergabung','Tempat, tanggal lahir','Jenjang','Kelas','Gender','Nama ayah','WA ayah','Nama ibu','WA ibu','Alamat','Status','Catatan / Alasan Off-Cuti'].map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print()<\/script></body></html>`);
    popup.document.close();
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


  async function printIqroSemesterReport(item,action='print'){
    const student=students.find(s=>s.id===item.student_id);
    const period=periods.find(p=>p.id===item.period_id);
    if(!student||!period){setError('Data santri atau periode rapor tidak ditemukan.');return;}
    setBusy(true);setError('');setNotice('');
    try{
      const reportClass=classes.find(c=>c.id===student.class_id);
      const {data:historyRows,error:historyError}=await supabase.from('academic_student_class_history')
        .select('id,from_class_id,to_class_id,from_class_name,to_class_name,from_level,to_level,effective_date,movement_type')
        .eq('institution_id',institutionId).eq('student_id',item.student_id).order('effective_date',{ascending:true});
      if(historyError)throw new Error('Riwayat perpindahan jenjang gagal dimuat: '+historyError.message);
      const history=(historyRows||[]).filter(h=>h.effective_date);
      const normalizeLevel=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');
      // Bentuk segmen kronologis per kelas dan jenjang. Setiap perpindahan efektif
      // menutup segmen lama sehari sebelumnya agar presensi/nilai tidak bocor lintas kelas.
      const movements=history.slice().sort((a,b)=>String(a.effective_date).localeCompare(String(b.effective_date))||String(a.created_at||'').localeCompare(String(b.created_at||'')));
      const firstMove=movements[0];
      let currentLevel=firstMove?.from_level||student.level||reportClass?.level||'Jenjang saat ini';
      let currentClassId=firstMove?.from_class_id||student.class_id||null;
      // Terapkan perpindahan sebelum awal periode untuk menentukan kelas/jenjang pembuka.
      for(const move of movements){
        if(String(move.effective_date)<String(period.start_date)){
          currentLevel=move.to_level||currentLevel;
          currentClassId=move.to_class_id||currentClassId;
        }
      }
      const rawSegments=[];
      let current={level:currentLevel,start:period.start_date,classIds:[currentClassId].filter(Boolean)};
      for(const move of movements){
        const d=String(move.effective_date);
        if(d<period.start_date||d>period.end_date)continue;
        const dayBefore=new Date(new Date(d+'T00:00:00Z').getTime()-86400000).toISOString().slice(0,10);
        if(dayBefore>=current.start)rawSegments.push({...current,end:dayBefore});
        current={level:move.to_level||current.level,start:d,classIds:[move.to_class_id].filter(Boolean)};
      }
      rawSegments.push({...current,end:period.end_date});
      const segments=rawSegments
        .map(seg=>({...seg,classIds:[...new Set(seg.classIds.filter(Boolean))]}))
        .filter(seg=>seg.start<=seg.end&&seg.classIds.length);
      if(!segments.length)segments=[{level:reportClass?.level||student.level||'Jenjang saat ini',start:period.start_date,end:period.end_date,classIds:[student.class_id].filter(Boolean)}];
      const classIds=[...new Set(segments.flatMap(s=>s.classIds))];
      const [dailyResult,examResult,meetingResult,readingResult]=await Promise.all([
        supabase.from('academic_evaluations').select('id,class_id,assessment_date,teacher_note,strengths,improvement_note,next_target,memorization_target,memorization_progress,iqra_jilid,iqra_jilid_start,iqra_jilid_end,iqra_page_start,iqra_page_end,academic_rubrics(title),academic_scores(score,note,academic_rubric_criteria(name,weight,sort_order))').eq('institution_id',institutionId).eq('student_id',item.student_id).eq('period_id',item.period_id).gte('assessment_date',period.start_date).lte('assessment_date',period.end_date).order('assessment_date',{ascending:true}),
        supabase.from('academic_semester_exam_scores').select('id,class_id,exam_day,score,attendance_status,teacher_note,assessment_date,subject,curriculum_item_id,academic_curriculum_items(level,item_title,subject)').eq('institution_id',institutionId).eq('student_id',item.student_id).eq('period_id',item.period_id).order('exam_day').order('subject'),
        supabase.from('academic_meetings').select('id,class_id,meeting_date,status,session_outcome,teacher_user_id,substitute_teacher_user_id,last_taught_by_user_id').eq('institution_id',institutionId).in('class_id',classIds.length?classIds:['']).eq('period_id',item.period_id).gte('meeting_date',period.start_date).lte('meeting_date',period.end_date),
        supabase.from('academic_reading_evaluations').select('id,score,current_position,previous_position,teacher_note,created_at,subject,academic_meetings(class_id,meeting_date)').eq('institution_id',institutionId).eq('student_id',item.student_id).order('created_at',{ascending:true})
      ]);
      if(dailyResult.error)throw new Error('Penilaian harian gagal dimuat: '+dailyResult.error.message);
      if(examResult.error)throw new Error('Rincian ujian semester gagal dimuat: '+examResult.error.message);
      if(meetingResult.error)throw new Error('Data pertemuan untuk rekap kehadiran gagal dimuat: '+meetingResult.error.message);
      if(readingResult.error)throw new Error('Riwayat bacaan gagal dimuat: '+readingResult.error.message);
      const dailyRows=dailyResult.data||[],examRows=examResult.data||[],meetings=meetingResult.data||[],readingRows=readingResult.data||[];
      const attendanceIds=meetings.filter(m=>m.status==='completed'&&m.session_outcome==='held').map(m=>m.id);
      const {data:attendanceRows,error:attendanceError}=attendanceIds.length?await supabase.from('academic_attendance_records').select('meeting_id,status').eq('institution_id',institutionId).eq('student_id',item.student_id).in('meeting_id',attendanceIds):{data:[],error:null};
      if(attendanceError)throw new Error('Rekap kehadiran gagal dimuat: '+attendanceError.message);
      const fmt=d=>d?new Date(d+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'-';
      const safeText=v=>escapeHtml(String(v??'-'));
      const levelReports=segments.map(seg=>{
        const inSegment=(date)=>!!date&&date>=seg.start&&date<=seg.end;
        const ids=new Set(seg.classIds);
        const daily=dailyRows.filter(ev=>ids.has(ev.class_id)&&inSegment(ev.assessment_date)).map(ev=>{
          const parts=(ev.academic_scores||[]).map(sc=>({name:sc.academic_rubric_criteria?.name||'Komponen',score:Number(sc.score),weight:Number(sc.academic_rubric_criteria?.weight||0)})).filter(sc=>Number.isFinite(sc.score));
          const weightTotal=parts.reduce((n,p)=>n+p.weight,0);
          const total=parts.length&&weightTotal>0?parts.reduce((n,p)=>n+p.score*p.weight/100,0):null;
          return {...ev,parts,total};
        }).filter(ev=>ev.total!==null);
        const rubricMap={};daily.forEach(ev=>{const title=ev.academic_rubrics?.title||'Penilaian Harian';(rubricMap[title] ||= []).push(ev);});
        const rubricSummary=Object.entries(rubricMap).map(([title,items])=>{const vals=items.map(x=>x.total);return {title,items,average:vals.reduce((a,b)=>a+b,0)/vals.length,highest:Math.max(...vals),lowest:Math.min(...vals)};});
        const levelMeetings=meetings.filter(m=>ids.has(m.class_id)&&inSegment(m.meeting_date)&&m.status==='completed'&&m.session_outcome==='held');
        const levelAttendance=(attendanceRows||[]).filter(a=>levelMeetings.some(m=>m.id===a.meeting_id));
        const present=levelAttendance.filter(a=>a.status==='present').length,totalMeetings=levelMeetings.length;
        const readingSubject=normalizeLevel(seg.level).includes('iqro')||normalizeLevel(seg.level).includes('iqra')?'Bacaan Iqra':"Bacaan Al-Qur'an";
        const includeReading=!normalizeLevel(seg.level).includes('tahfizh')||normalizeLevel(seg.level).includes('pratahfizh');
        const readings=includeReading?readingRows.filter(r=>r.subject===readingSubject&&ids.has(r.academic_meetings?.class_id)&&inSegment(r.academic_meetings?.meeting_date)&&r.score!==null&&r.score!==undefined&&Number.isFinite(Number(r.score))&&Number(r.score)>=0&&Number(r.score)<=100):[];
        const readScores=readings.map(r=>Number(r.score)),readAvg=readScores.length?readScores.reduce((a,b)=>a+b,0)/readScores.length:null;
        const exams=examRows.filter(r=>{
          if(!ids.has(r.class_id))return false;
          const curriculumLevel=normalizeLevel(r.academic_curriculum_items?.level||'');
          if(curriculumLevel&&curriculumLevel!==normalizeLevel(seg.level))return false;
          // Tanggal ujian adalah penentu utama. Data lama tanpa tanggal hanya boleh
          // masuk ke segmen kelas+jenjang yang cocok, bukan otomatis ke semua segmen.
          if(r.assessment_date)return inSegment(r.assessment_date);
          return !!curriculumLevel;
        });
        const completedDays=[1,2,3].filter(day=>exams.some(r=>Number(r.exam_day)===day));
        const examComplete=exams.length>0&&completedDays.length===3&&exams.every(r=>['present','makeup_completed','not_submitted'].includes(r.attendance_status)&&r.score!==null&&r.score!==undefined);
        const examAvg=examComplete?exams.reduce((sum,r)=>sum+Number(r.score),0)/exams.length:null;
        const bySubject={};exams.forEach(r=>{const subject=r.subject||r.academic_curriculum_items?.subject||'Materi lain';(bySubject[subject] ||= []).push(r);});
        const notes=[...new Set([...daily.map(x=>x.teacher_note),...daily.flatMap(x=>[x.strengths,x.improvement_note,x.next_target]),...readings.map(x=>x.teacher_note),...exams.map(x=>x.teacher_note)].map(x=>String(x||'').trim()).filter(Boolean))];
        return {...seg,daily,rubricSummary,readings,readAvg,readScores,attendanceTotal:totalMeetings,attendancePresent:present,attendancePercent:totalMeetings?(present/totalMeetings*100).toFixed(2):'0.00',exams,examComplete,examAvg,bySubject,notes};
      });
      const latestLevel=levelReports[levelReports.length-1]?.level||reportClass?.level||student.level||'-';
      const latestTaughtMeeting=meetings.filter(m=>m.status==='completed'&&m.session_outcome==='held').slice().sort((a,b)=>String(b.meeting_date).localeCompare(String(a.meeting_date)))[0];
      const latestTeacherUserId=latestTaughtMeeting?.last_taught_by_user_id||latestTaughtMeeting?.substitute_teacher_user_id||latestTaughtMeeting?.teacher_user_id||null;
      const latestTeacher=teachers.find(t=>teacherAuthId(t)===latestTeacherUserId);
      const reportTeacherName=latestTeacher?.full_name||reportClass?.teacher_name||'Guru Kelas';
      const [{data:reportSetting,error:reportSettingError},{data:teacherSignatureRows,error:teacherSignatureError}]=await Promise.all([
        supabase.from('academic_report_settings').select('leader_name,leader_signature_path').eq('institution_id',institutionId).maybeSingle(),
        supabase.from('academic_teacher_report_signatures').select('teacher_id,signature_path').eq('institution_id',institutionId)
      ]);
      if(reportSettingError)throw new Error('Pengaturan tanda tangan rapor belum tersedia. Pastikan migrasi database sudah diterapkan: '+reportSettingError.message);
      if(teacherSignatureError)throw new Error('Data tanda tangan guru gagal dimuat: '+teacherSignatureError.message);
      const reportLeaderName=String(reportSetting?.leader_name||'').trim();
      const latestTeacherSignature=latestTeacher?teacherSignatureRows.find(x=>x.teacher_id===latestTeacher.id):null;
      const readPrivateSignature=async path=>{
        if(!path)return '';
        const {data,error}=await supabase.storage.from('academic-report-signatures').download(path);
        if(error)throw new Error('Berkas tanda tangan gagal dibaca: '+error.message);
        return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||''));reader.onerror=()=>reject(new Error('Berkas tanda tangan tidak dapat diproses.'));reader.readAsDataURL(data);});
      };
      const [teacherSignatureData,leaderSignatureData]=await Promise.all([
        readPrivateSignature(latestTeacherSignature?.signature_path),
        readPrivateSignature(reportSetting?.leader_signature_path)
      ]);
      const reportLogoData='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCABuAG4DASIAAhEBAxEB/8QAGgAAAgMBAQAAAAAAAAAAAAAAAAUCAwQBBv/EADYQAAIBAwIEBAQCCgMAAAAAAAECAwAEERIhBTFBURMiYXEUIzKBQpEGFTNDUnKhscHRYtLx/8QAGQEBAAMBAQAAAAAAAAAAAAAAAAECBAMF/8QAJREBAAICAQMEAgMAAAAAAAAAAAECAxESBCFBBRMiMTJRYZGh/9oADAMBAAIRAxEAPwD2dFFFAUUUovuIeSVGcQRiTwjIr4dT3x23/Kg33F7b2xAlkwSCcAEnA5nbpVb36/FNbKPmeHrQnk3pS+OykvIdHhLEgZZBq3Uk51AYO6kb/etkfCYshp5ZJnGMMxwds45b9aDnDOISXsjrIqRssasVGcgnPXtjB+9UQ8Wma3uJnSPTCucYKljkgY9D370wihtYW0Rqito04zvp7e1VLw+xlUNHGuBgAoxHI5HLsaDkPE4nikllxGiOE16shmONh+dbQQSQCMjnSu44OWA8KZm0vrCyHrqydx35b5rHM1zFOPIYrmaTLNnAYnIVQcYIAGTQehorFb8QSSQROfN9KyD6ZGA82n2rbQFFFFAUUUr4vMHUW6TJG3Ni+QueYGrkDtn7UGe/vkkm1JM8csDbQuCuog9OhyMjHrW+K0juAk95bp4/fHTpms/DYpLqT4y5Kk4CgKoAYjrsTkdj701oOAADA2FK7+9drg2kDxqxUNqZjv3AA3Y+gxTRjhSc4259q8/ceDdW728MXjAkmVvDJ8JsgAjG5YDoP7UFqQyNrBklddKuFiIiDA57b9Op61Wj+FGr200hDQ5VySwA1g9eY3xWa2iktLkztJPd4wqMzN4iqQcgryOMHbnyO9XpMl1YRCGSMYtWXOobfTzHQ5GN6B1b3QmkkjYBHV2AGfqAOM/1q50WRSrDINKbIxrxACL5i+dVYHO2EOc/enFAtkWPhcKFMyO2IkaVgAg6ZPQbferLG6Y6YbhwXbeNyNJkHU6elbWUMpU8jXnJYGs72V5LpoioBEhUO7L6f5JoPSUVVazGe3jlKNGWGSrDBFW0HCQoJYgAbkmkN5HLJdYa1ijklbEc6SHfp2wTjOx7U5ukkktpEiCF2GAJPp+9LOG8MmtbxWlVNCgldB8oPL36nnQM3eGxtsuQkUYxVmsaQxOkHvtSyY/rDiywje3tMPJ2L9B9udSkk+JuC/7qLl6mqXvFI3Lne/HUR9yY5VsjIPcUmuI5muPAlZVTQxVEZvm4IO+Md+Q/OtGvfOd+9cmEdzGI7mNZkByA3Q+hrBT1Cszq0aaZxT4VyxR22mBFjhcuPCWNsM2CDyHLO+ayu628DIset1Qllhjy67ndjy5cs0xhs7fRiyC20g/Eqgn+vOjwoLfSqamKnP1cz69znets5scV5zPZTjO9I8NiDstyrhlxgMFxqOlQT+a0xLqM5YbetYHuHfm2B2FRDDcNup2NYp9QryiIjsvOK2m64uI7aPxJW0pkAtjYZ71i4zAk1skpxiNgScgeX3PLvmi3CuktjceZWBAz1BqHDWaS3uOG3BzLACmT+JDyNehE7hnx35127wZk8NhDaSQRN5tbvnWfv/emlJ7Wwu1uIp5SoKkHDys7DbBx0pxVl1csojwNJZm5AdaIpRKDgEEHBB5iuSxFyrK2l15HFdii8PUS2pmOSTUd9qfLl/BW9jd2HitZH4iGUlnic4fJ5kN/us9tch3ZbdmWQfVDIMMPt1+1egrJe8Ot75R4yecfTIuzL7GotWLK5MUX7+f2widG2dSh7ry/Kp6SV1RsHHpzH2rNPBeWX7dTeQD96gxIo9R1rkLrIvjWsokUdV2K+46VhydLWfH9Ofv9Rg/L5QvWUo2VODQCWOBkk1IaboeUBZhzHRqi8ojHhQbk7M45n2rLHS23qZ7NlutxVx+5HlJgsf7V8H+FdzURPviGPLd23NZZZY4HCSFnmPKGMZc+/atEPDLm8Gb1vh4D+4iO5/matmPpq17xDH7nUZvueMf6oFyWuNNsrXdyDnCHyr/M1MbOwmW6+NvJg9wV06YxhVHb1rZBbxW0QjgjWNB0Aq2tkViPp1x46441VQ0762WNNQT6jmrInEkauORGag9ursW1MpPPB51YihFCjkBgVMbTXlvulSccWnN4sckKRRoQJCCXO5IGcDy77704pdfXC8N1yrboUlOp2L4y2w5Y327dqlcxoqm0lkmtkkmiMLsMlCc4qySRIkLyOqIOZY4AoFPGeKzWjeFbBFOMvLJ9K+g7mvOy3DxXIeVmEpGoTRroffuOordxTi9mboy2cIlnAwJZBlV9gevrVFlwW94k5mnJjRzkvJ9TewqAw4XxT5gE0Sy6gcTRD0zuvQ1kveKMxYqPg0b8K7yt/wBa9Dw/hdtw9fkplyMF23JrLxH9H7W8LSR/ImO+peRPqKaV41/RBZXU0AM9s8cChtOGUsGP/Jq9Vwy9N7b6pE8OVThl5j3B6ivJy29/wWYsy+RticakcdjTngfFOHKrRKgtZHOSpbyk+h6e1Fj+qbsyfCyeCheQjCgHHP1q6sHFPjFiEtnLpCZ1qFBJHcZ7dqkR4d8QspRknSFUxiYq2D0wRzGO9MaoshKLZTPIZHbfJULt0GKvoCoSRpKAHUMAQwyORHI1OigSm4v24milfMuQIk+nTkZZieeRyxyqvjVtdcVuY7e20+BHku5bYN2Pt/mncqs8TrG2hypCtjOD3pbbWzWS+NMy28cSktpbUZT1ZiRv6UHeHcCtbLDsPGmH42Gw9hTSsXD+IpfLjTolChmTOcA8v/K20BRRRQRdFdSrqGU8wRkGkPEf0Zily9kwib+BvpP+qf5GcZGT0pbecUe3uTEsBOgB2zzZOpX29aCnhstx8EbCZvBukBRXxqAHQ9s1Lhllcw3D+IzRIjZKoflyEjmAd/ffnQOExyziaJ2FtKmoqScgnB27Z603oCiiigKKKKAquaGK4jMcyK6Howqyigz3UUxhK2hRHbYueYHcetZLC2mg4fNBIzwkSMVceY6Sc5HOmdFAptJLtuHSzyXDatDaVdAChBOOnbFc4ZPPdhlnklBeMHYY08uuBg7nb0pvRQJuHWd4lxDPISwVWRzL9eOmD1GR13FM5raGeSN5Yw7R5056Zq6igKKKKAooooP/2Q==';
      const reportLpptkaLogo='data:image/jpeg;base64,'+lpptkaLogoBase64.trim();
      const htmlSections=levelReports.map((r,i)=>{
        const readingLabel=normalizeLevel(r.level).includes('iqro')||normalizeLevel(r.level).includes('iqra')?"Iqro’":"Al-Qur’an";
        const first=r.readings[0],last=r.readings[r.readings.length-1];
        const rubricHtml=r.rubricSummary.length?r.rubricSummary.map(g=>'<h3>'+safeText(g.title)+'</h3><p>Rata-rata '+g.average.toFixed(2)+' · '+safeText(iqroGradeFor(g.average))+'; tertinggi '+g.highest.toFixed(2)+'; terendah '+g.lowest.toFixed(2)+'</p><table><tr><th>Tanggal</th><th>Nilai</th><th>Rincian komponen</th></tr>'+g.items.map(ev=>'<tr><td>'+fmt(ev.assessment_date)+'</td><td>'+ev.total.toFixed(2)+' · '+safeText(iqroGradeFor(ev.total))+'</td><td>'+safeText(ev.parts.map(p=>p.name+': '+p.score+' ('+p.weight+'%)').join('; '))+'</td></tr>').join('')+'</table>').join(''):'<p>Belum ada penilaian harian pada jenjang ini.</p>';
        const examHtml=Object.entries(r.bySubject).map(([subject,items])=>'<h3>'+safeText(subject)+'</h3><table><tr><th>Materi</th><th>Nilai</th><th>Predikat</th></tr>'+items.map(x=>'<tr><td>'+safeText(x.academic_curriculum_items?.item_title||'Materi')+'</td><td>'+(x.score===null?'-':Number(x.score).toFixed(2))+'</td><td>'+(x.score===null?'-':safeText(iqroGradeFor(Number(x.score))))+'</td></tr>').join('')+'</table>').join('')||'<p>Belum ada data ujian semester pada jenjang ini.</p>';
        return '<section class="level"><h2>'+safeText(r.level)+'</h2><p class="range">Masa pembelajaran dalam periode rapor: '+fmt(r.start)+' – '+fmt(r.end)+'</p><table><tr><th colspan="2">Presensi jenjang '+safeText(r.level)+'</th></tr><tr><td>Kehadiran</td><td>'+r.attendancePresent+' dari '+r.attendanceTotal+' pertemuan ('+r.attendancePercent+'%)</td></tr></table><table><tr><th colspan="2">Perkembangan bacaan '+readingLabel+'</th></tr><tr><td>Posisi awal</td><td>'+safeText(first?.current_position||'-')+'</td></tr><tr><td>Posisi akhir</td><td>'+safeText(last?.current_position||'-')+'</td></tr><tr><td>Rata-rata nilai bacaan</td><td>'+(r.readAvg===null?'-':r.readAvg.toFixed(2)+' · '+safeText(iqroGradeFor(r.readAvg)))+'</td></tr></table><h3>Penilaian harian per rubrik (tidak digabung antarjenjang)</h3>'+rubricHtml+'<h3>Ujian semester jenjang '+safeText(r.level)+'</h3>'+examHtml+'<p><b>Status ujian:</b> '+(r.examComplete?'Lengkap':'Belum lengkap')+' · <b>Rata-rata ujian jenjang:</b> '+(r.examAvg===null?'Belum final':r.examAvg.toFixed(2)+' · '+safeText(iqroGradeFor(r.examAvg)))+'</p><h3>Catatan pengajar</h3><p>'+safeText(r.notes.join(' · ')||'Belum ada catatan pengajar.')+'</p></section>';
      }).join('');
      const reportHtml='<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Rapor Akademik '+safeText(student.full_name)+'</title><style>@page{size:A4 portrait;margin:14mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#263d30;line-height:1.45;font-size:11px}h1,h2{text-align:center;margin:0}.institution-header{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:2px solid #39714d;padding-bottom:8px;margin-bottom:10px}.report-logo{width:19mm;height:19mm;object-fit:contain;flex:0 0 19mm}.report-logo.lpptka{width:18mm;flex-basis:18mm}.institution-title{flex:1;min-width:0;text-align:center}.institution-header h1{font-size:16px;margin:0 0 4px}.institution-header p{font-size:8px;line-height:1.35;margin:0}.report-title{text-align:center;font-size:14px;color:#39714d;margin:10px 0}.meta,table{width:100%;border-collapse:collapse;margin:10px 0 14px}.meta td,th,td{border:1px solid #9eafa2;padding:7px 8px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#e8f0e9;color:#294b35}.level{break-inside:auto;margin-top:18px;border-top:2px solid #39714d;padding-top:10px}.level h2{text-align:left;background:#dce9df;padding:8px}.range{font-weight:bold}.level h3{font-size:11px;margin:14px 0 5px;padding-bottom:4px;border-bottom:1px solid #9eafa2}.sign{display:flex;justify-content:space-around;gap:24px;margin-top:48px;break-inside:avoid}.sign div{width:42%;text-align:center;padding-top:7px}.sign .signature-image{height:42px;display:flex;align-items:center;justify-content:center}.sign .signature-image img{max-width:120px;max-height:40px;object-fit:contain}.sign .name{min-height:22px;padding-top:5px;border-bottom:1px solid #89988d;font-weight:bold}.sign .role{border:0;padding-top:5px}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body><header class="institution-header"><img class="report-logo" src="'+reportLogoData+'" alt="Logo Markaz Quran Khairu Ummah"><div class="institution-title"><h1>MARKAZ QURAN KHAIRU UMMAH</h1><p>Jl. Durian 3 Perumahan Berau Indah Blok C. 10 No. 1<br>Kelurahan Gayam Tanjung Redeb, Kabupaten Berau</p></div><img class="report-logo lpptka" src="'+reportLpptkaLogo+'" alt="Logo LPPTKA"></header><h2 class="report-title">RAPOR PERKEMBANGAN AKADEMIK</h2><table class="meta"><tr><th>Nama santri</th><td>'+safeText(student.full_name)+'</td><th>Jenjang saat rapor diterbitkan</th><td>'+safeText(latestLevel)+'</td></tr><tr><th>Kelas saat ini</th><td>'+safeText(reportClass?.name||'-')+'</td><th>Periode</th><td>'+safeText(period.name)+'</td></tr><tr><th>Rentang periode</th><td colspan="3">'+fmt(period.start_date)+' – '+fmt(period.end_date)+'</td></tr></table>'+htmlSections+'<div class="sign"><div><div class="signature-image">'+(teacherSignatureData?'<img src="'+teacherSignatureData+'" alt="Tanda tangan guru">':'')+'</div><div class="name">'+safeText(reportTeacherName)+'</div><div class="role">Guru Kelas</div></div><div><div class="signature-image">'+(leaderSignatureData?'<img src="'+leaderSignatureData+'" alt="Tanda tangan pimpinan">':'')+'</div><div class="name">'+safeText(reportLeaderName)+'</div><div class="role">Pimpinan Markaz Quran</div></div></div><script>window.onload=()=>window.print()<\/script></body></html>';
      if(action==='download'||action==='share'){
        const doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'}),W=210,green=[31,91,58],pale=[232,240,233],border=[158,175,162];let y=18;
        const ensure=h=>{if(y+h>278){doc.addPage();y=18;}};
        const section=t=>{ensure(14);y+=2;doc.setFillColor(...pale);doc.setDrawColor(...border);doc.rect(15,y-5,180,9,'FD');doc.setTextColor(...green);doc.setFont('helvetica','bold');doc.setFontSize(10);doc.text(String(t).slice(0,90),18,y+1);y+=10;};
        const line=(label,value)=>{doc.setFont('helvetica','normal');doc.setFontSize(8.5);const parts=doc.splitTextToSize(String(label)+': '+String(value??'-'),174);const h=Math.max(6,parts.length*4.3);ensure(h);doc.text(parts,18,y);y+=h;};
        const table=(headers,body,widths)=>{const draw=(cells,head=false)=>{doc.setFont('helvetica',head?'bold':'normal');doc.setFontSize(7.7);const wrapped=cells.map((v,i)=>doc.splitTextToSize(String(v??'-'),widths[i]-4));const h=Math.max(7,...wrapped.map(p=>p.length*3.5+4));if(y+h>278&&!head){doc.addPage();y=18;draw(headers,true);}let x=15;wrapped.forEach((parts,i)=>{doc.setFillColor(...(head?pale:[255,255,255]));doc.setDrawColor(...border);doc.rect(x,y,widths[i],h,'FD');doc.setTextColor(...(head?green:[38,61,48]));doc.text(parts,x+2,y+4);x+=widths[i];});y+=h;};draw(headers,true);body.forEach(row=>draw(row));y+=3;};
        doc.setDrawColor(...green);doc.setLineWidth(.6);doc.rect(9,9,192,279);doc.addImage(reportLogoData,'JPEG',14,11,19,19);doc.addImage(reportLpptkaLogo,'JPEG',177,11,19,19);doc.setTextColor(...green);doc.setFont('times','bold');doc.setFontSize(16);doc.text('MARKAZ QURAN KHAIRU UMMAH',W/2,21,{align:'center'});doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.text('Jl. Durian 3 Perumahan Berau Indah Blok C. 10 No. 1',W/2,26,{align:'center'});doc.text('Kelurahan Gayam Tanjung Redeb, Kabupaten Berau',W/2,30,{align:'center'});doc.setDrawColor(...green);doc.line(18,33,192,33);doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text('RAPOR PERKEMBANGAN AKADEMIK',W/2,40,{align:'center'});y=49;
        table(['Identitas','Keterangan'],[['Nama santri',student.full_name],['Jenjang saat rapor diterbitkan',latestLevel],['Kelas saat ini',reportClass?.name||'-'],['Periode',period.name],['Rentang periode',fmt(period.start_date)+' – '+fmt(period.end_date)]],[65,115]);
        levelReports.forEach(r=>{
          section(String(r.level).toUpperCase()+' · '+fmt(r.start)+' – '+fmt(r.end));
          table(['Presensi','Hasil'],[['Jumlah kehadiran',r.attendancePresent+' kali'],['Jumlah pertemuan',r.attendanceTotal+' kali'],['Persentase kehadiran',r.attendancePercent+'%']],[100,80]);
          const first=r.readings[0],last=r.readings[r.readings.length-1];table(['Perkembangan bacaan','Hasil'],[['Posisi awal',first?.current_position||'-'],['Posisi akhir',last?.current_position||'-'],['Rata-rata nilai bacaan',r.readAvg===null?'-':r.readAvg.toFixed(2)]],[100,80]);
          r.rubricSummary.forEach(g=>{section('Penilaian harian · '+g.title);line('Rata-rata rubrik',g.average.toFixed(2)+' · '+iqroGradeFor(g.average));table(['Tanggal','Komponen','Nilai','Predikat'],g.items.map(ev=>[fmt(ev.assessment_date),ev.parts.map(p=>p.name+': '+p.score+' ('+p.weight+'%)').join('; '),ev.total.toFixed(2),iqroGradeFor(ev.total)]),[28,92,30,30]);});
          if(!r.rubricSummary.length)line('Penilaian harian','Belum ada data.');
          Object.entries(r.bySubject).forEach(([subject,items])=>{section('Ujian semester · '+subject);table(['Materi','Nilai','Predikat'],items.map(x=>[x.academic_curriculum_items?.item_title||'Materi',x.score===null?'-':Number(x.score).toFixed(2),x.score===null?'-':iqroGradeFor(Number(x.score))]),[112,34,34]);});
          line('Status ujian semester',r.examComplete?'Lengkap':'Belum lengkap');line('Rata-rata ujian jenjang',r.examAvg===null?'Belum final':r.examAvg.toFixed(2)+' · '+iqroGradeFor(r.examAvg));line('Catatan pengajar',r.notes.join(' · ')||'Belum ada catatan.');
        });
        ensure(48);y+=5;[{name:reportTeacherName,label:'Guru Kelas',signature:teacherSignatureData},{name:reportLeaderName,label:'Pimpinan Markaz Quran',signature:leaderSignatureData}].forEach((t,i)=>{const x=i===0?28:112;if(t.signature){try{doc.addImage(t.signature,'PNG',x+15,y-1,40,16);}catch(e){console.warn('Tanda tangan PNG dilewati pada PDF:',e);}}doc.setFont('helvetica','bold');doc.setFontSize(8);if(t.name)doc.text(String(t.name),x+35,y+21,{align:'center'});doc.line(x,y+24,x+70,y+24);doc.setFont('helvetica','normal');doc.text(t.label,x+35,y+29,{align:'center'});});
        const safeName=String(student.full_name||'Santri').replace(/[^a-z0-9_-]+/gi,'_'),fileName='Rapor_MQKU_'+safeName+'.pdf';
        if(action==='share'){const blob=doc.output('blob'),file=new File([blob],fileName,{type:'application/pdf'});if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Rapor Akademik MQKU',text:'Rapor akademik '+student.full_name});setNotice('Pilih WhatsApp pada menu berbagi untuk mengirim rapor PDF.');}else{doc.save(fileName);window.open('https://wa.me/?text='+encodeURIComponent('Assalamu’alaikum, berikut rapor akademik '+student.full_name+'. Silakan lampirkan PDF yang telah diunduh.'),'_blank','noopener,noreferrer');setNotice('Rapor PDF diunduh. Lampirkan file tersebut pada WhatsApp yang terbuka.');}}
        else{doc.save(fileName);setNotice('Rapor PDF berhasil diunduh. Periksa folder Unduhan perangkat.');}
        setError('');setBusy(false);return;
      }
      const w=window.open('','_blank');if(!w){setError('Izinkan pop-up untuk mencetak rapor.');setBusy(false);return;}w.document.write(reportHtml);w.document.close();setBusy(false);
    }catch(err){setBusy(false);setError(err?.message||'Rapor lintas jenjang gagal disiapkan.');}
  }


  const historyClass=classes.find(x=>x.id===historyClassId);
  const historyLevel=String(historyClass?.level||'').toLowerCase().replace(/[^a-z]/g,'');
  const isHistorySharedQuran=historyLevel.includes('praalquran')||historyLevel.includes('praquran')||historyLevel.includes('qiraatulquran')||historyLevel.includes('qiroatulquran');
  const dailyClass=classes.find(x=>x.id===dailyClassId);
  const dailyStudents=students.filter(x=>x.class_id===dailyClassId&&x.active!==false);
  const dailyLevel=String(dailyClass?.level||'').toLowerCase().replace(/[^a-z]/g,'');
  const isDailyIqro=dailyLevel.includes('iqra')||dailyLevel.includes('iqro');
  const isDailyPraQuran=(dailyLevel.includes('praalquran')||dailyLevel.includes('praquran'))&&!dailyLevel.includes('qiraatul')&&!dailyLevel.includes('qiroatul');
  const isDailyQiroatul=dailyLevel.includes('qiraatulquran')||dailyLevel.includes('qiroatulquran');
  const isDailyPraTahfizh=dailyLevel.includes('pratahfizh');
  const isDailyQuranShared=dailyLevel.includes('praalquran')||dailyLevel.includes('praquran')||dailyLevel.includes('qiraatulquran')||dailyLevel.includes('qiroatulquran');
  const dailySubjects=isDailyIqro?['Fiqih','Doa & Adab','Doa Harian','Hafalan Surah Pendek','Kisah Islami','Tauhid']:isDailyPraTahfizh?['Bacaan Iqra',"Bacaan Al-Qur'an",'Fasohhatullisan','Teori Ilmu Tajwid','Hafalan Surah Pendek','Tauhid','Fiqih','Doa & Adab']:isDailyQuranShared?["Bacaan Al-Qur'an",'Fasohhatullisan','Teori Ilmu Tajwid','Hafalan Surah Pendek','Tauhid','Fiqih','Doa & Adab']:[];
  const selectedDailyPeriod=periods.find(x=>x.id===dailyPeriodId);
  const dailyCycle=isDailyIqro?selectedDailyPeriod?.cycle_iqro:selectedDailyPeriod?.cycle_quran;
  const dailySourceLevels=isDailyPraTahfizh?['Iqro','Iqra','Pra-Qur’an','Pra Qur’an','Pra Quran','Pra-Quran','Qiroatul Qur’an','Qiroatul Quran','Qiraatul Qur’an']:isDailyQuranShared?['Pra-Qur’an','Pra Qur’an','Pra Quran','Pra-Quran','Qiroatul Qur’an','Qiroatul Quran','Qiraatul Qur’an']:['Iqro','Iqra'];
  const dailyCurriculum=curriculumItems.filter(x=>x.period_id===dailyPeriodId&&x.active!==false&&dailySourceLevels.includes(x.level)&&dailySubjects.includes(x.subject)&&(x.material_type!=='regular'||(isDailyPraTahfizh||!!dailyCycle&&x.cycle_code===dailyCycle))).sort((a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0)||Number(a.meeting_number||0)-Number(b.meeting_number||0)||String(a.created_at||'').localeCompare(String(b.created_at||'')));
  const nextDailyMaterial=dailyCurriculum.find(x=>!dailyDone.includes(x.id));
  const dailyVisibleMaterials=nextDailyMaterial?[nextDailyMaterial]:[];
  async function openDailyMeeting(){
    if(!dailyClassId||!activePeriod?.id||!dailyDate){setError('Pilih kelompok kelas, tanggal, dan pastikan Admin telah mengaktifkan periode.');return;}
    setDailyLoading(true);setError('');setNotice('');
    try {
    const {data:classScheduleRows,error:scheduleError}=await supabase.from('academic_class_schedules').select('weekday,start_time,end_time,active').eq('class_id',dailyClassId).eq('institution_id',institutionId).eq('active',true);
    if(scheduleError)throw new Error('Jadwal rutin kelas gagal diperiksa: '+scheduleError.message);
    const selectedWeekday=new Date(dailyDate+'T00:00:00Z').getUTCDay();
    const scheduledToday=(classScheduleRows||[]).find(x=>Number(x.weekday)===selectedWeekday);
    const {data:existingMeeting,error:existingError}=await supabase.from('academic_meetings').select('*').eq('class_id',dailyClassId).eq('meeting_date',dailyDate).maybeSingle();
    if(existingError){setError(existingError.message);setDailyLoading(false);return;}
    const {data:approvedOriginalReschedule,error:originalRescheduleError}=await supabase.from('academic_teacher_absence_requests').select('id,proposed_replacement_date,status,resolution').eq('institution_id',institutionId).eq('status','approved').eq('resolution','reschedule').eq('start_date',dailyDate).contains('class_ids',[dailyClassId]).limit(1).maybeSingle();
    if(originalRescheduleError){setError('Gagal memeriksa penguncian jadwal izin: '+originalRescheduleError.message);setDailyLoading(false);return;}
    if(approvedOriginalReschedule){
      setDailyMeeting(null);
      setError('🔒 Pertemuan '+dailyDate+' untuk kelas ini telah dialihkan oleh admin ke '+approvedOriginalReschedule.proposed_replacement_date+'. Guru tidak dapat membuka atau mengisi pembelajaran pada tanggal asli.');
      setNotice('Jadwal pengganti sudah disetujui. Silakan buka tanggal '+approvedOriginalReschedule.proposed_replacement_date+'.');
      setDailyLoading(false);return;
    }
    if(!scheduledToday){
      const {data:approvedReschedule,error:rescheduleError}=await supabase.from('academic_teacher_absence_requests').select('id,proposed_replacement_date,class_ids,status,resolution').eq('institution_id',institutionId).eq('status','approved').eq('resolution','reschedule').eq('proposed_replacement_date',dailyDate).contains('class_ids',[dailyClassId]).limit(1).maybeSingle();
      if(rescheduleError){setError('Gagal memeriksa persetujuan penggantian jadwal: '+rescheduleError.message);setDailyLoading(false);return;}
      const isApprovedReplacement=!!approvedReschedule&&!!existingMeeting&&existingMeeting.absence_request_id===approvedReschedule.id;
      if(!isApprovedReplacement){
        const dayNames=['Ahad','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
        const scheduleSummary=(classScheduleRows||[]).filter(x=>x.active!==false).slice().sort((a,b)=>Number(a.weekday)-Number(b.weekday)).map(x=>dayNames[Number(x.weekday)]+' '+String(x.start_time||'').slice(0,5)+'–'+String(x.end_time||'').slice(0,5)).join(', ');
        setError('⛔ Pembelajaran tidak dapat dibuka. '+dayNames[selectedWeekday]+' bukan jadwal rutin kelas ini'+(scheduleSummary?' (jadwal: '+scheduleSummary+').':'.')+' Guru hanya dapat mengisi di luar jadwal setelah pengajuan penggantian jadwal disetujui admin.');
        setDailyLoading(false);return;
      }
    }
    if(existingError){setError(existingError.message);setDailyLoading(false);return;}
    let meeting=existingMeeting;let meetingError=null;
    const uid=(await supabase.auth.getUser()).data.user?.id||null;
    const {data:absence,error:absenceError}=await supabase.from('academic_teacher_absence_requests').select('id,requested_by,resolution,status,single_day_action').eq('institution_id',institutionId).eq('requested_by',uid).eq('status','approved').contains('class_ids',[dailyClassId]).lte('start_date',dailyDate).gte('end_date',dailyDate).eq('resolution','no_replacement').maybeSingle();
    if(absenceError){setError('Gagal memeriksa status izin kelas: '+absenceError.message);setDailyLoading(false);return;}
    if(absence){
      setDailyMeeting({...meeting,session_outcome:'cancelled_no_replacement',absence_request_id:absence.id});
      setError('');
      setNotice('🔒 Kelas ini diliburkan berdasarkan izin yang telah disetujui admin. Absensi, evaluasi, dan materi dikunci untuk kelas serta tanggal ini.');
      setDailyLoading(false);
      return;
    }
    if(!meeting){
      if(!uid){setError('Sesi login guru tidak ditemukan. Keluar lalu masuk kembali.');setDailyLoading(false);return;}
      const {data:assignmentRow,error:assignmentError}=await supabase.from('academic_class_assignments').select('teacher_user_id,institution_id').eq('class_id',dailyClassId).eq('institution_id',institutionId).eq('teacher_user_id',uid).maybeSingle();
      if(assignmentError){setError('Tidak dapat memverifikasi penugasan kelas dari akun guru: '+assignmentError.message);setDailyLoading(false);return;}
      if(!assignmentRow){setError('Akun guru yang sedang login tidak tercatat sebagai pengajar kelas ini. Minta admin memeriksa menu Akun & Penugasan. Tidak ada data pertemuan yang dibuat.');setDailyLoading(false);return;}
      const {data:rlsAllowed,error:rlsCheckError}=await supabase.rpc('is_academic_teacher_for_class',{p_class_id:dailyClassId});
      if(rlsCheckError){setError('Pemeriksaan izin database gagal: '+rlsCheckError.message+'. Tidak ada data pertemuan yang dibuat.');setDailyLoading(false);return;}
      if(rlsAllowed!==true){setError('Database belum mengenali akun ini sebagai guru aktif untuk kelas yang dipilih. Periksa akun guru, status aktif, dan penugasan sementara. Tidak ada data pertemuan yang dibuat.');setDailyLoading(false);return;}
      const created=await supabase.from('academic_meetings').insert({institution_id:institutionId,class_id:dailyClassId,period_id:dailyPeriodId,meeting_date:dailyDate,teacher_user_id:uid,substitute_teacher_user_id:null});
      if(created.error){meetingError=created.error;}else{
        const reread=await supabase.from('academic_meetings').select('*').eq('class_id',dailyClassId).eq('meeting_date',dailyDate).single();
        meeting=reread.data;meetingError=reread.error;
      }
    }else{
      const patch={...(meeting.period_id!==dailyPeriodId?{period_id:dailyPeriodId}:{})};
      if(Object.keys(patch).length){const changed=await supabase.from('academic_meetings').update(patch).eq('id',meeting.id).select('*').single();meeting=changed.data;meetingError=changed.error;}
    }
    if(meetingError){setError(meetingError.message);setDailyLoading(false);return;}
    const [att,reads,done,materialDetails]=await Promise.all([
      supabase.from('academic_attendance_records').select('*').eq('meeting_id',meeting.id),
      supabase.from('academic_reading_evaluations').select('*').eq('meeting_id',meeting.id),
      supabase.from('academic_class_material_progress').select('curriculum_item_id').eq('class_id',dailyClassId).eq('period_id',dailyPeriodId),
      supabase.from('academic_meeting_material_details').select('*').eq('meeting_id',meeting.id)
    ]);
    const failed=[att,reads,done,materialDetails].find(x=>x.error);
    if(failed){setError(failed.error.message);setDailyLoading(false);return;}
    const historyRows=[];
    const historyStudentIds=dailyStudents.map(x=>x.id);
    if(historyStudentIds.length){
      for(let offset=0;;offset+=1000){
        const {data:page,error:historyError}=await supabase.from('academic_reading_evaluations')
          .select('*, academic_meetings!inner(meeting_date,class_id)')
          .eq('academic_meetings.class_id',dailyClassId)
          .in('student_id',historyStudentIds)
          .order('created_at',{ascending:false})
          .range(offset,offset+999);
        if(historyError){setError('Riwayat bacaan sebelumnya gagal dimuat: '+historyError.message);setDailyLoading(false);return;}
        historyRows.push(...(page||[]));
        if(!page||page.length<1000)break;
      }
    }
    const history={data:historyRows};
    setDailyMeeting(meeting);
    setDailyTeachingMode(meeting.teaching_mode||'offline');setDailyMeetingUrl(meeting.online_meeting_url||'');
    setDailyAttendance(Object.fromEntries(dailyStudents.map(s=>[s.id,att.data?.find(x=>x.student_id===s.id)?.status||'present'])));
    const savedSharedPosition=String((reads.data||[]).find(x=>x.current_position)?.current_position||'');setDailySharedPosition({juz:(savedSharedPosition.match(/juz\s*([^·]+)/i)||[])[1]?.trim()||'',surah:(savedSharedPosition.match(/surah\s*([^·]+)/i)||[])[1]?.trim()||'',page:(savedSharedPosition.match(/halaman\s*(\d+)/i)||[])[1]||''});
    setDailyReadings(Object.fromEntries(dailyStudents.map(s=>{const row=reads.data?.find(x=>x.student_id===s.id);const previousRow=history.data?.find(x=>x.student_id===s.id&&x.meeting_id!==meeting.id);const previous=previousRow?.current_position||'';const repeating=!!(previousRow&&previousRow.score!==null&&previousRow.score!==undefined&&Number(previousRow.score)<70);const rubric=(()=>{try{return JSON.parse(row?.correction_note||'{}')}catch{return {}}})();const savedPosition=String(row?.current_position||'');const savedIqroJilid=(savedPosition.match(/jilid\s*(\d+)/i)||[])[1]||'';const savedIqroPage=(savedPosition.match(/halaman\s*(\d+)/i)||[])[1]||'';return [s.id,{previous_position:row?.previous_position||previous,current_position:row?.current_position||(repeating?previous:''),iqro_jilid:savedIqroJilid,iqro_page:savedIqroPage,score:row?.score??'',bacaan_score:rubric?.pra_quran?.bacaan_score??'',tajwid_score:rubric?.pra_quran?.tajwid_score??'',qiroatul_kelancaran:rubric?.qiroatul_quran?.kelancaran_score??'',qiroatul_makhraj:rubric?.qiroatul_quran?.makhraj_score??'',qiroatul_waqaf:rubric?.qiroatul_quran?.waqaf_score??'',correction_note:rubric?.pra_quran||rubric?.qiroatul_quran?'':(row?.correction_note||''),teacher_note:row?.teacher_note||'',repeat_required:repeating,repeat_position:repeating?previous:''}]})));
    setDailyDone((done.data||[]).map(x=>x.curriculum_item_id));setDailyTaught((materialDetails.data||[]).map(x=>x.curriculum_item_id));setDailyMaterialDetails(Object.fromEntries((materialDetails.data||[]).map(x=>[x.curriculum_item_id,{topic:x.topic||'',page_reference:x.page_reference||'',teacher_note:x.teacher_note||''}])));
    setDailyHistory(history.data||[]);
    setDailyLoading(false);
    } catch (err) {
      console.error('Gagal membuka Pembelajaran Harian:', err);
      setError(err?.message || 'Terjadi kesalahan saat memuat pertemuan. Silakan coba lagi.');
    } finally {
      setDailyLoading(false);
    }
  }
  async function saveDailyMeeting(complete=false){
    if(!dailyMeeting){setError('Buka pertemuan terlebih dahulu.');return;}
    if(dailyMeeting.session_outcome==='cancelled_no_replacement'){setError('Pertemuan ini dikunci karena izin guru telah disetujui admin.');return;}
    const uid=(await supabase.auth.getUser()).data.user?.id||null;
    if(!uid){setError('Sesi login tidak valid. Silakan masuk kembali.');return;}
    const {data:approvedAbsence,error:absenceCheckError}=await supabase.from('academic_teacher_absence_requests').select('id').eq('institution_id',institutionId).eq('status','approved').eq('requested_by',uid).eq('resolution','no_replacement').contains('class_ids',[dailyClassId]).lte('start_date',dailyDate).gte('end_date',dailyDate).maybeSingle();
    if(absenceCheckError){setError('Status izin tidak dapat diverifikasi. Simpan dibatalkan demi keamanan data: '+absenceCheckError.message);return;}
    if(approvedAbsence){setError('Pertemuan dikunci karena izin guru pada tanggal ini telah disetujui admin. Hubungi admin untuk memulihkan jadwal.');setDailyMeeting(old=>old?{...old,session_outcome:'cancelled_no_replacement'}:old);return;}
    const {data:approvedRescheduleForOriginal,error:rescheduleSaveError}=await supabase.from('academic_teacher_absence_requests').select('id,proposed_replacement_date').eq('institution_id',institutionId).eq('status','approved').eq('resolution','reschedule').eq('start_date',dailyDate).contains('class_ids',[dailyClassId]).limit(1).maybeSingle();
    if(rescheduleSaveError){setError('Status penggantian jadwal tidak dapat diverifikasi. Penyimpanan dibatalkan: '+rescheduleSaveError.message);return;}
    if(approvedRescheduleForOriginal){setError('🔒 Penyimpanan dibatalkan. Pertemuan ini sudah dialihkan oleh admin ke '+approvedRescheduleForOriginal.proposed_replacement_date+'.');setDailyMeeting(null);return;}
    const isIqroClass=dailyLevel.includes('iqro')||dailyLevel.includes('iqra');
    if(complete){
      if(isDailyPraQuran){const missing=dailyStudents.filter(s=>dailyAttendance[s.id]==='present'&&[dailyReadings[s.id]?.bacaan_score,dailyReadings[s.id]?.tajwid_score].some(v=>v===''||v===null||v===undefined||!Number.isInteger(Number(v))||Number(v)<0||Number(v)>100));if(missing.length){setError('Nilai Bacaan dan Tajwid Pra-Quran wajib diisi 0–100 untuk setiap santri yang hadir: '+missing.map(s=>s.full_name).join(', '));return;}}
      if(isDailyQiroatul){const missing=dailyStudents.filter(s=>dailyAttendance[s.id]==='present'&&[dailyReadings[s.id]?.qiroatul_kelancaran,dailyReadings[s.id]?.qiroatul_makhraj,dailyReadings[s.id]?.qiroatul_waqaf].some(v=>v===''||v===null||v===undefined||!Number.isInteger(Number(v))||Number(v)<0||Number(v)>100));if(missing.length){setError('Tiga komponen penilaian Qiroatul Quran wajib diisi 0–100 untuk setiap santri yang hadir: '+missing.map(s=>s.full_name).join(', '));return;}}
      if(isIqroClass){const missing=dailyStudents.filter(s=>dailyAttendance[s.id]==='present'&&(dailyReadings[s.id]?.score===''||dailyReadings[s.id]?.score===null||dailyReadings[s.id]?.score===undefined||!Number.isInteger(Number(dailyReadings[s.id]?.score))||Number(dailyReadings[s.id]?.score)<0||Number(dailyReadings[s.id]?.score)>100));if(missing.length){setError('Nilai pembelajaran Iqro’ wajib diisi 0–100 untuk setiap santri yang hadir: '+missing.map(s=>s.full_name).join(', '));return;}}
      if(isIqroClass){const missingPosition=dailyStudents.filter(s=>dailyAttendance[s.id]==='present'&&!dailyReadings[s.id]?.repeat_required&&(!String(dailyReadings[s.id]?.iqro_jilid||'').trim()||!String(dailyReadings[s.id]?.iqro_page||'').trim()));if(missingPosition.length){setError('Jilid dan halaman bacaan Iqra wajib diisi untuk setiap santri yang hadir: '+missingPosition.map(s=>s.full_name).join(', '));return;}}
    }
    setDailyLoading(true);setError('');setNotice('');
    try{
      const attendanceRows=dailyStudents.map(s=>({student_id:s.id,status:dailyAttendance[s.id]||'present'}));
      const readingRows=dailyStudents.filter(s=>dailyAttendance[s.id]==='present').map(s=>{const v=dailyReadings[s.id]||{};const filled=x=>x!==''&&x!==null&&x!==undefined&&Number.isInteger(Number(x))&&Number(x)>=0&&Number(x)<=100;const praComplete=filled(v.bacaan_score)&&filled(v.tajwid_score);const qiroatulComplete=filled(v.qiroatul_kelancaran)&&filled(v.qiroatul_makhraj)&&filled(v.qiroatul_waqaf);return {student_id:s.id,subject:(String(dailyClass?.level||'').toLowerCase().includes('iqro')||String(dailyClass?.level||'').toLowerCase().includes('iqra'))?'Bacaan Iqra':"Bacaan Al-Qur'an",previous_position:v.previous_position||null,current_position:isDailyQuranShared?(([dailySharedPosition.juz&&`Juz ${dailySharedPosition.juz}`,dailySharedPosition.surah&&`Surah ${dailySharedPosition.surah}`,dailySharedPosition.page&&`Halaman ${dailySharedPosition.page}`].filter(Boolean).join(' · '))||null):(v.repeat_required?(v.repeat_position||v.previous_position||v.current_position||null):((dailyLevel.includes('iqro')||dailyLevel.includes('iqra'))?(([v.iqro_jilid&&`Jilid ${v.iqro_jilid}`,v.iqro_page&&`Halaman ${v.iqro_page}`].filter(Boolean).join(' · '))||null):(v.current_position||null))),score:isDailyPraQuran?(praComplete?Math.round(Number(v.bacaan_score)*0.6+Number(v.tajwid_score)*0.4):null):isDailyQiroatul?(qiroatulComplete?Math.round((Number(v.qiroatul_kelancaran)*0.65+Number(v.qiroatul_makhraj)*0.25+Number(v.qiroatul_waqaf)*0.10)*100)/100:null):(filled(v.score)?Number(v.score):null),correction_note:isDailyPraQuran?JSON.stringify({pra_quran:{bacaan_score:filled(v.bacaan_score)?Number(v.bacaan_score):null,tajwid_score:filled(v.tajwid_score)?Number(v.tajwid_score):null,weight_bacaan:60,weight_tajwid:40}}):isDailyQiroatul?JSON.stringify({qiroatul_quran:{kelancaran_score:filled(v.qiroatul_kelancaran)?Number(v.qiroatul_kelancaran):null,makhraj_score:filled(v.qiroatul_makhraj)?Number(v.qiroatul_makhraj):null,waqaf_score:filled(v.qiroatul_waqaf)?Number(v.qiroatul_waqaf):null,weight_kelancaran:65,weight_makhraj:25,weight_waqaf:10}}):(v.correction_note||null),teacher_note:v.teacher_note||null};});
      const pendingIds=dailyTaught.filter(id=>!dailyDone.includes(id));
      // Keep detail rows for every selected item in this meeting, including items already
      // completed by this meeting; only pending items may advance class-level progress.
      const detailRows=dailyTaught.map(curriculum_item_id=>({curriculum_item_id,...(dailyMaterialDetails[curriculum_item_id]||{})})).map(({topic,page_reference,teacher_note,...base})=>({...base,topic:topic||null,page_reference:page_reference||null,teacher_note:teacher_note||null}));
      const {error:saveError}=await supabase.rpc('save_academic_daily_meeting_atomic',{
        p_institution_id:institutionId,
        p_meeting_id:dailyMeeting.id,
        p_attendance:attendanceRows,
        p_readings:readingRows,
        p_material_details:detailRows,
        p_material_progress:complete?pendingIds.map(curriculum_item_id=>({curriculum_item_id})):[],
        p_complete:complete,
        p_teaching_mode:dailyTeachingMode,
        p_online_meeting_url:dailyTeachingMode==='online'?(dailyMeetingUrl.trim()||null):null
      });
      if(saveError)throw saveError;
      if(complete){await openDailyMeeting();}else{setDailyMeeting(old=>old?{...old,status:'draft',session_outcome:old.session_outcome||'scheduled'}:old);}
      setError('');
      setNotice(complete?'✓ Berhasil! Pertemuan, absensi, penilaian, dan materi telah tersimpan serta pertemuan ditandai selesai.':'✓ Draft berhasil disimpan. Progres materi belum ditandai selesai; centangannya tetap tersedia untuk dilanjutkan.');
    }catch(err){setError(err?.message||'Gagal menyimpan pembelajaran. Tidak ada perubahan parsial yang disimpan.');}
    finally{setDailyLoading(false);}
  }

  const teacherAuthId = teacher => teacher?.user_id || teacherAccounts.find(a=>a.teacher_id===teacher?.id)?.user_id || '';
  const activeSubstituteTeachers = teachers.map(t=>({...t,authUserId:teacherAuthId(t)})).filter(t=>t.status==='active'&&t.active!==false&&t.authUserId&&t.authUserId!==currentUserId);
  async function submitTeacherAbsenceRequest(e){
    e.preventDefault();
    const uid=(await supabase.auth.getUser()).data.user?.id||null;
    const ownClassIds=[...new Set(assignments.filter(a=>a.teacher_user_id===uid).map(a=>a.class_id))];
    const selected=absenceClassIds.filter(id=>ownClassIds.includes(id));
    if(!selected.length){setError('Pilih minimal satu kelas yang Anda ajar.');return;}
    if(!absenceStartDate||!absenceEndDate||absenceEndDate<absenceStartDate){setError('Rentang tanggal izin tidak valid.');return;}
    const duration=Math.round((new Date(absenceEndDate+'T00:00:00').getTime()-new Date(absenceStartDate+'T00:00:00').getTime())/86400000)+1;
    if(duration>30){setError('Pengajuan izin maksimal 30 hari.');return;}
    if(duration===1&&singleDayAction==='reschedule'&&(!proposedReplacementDate||proposedReplacementDate<=absenceStartDate)){setError('Pilih tanggal penggantian setelah tanggal izin.');return;}
    if(duration===1&&singleDayAction==='substitute'&&selected.some(id=>!proposedSubstituteByClass[id])){setError('Pilih guru pengganti untuk setiap kelas yang ditinggalkan.');return;}
    if(duration>1&&!absenceReason.trim()){setError('Tuliskan alasan izin.');return;}
    if(duration>1&&selected.some(id=>!proposedSubstituteByClass[id])){setError('Cuti harus mengusulkan guru pengganti untuk setiap kelas.');return;}
    const requestType=duration===1?'single_meeting':duration<=7?'short_leave':'long_leave';
    setBusy(true);setError('');setNotice('');
    const payload={institution_id:institutionId,requested_by:uid,start_date:absenceStartDate,end_date:absenceEndDate,class_ids:selected,reason:absenceReason.trim()||'Izin satu hari',request_type:requestType,status:'pending',single_day_action:duration===1?singleDayAction:null,proposed_replacement_date:duration===1&&singleDayAction==='reschedule'?proposedReplacementDate:null,proposed_substitutes:(duration>1||singleDayAction==='substitute')?Object.fromEntries(selected.map(id=>[id,proposedSubstituteByClass[id]])):{}};
    const query=editingAbsenceRequest
      ? supabase.from('academic_teacher_absence_requests').update({start_date:payload.start_date,end_date:payload.end_date,class_ids:payload.class_ids,reason:payload.reason,request_type:payload.request_type,single_day_action:payload.single_day_action,proposed_replacement_date:payload.proposed_replacement_date,proposed_substitutes:payload.proposed_substitutes}).eq('id',editingAbsenceRequest.id).eq('requested_by',uid).eq('status','pending').select('id')
      : supabase.from('academic_teacher_absence_requests').insert(payload);
    const {data:saved,error:e1}=await query;
    if(e1)setError((editingAbsenceRequest?'Perubahan pengajuan':'Pengajuan izin')+' gagal: '+e1.message);
    else if(editingAbsenceRequest&&!saved?.length)setError('Pengajuan tidak dapat diedit karena statusnya sudah berubah. Muat ulang riwayat.');
    else{setNotice(editingAbsenceRequest?'Pengajuan berhasil diperbarui.':'Pengajuan berhasil dikirim kepada admin.');setEditingAbsenceRequest(null);setAbsenceReason('');setAbsenceClassIds([]);setProposedReplacementDate('');setProposedSubstituteByClass({});await loadAll();}
    setBusy(false);
  }
  async function approveLongLeave(r){
    const choices=leaveSubstituteByRequest[r.id]||r.proposed_substitutes||{};
    if((r.class_ids||[]).some(classId=>!leaveSubstituteConfirmed[r.id]?.[classId])){setError('Konfirmasikan kesediaan calon pengganti untuk setiap kelas terlebih dahulu.');return;}
    const classesToCover=(r.class_ids||[]).map(classId=>({class_id:classId,substitute_teacher_user_id:choices[classId]}));
    if(!classesToCover.length){setError('Pengajuan tidak memiliki kelas yang dapat ditugaskan.');return;}
    if(classesToCover.some(x=>!x.substitute_teacher_user_id)){setError('Pilih guru pengganti untuk setiap kelas.');return;}
    const eligible=classesToCover.every(x=>teachers.some(t=>t.user_id===x.substitute_teacher_user_id&&t.user_id!==r.requested_by&&t.status==='active'&&t.active!==false));
    if(!eligible){setError('Pastikan semua guru pengganti berstatus aktif.');return;}
    setBusy(true);setError('');setNotice('');
    const {data,error}=await supabase.rpc('approve_academic_long_leave_atomically',{
      p_request_id:r.id,
      p_assignments:classesToCover
    });
    if(error){
      setError('Persetujuan cuti tidak berhasil: '+error.message);
      setBusy(false);
      return;
    }
    setNotice('Cuti disetujui. Guru pengganti sementara ditetapkan per kelas; penugasan guru utama tetap tersimpan.');
    await loadAll();setBusy(false);
  }
  async function approveSingleDayAbsence(r){
    if(r.request_type!=='single_meeting'||!['holiday','reschedule'].includes(r.single_day_action)){setError('Jenis pengajuan satu hari tidak dikenali.');return;}
    if(r.single_day_action==='reschedule'&&!r.proposed_replacement_date){setError('Tanggal pengganti belum diajukan.');return;}
    setBusy(true);setError('');setNotice('');
    const {data,error}=await supabase.rpc('approve_academic_single_day_absence_atomically',{p_request_id:r.id});
    if(error){
      setError('Persetujuan izin tidak berhasil: '+error.message);
      setBusy(false);
      return;
    }
    setNotice(r.single_day_action==='holiday'?'Pengajuan izin disetujui. Jika belum ada jadwal pertemuan pada tanggal tersebut, persetujuan tetap tersimpan tanpa membuat pertemuan fiktif.':'Pengajuan disetujui. Jadwal pengganti berhasil dibuat.');
    await loadAll();setBusy(false);
  }
  async function cancelTeacherAbsence(r){
    if(busy||r.status!=='pending')return;
    if(!window.confirm('Batalkan pengajuan izin/cuti ini? Pengajuan yang dibatalkan tidak dapat disetujui admin.'))return;
    setBusy(true);setError('');setNotice('');
    const {data,error:e}=await supabase.from('academic_teacher_absence_requests').update({status:'cancelled'}).eq('id',r.id).eq('requested_by',currentUserId).eq('status','pending').select('id');
    if(e)setError('Pengajuan gagal dibatalkan: '+e.message);
    else if(!data?.length)setError('Pengajuan tidak dapat dibatalkan karena statusnya sudah berubah. Muat ulang riwayat.');
    else{setNotice('Pengajuan berhasil dibatalkan.');if(editingAbsenceRequest?.id===r.id)setEditingAbsenceRequest(null);await loadAll();}
    setBusy(false);
  }
  function editTeacherAbsence(r){
    if(r.status!=='pending')return;
    setEditingAbsenceRequest(r);setAbsenceStartDate(r.start_date);setAbsenceEndDate(r.end_date);setAbsenceClassIds(r.class_ids||[]);setAbsenceReason(r.reason==='Izin satu hari'?'':(r.reason||''));setSingleDayAction(r.single_day_action||'reschedule');setProposedReplacementDate(r.proposed_replacement_date||'');setProposedSubstituteByClass(r.proposed_substitutes||{});setError('');setNotice('Form pengajuan dimuat untuk diedit.');
    window.scrollTo?.({top:0,behavior:'smooth'});
  }
  async function restoreApprovedHoliday(r){
    if(r.status!=='approved'||r.request_type!=='single_meeting'||r.single_day_action!=='holiday'){setError('Hanya persetujuan libur satu hari yang dapat dipulihkan.');return;}
    if(!window.confirm('Pulihkan jadwal kelas pada '+r.start_date+'? Guru akan dapat membuka kembali Pembelajaran Harian untuk kelas dan tanggal ini.'))return;
    setBusy(true);setError('');setNotice('');
    const {data,error}=await supabase.rpc('restore_academic_approved_holiday_atomically',{p_request_id:r.id});
    if(error){
      setError('Pemulihan jadwal gagal: '+error.message);
      setBusy(false);
      return;
    }
    setNotice('Jadwal berhasil dipulihkan. Guru dapat membuka kembali Pembelajaran Harian pada kelas dan tanggal tersebut. Riwayat pengajuan tetap tersimpan sebagai dibatalkan/dipulihkan.');
    await loadAll();setBusy(false);
  }
  async function rejectTeacherAbsence(r){
    const uid=(await supabase.auth.getUser()).data.user?.id||null;
    setBusy(true);setError('');setNotice('');
    const {error:e1}=await supabase.from('academic_teacher_absence_requests').update({
      status:'rejected',reviewed_by:uid,reviewed_at:new Date().toISOString(),admin_note:'Ditolak oleh admin'
    }).eq('id',r.id).eq('status','pending');
    if(e1)setError('Penolakan gagal: '+e1.message);
    else{setNotice('Pengajuan berhasil ditolak.');await loadAll();}
    setBusy(false);
  }
  function exportTeachingRecapCsv(){
    const isHeld=x=>x.session_outcome==='held'||x.status==='completed';
    const actualTeacherId=x=>isHeld(x)?(x.last_taught_by_user_id||x.substitute_teacher_user_id||x.teacher_user_id):x.teacher_user_id;
    const rows=recapRows.filter(x=>(recapTeacherId==='all'||actualTeacherId(x)===recapTeacherId)&&(recapClassId==='all'||x.class_id===recapClassId));
    const name=id=>teachers.find(t=>t.user_id===id)?.full_name||'—';
    const status=x=>x.session_outcome==='cancelled_no_replacement'?'Libur / batal':x.session_outcome==='rescheduled'?'Pengalihan tidak terlaksana':x.session_outcome==='held'&&x.rescheduled_from_meeting_id?'Terlaksana · pengalihan jadwal':x.session_outcome==='held'||x.status==='completed'?'Terlaksana':'Terjadwal';
    const data=[['Tanggal','Kelas','Guru utama','Guru aktual','Status','Catatan'],...rows.map(x=>[x.meeting_date,classes.find(c=>c.id===x.class_id)?.name||'Kelas',name(x.teacher_user_id),name(actualTeacherId(x)),status(x),x.outcome_reason||''])];
    const csv='\\uFEFF'+data.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\\r\\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download='rekap-mengajar-'+recapMonth+'.csv';document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
  }
  async function loadTeachingRecap(){
    if(!recapMonth)return;
    const [year,month]=recapMonth.split('-').map(Number);
    const from=year+'-'+String(month).padStart(2,'0')+'-01';
    const last=new Date(year,month,0).getDate();
    const to=year+'-'+String(month).padStart(2,'0')+'-'+String(last).padStart(2,'0');
    setRecapLoading(true);setError('');
    const {data,error:e}=await supabase.from('academic_meetings')
      .select('id,class_id,meeting_date,status,teacher_user_id,substitute_teacher_user_id,last_taught_by_user_id,session_outcome,outcome_reason,rescheduled_from_meeting_id')
      .eq('institution_id',institutionId).gte('meeting_date',from).lte('meeting_date',to)
      .order('meeting_date',{ascending:true}).limit(5000);
    if(e)setError('Rekap aktivitas gagal dimuat: '+e.message);
    else setRecapRows(data||[]);
    setRecapLoading(false);
  }
  async function submitSubstitutionRequest(e){
    e.preventDefault();const uid=(await supabase.auth.getUser()).data.user?.id||null;const assigned=assignments.find(a=>a.class_id===dailyClassId);
    if(!assigned||assigned.teacher_user_id!==uid){setError('Pengajuan hanya dapat dibuat oleh guru utama kelas tersebut.');return;}
    if(!substituteTeacherId||!substitutionReason.trim()){setError('Pilih guru pengganti dan tuliskan alasan.');return;}
    setBusy(true);setError('');setNotice('');
    const {error:e1}=await supabase.from('academic_teacher_substitution_requests').insert({institution_id:institutionId,class_id:dailyClassId,period_id:dailyPeriodId,meeting_date:dailyDate,requested_by:uid,proposed_teacher_user_id:substituteTeacherId,reason:substitutionReason.trim(),status:'pending'});
    if(e1)setError('Pengajuan gagal: '+e1.message);else{setNotice('Pengajuan terkirim ke admin.');setSubstituteTeacherId('');setSubstitutionReason('');await loadAll();}setBusy(false);
  }
  async function reviewSubstitutionRequest(r,approved){
    setBusy(true);setError('');
    if(approved){
      const {error:rpcError}=await supabase.rpc('approve_academic_substitution_request',{p_request_id:r.id});
      if(rpcError){setError(rpcError.message);setBusy(false);await loadAll();return;}
    }else{
      const uid=(await supabase.auth.getUser()).data.user?.id||null;
      const {data:updated,error:rejectError}=await supabase.from('academic_teacher_substitution_requests').update({status:'rejected',reviewed_by:uid,reviewed_at:new Date().toISOString()}).eq('id',r.id).eq('status','pending').select('id').maybeSingle();
      if(rejectError){setError(rejectError.message);setBusy(false);return;}
      if(!updated){setError('Pengajuan sudah diproses. Muat ulang data sebelum melanjutkan.');setBusy(false);await loadAll();return;}
    }
    setNotice(approved?'Guru pengganti disetujui.':'Pengajuan ditolak.');await loadAll();setBusy(false);
  }
  async function assignSubstituteByAdmin(){
    if(!dailyClassId||!dailyPeriodId||!dailyDate||!adminSubstituteId){setError('Pilih kelas, periode, tanggal, dan guru pengganti.');return;}
    setBusy(true);setError('');setNotice('');
    const {data:meetingId,error:rpcError}=await supabase.rpc('assign_academic_substitute_by_admin',{
      p_institution_id:institutionId,
      p_class_id:dailyClassId,
      p_period_id:dailyPeriodId,
      p_meeting_date:dailyDate,
      p_substitute_teacher_user_id:adminSubstituteId,
      p_reason:adminSubstitutionReason.trim()||null
    });
    if(rpcError){setError('Penugasan gagal: '+rpcError.message);setBusy(false);await loadAll();return;}
    setNotice('Guru pengganti berhasil ditugaskan admin untuk pertemuan ini.');
    setAdminSubstituteId('');setAdminSubstitutionReason('');
    await loadAll();setBusy(false);
  }
  async function loadLearningHistory(){
    if(!historyClassId||!historyDate){setError('Pilih kelompok kelas dan tanggal acuan riwayat.');return;}
    setHistoryLoading(true);setError('');setNotice('');setHistoryMeeting(null);
    const anchor=new Date(historyDate+'T12:00:00');
    let from=new Date(anchor),to=new Date(anchor);
    if(historyRange==='week'){
      const day=(anchor.getDay()+6)%7;
      from.setDate(anchor.getDate()-day);to.setDate(from.getDate()+6);
    }else{
      from=new Date(anchor.getFullYear(),anchor.getMonth(),1,12);
      to=new Date(anchor.getFullYear(),anchor.getMonth()+1,0,12);
    }
    const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const fromDate=iso(from),toDate=iso(to);
    const {data:meetings,error:meetingError}=await supabase.from('academic_meetings').select('*').eq('class_id',historyClassId).gte('meeting_date',fromDate).lte('meeting_date',toDate).order('meeting_date',{ascending:true});
    if(meetingError){setError(meetingError.message);setHistoryLoading(false);return;}
    if(!meetings?.length){setHistoryRows([]);setHistoryAttendance([]);setHistoryReadings([]);setHistoryMaterials([]);setNotice('Belum ada pertemuan tersimpan dalam rentang tanggal tersebut.');setHistoryLoading(false);return;}
    const ids=meetings.map(x=>x.id);
    const [att,reads,materials]=await Promise.all([
      supabase.from('academic_attendance_records').select('*').in('meeting_id',ids).order('created_at'),
      supabase.from('academic_reading_evaluations').select('*').in('meeting_id',ids).order('created_at'),
      supabase.from('academic_class_material_progress').select('*').in('meeting_id',ids).order('taught_at')
    ]);
    const failed=[att,reads,materials].find(x=>x.error);
    if(failed){setError(failed.error.message);setHistoryLoading(false);return;}
    const studentIds=[...new Set([...(att.data||[]).map(x=>x.student_id),...(reads.data||[]).map(x=>x.student_id)])];
    const curriculumIds=[...new Set((materials.data||[]).map(x=>x.curriculum_item_id).filter(Boolean))];
    const [studentRows,curriculumRows]=await Promise.all([
      studentIds.length?supabase.from('academic_students').select('id,full_name,student_code').in('id',studentIds):Promise.resolve({data:[],error:null}),
      curriculumIds.length?supabase.from('academic_curriculum_items').select('id,subject,item_title,description').in('id',curriculumIds):Promise.resolve({data:[],error:null})
    ]);
    if(studentRows.error||curriculumRows.error){setError(studentRows.error?.message||curriculumRows.error?.message);setHistoryLoading(false);return;}
    const studentMap=Object.fromEntries((studentRows.data||[]).map(x=>[x.id,x]));
    const curriculumMap=Object.fromEntries((curriculumRows.data||[]).map(x=>[x.id,x]));
    const allAtt=(att.data||[]).map(x=>({...x,student:studentMap[x.student_id]}));
    const allReads=(reads.data||[]).map(x=>({...x,student:studentMap[x.student_id]}));
    const allMaterials=(materials.data||[]).map(x=>({...x,curriculum:curriculumMap[x.curriculum_item_id]}));
    const rows=meetings.map(m=>{
      const a=allAtt.filter(x=>x.meeting_id===m.id),r=allReads.filter(x=>x.meeting_id===m.id),mat=allMaterials.filter(x=>x.meeting_id===m.id);
      return {...m,attendance:a,readings:r,materials:mat,present:a.filter(x=>x.status==='present').length,excused:a.filter(x=>x.status==='excused').length,sick:a.filter(x=>x.status==='sick').length,absent:a.filter(x=>x.status==='absent').length};
    });
    setHistoryRows(rows);
    // Keep the weekly/monthly list visible until the user explicitly opens a meeting.
    setHistoryMeeting(null);
    setHistoryAttendance([]);setHistoryReadings([]);setHistoryMaterials([]);
    setHistoryStudentFilter('');
    setHistoryLoading(false);
  }
  function selectHistoryMeeting(meeting){
    setHistoryMeeting({...meeting,classInfo:classes.find(x=>x.id===meeting.class_id)});
    setHistoryAttendance(meeting.attendance||[]);setHistoryReadings(meeting.readings||[]);setHistoryMaterials(meeting.materials||[]);
  }

  const todayForExam = new Date().toISOString().slice(0,10);
  const loggedInTeacherIds = teacherAccounts.filter(a=>a.user_id===currentUserId).map(a=>a.teacher_id);
  const canExamineIqro = isTeacher && loggedInTeacherIds.length>0 && examinerAssignments.some(a=>loggedInTeacherIds.includes(a.teacher_id) && a.is_active && a.exam_scope==='iqro_to_pra_quran' && (!a.starts_on || a.starts_on<=todayForExam) && (!a.ends_on || a.ends_on>=todayForExam));
  const canExamineAnyLevel = isTeacher && loggedInTeacherIds.length>0 && examinerAssignments.some(a=>loggedInTeacherIds.includes(a.teacher_id) && a.is_active && levelExamOptions.some(o=>o.value===a.exam_scope) && (!a.starts_on || a.starts_on<=todayForExam) && (!a.ends_on || a.ends_on>=todayForExam));
  const canExamineSelectedLevel = !isTeacher || (loggedInTeacherIds.length>0 && examinerAssignments.some(a=>loggedInTeacherIds.includes(a.teacher_id) && a.is_active && a.exam_scope===levelExamType && (!a.starts_on || a.starts_on<=todayForExam) && (!a.ends_on || a.ends_on>=todayForExam)));
  const firstAssignedLevelExam = levelExamOptions.find(o=>examinerAssignments.some(a=>loggedInTeacherIds.includes(a.teacher_id) && a.is_active && a.exam_scope===o.value && (!a.starts_on || a.starts_on<=todayForExam) && (!a.ends_on || a.ends_on>=todayForExam)));
  useEffect(()=>{if(isTeacher && tab==='iqroExam' && !canExamineAnyLevel)setTab('dashboard');},[isTeacher,tab,canExamineAnyLevel]);
  const tabs = isTeacher
    ? [['dashboard','Dashboard'],['students','Santri Binaan'],['daily','Pembelajaran Harian'],['leave','Pengajuan Izin & Cuti'],['history','Riwayat Pembelajaran'],['assessment','Penilaian Semester'],['nominateExam','Pengajuan Ujian'],...(canExamineAnyLevel?[['iqroExam','Ujian Kenaikan Level']]:[]),['evaluations','Riwayat & Rapor']]
    : [['dashboard','Dashboard'],['students','Data Santri'],['promotions','Kenaikan Level'],['classes','Kelompok Kelas'],['periods','Periode'],['daily','Pembelajaran Harian'],['leaveAdmin','Izin & Cuti Guru'],['teachingRecap','Rekap Mengajar'],['history','Riwayat Pembelajaran'],['assessment','Penilaian Semester'],['iqroExam','Ujian Kenaikan Level'],['evaluations','Riwayat & Rapor'],['assignments','Akun & Penugasan'],['examiners','Manajemen Penguji'],['teachers','Data Pengajar'],['reportSettings','Identitas Rapor'],['curriculum','Bank Materi'],['reportSettings','Tanda Tangan Rapor']];

  return <section style={{ marginTop: 16, color: '#24412f' }}>
    {teacherStatusDialog&&<div onClick={e=>e.stopPropagation()} style={{position:'fixed',inset:0,zIndex:2147483000,background:'rgba(20,48,34,.42)',display:'flex',alignItems:'center',justifyContent:'center',padding:18,pointerEvents:'auto',isolation:'isolate'}}><div onClick={e=>e.stopPropagation()} role="dialog" aria-modal="true" style={{...panel,position:'relative',zIndex:1,pointerEvents:'auto',width:'100%',maxWidth:430,borderRadius:18,boxShadow:'0 16px 48px rgba(20,48,34,.22)',padding:20}}>
      <div style={{fontSize:11,letterSpacing:1,color:'#a27d35',fontWeight:800}}>AKADEMIK MQKU</div>
      <h3 style={{margin:'5px 0 8px',color:'#174c35'}}>{teacherStatusDialog.status==='active'?'Aktifkan Kembali Pengajar':teacherStatusDialog.status==='leave'?'Tetapkan Cuti Pengajar':'Tetapkan Off Pengajar'}</h3>
      <p style={{fontSize:14,color:'#607267',marginTop:0}}>{teacherStatusDialog.item.full_name}</p>
      <label style={{display:'block',marginBottom:12}}><span style={labelStyle}>{teacherStatusDialog.status==='active'?'Tanggal aktif kembali':'Tanggal mulai Off / Cuti'} *</span><input required type="date" style={fieldStyle} value={teacherStatusDate} onChange={e=>setTeacherStatusDate(e.target.value)}/></label>
      {teacherStatusDialog.status!=='active'&&<label style={{display:'block'}}><span style={labelStyle}>Catatan / alasan *</span><textarea rows={3} required style={{...fieldStyle,resize:'vertical'}} value={teacherStatusReason} onChange={e=>setTeacherStatusReason(e.target.value)} placeholder="Tuliskan alasan Off / Cuti"/></label>}
      {error&&<div role="alert" style={{marginTop:12,padding:10,borderRadius:9,background:'#fff1ef',color:'#a33b32',fontSize:12}}>{error}</div>}<div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:18}}><button type="button" style={softBtn} disabled={busy} onClick={()=>{setTeacherStatusDialog(null);setError('');}}>Batal</button><button type="button" style={{...btn,position:'relative',zIndex:2,pointerEvents:'auto'}} disabled={busy} onClick={submitTeacherStatus}>{busy?'Menyimpan...':'Simpan perubahan'}</button></div>
    </div></div>}
    {teacherAccountDialog&&<div onClick={e=>e.stopPropagation()} style={{position:'fixed',inset:0,zIndex:2147483000,background:'rgba(20,48,34,.48)',display:'flex',alignItems:'center',justifyContent:'center',padding:18}}><form onSubmit={submitTeacherAccount} role='dialog' aria-modal='true' style={{...panel,width:'100%',maxWidth:430,borderRadius:18,padding:20,boxShadow:'0 16px 48px rgba(20,48,34,.22)'}}><div style={{fontSize:11,letterSpacing:1,color:'#a27d35',fontWeight:800}}>AKUN PENGAJAR MQKU</div><h3 style={{margin:'6px 0 4px',color:'#174c35'}}>{teacherAccountDialog.action==='create'?'Buat akun login':'Reset password akun'}</h3><p style={{fontSize:13,color:'#68796d',marginTop:0}}>{teacherAccountDialog.teacher.full_name}</p><label style={{display:'grid',gap:5,marginTop:12}}><span style={labelStyle}>Username *</span><input required minLength={3} maxLength={24} pattern='[a-z0-9._-]+' autoCapitalize='none' autoCorrect='off' style={{...fieldStyle,width:'100%',boxSizing:'border-box'}} value={teacherAccountForm.username} disabled={teacherAccountDialog.action==='reset'} onChange={e=>setTeacherAccountForm({...teacherAccountForm,username:e.target.value.toLowerCase()})} placeholder='contoh: abu.dzarr'/></label><label style={{display:'grid',gap:5,marginTop:12}}><span style={labelStyle}>Password awal / password baru *</span><input required type='password' minLength={10} autoComplete='new-password' style={{...fieldStyle,width:'100%',boxSizing:'border-box'}} value={teacherAccountForm.password} onChange={e=>setTeacherAccountForm({...teacherAccountForm,password:e.target.value})} placeholder='Minimal 10 karakter'/></label><p style={{fontSize:11,color:'#718075',lineHeight:1.5}}>Password hanya diproses oleh Supabase Auth. Jangan gunakan password yang sama dengan akun pribadi.</p><div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:16}}><button type='button' style={softBtn} disabled={busy} onClick={()=>setTeacherAccountDialog(null)}>Batal</button><button type='submit' style={btn} disabled={busy}>{busy?'Memproses...':teacherAccountDialog.action==='create'?'Buat akun':'Reset password'}</button></div></form></div>}
    {statusDialog&&<div onClick={e=>e.stopPropagation()} style={{position:'fixed',inset:0,zIndex:2147483000,background:'rgba(20,48,34,.42)',display:'flex',alignItems:'center',justifyContent:'center',padding:18,pointerEvents:'auto',isolation:'isolate'}}><div role="dialog" aria-modal="true" style={{...panel,position:'relative',zIndex:1,pointerEvents:'auto',width:'100%',maxWidth:430,borderRadius:18,boxShadow:'0 16px 48px rgba(20,48,34,.22)',padding:20}}><div style={{fontSize:11,letterSpacing:1,color:'#a27d35',fontWeight:800}}>AKADEMIK MQKU</div><h3 style={{margin:'5px 0 8px',color:'#174c35'}}>{statusDialog.active?'Off / Cuti Santri':'Aktifkan Kembali Santri'}</h3><p style={{fontSize:14,color:'#607267',marginTop:0}}>{statusDialog.full_name}</p>{statusDialog.active&&<label style={{display:'block',marginBottom:12}}><span style={labelStyle}>Catatan / alasan Off / Cuti *</span><textarea required rows={3} style={{...fieldStyle,resize:'vertical'}} value={statusReason} onChange={e=>setStatusReason(e.target.value)} placeholder="Tuliskan alasan Off / Cuti"/></label>}<label style={{display:'block'}}><span style={labelStyle}>Tanggal berlaku *</span><input required type="date" style={fieldStyle} value={statusDate} onChange={e=>setStatusDate(e.target.value)}/></label><div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:18}}><button type="button" style={softBtn} disabled={busy} onClick={()=>setStatusDialog(null)}>Batal</button><button type="button" style={btn} disabled={busy} onClick={submitStudentStatus}>{busy?'Menyimpan...':'Simpan perubahan'}</button></div></div></div>}
{error && <div role="alert" style={{ ...panel, marginTop: 12, borderColor: '#edc9c5', color: '#a33b32' }}>{error}</div>}
    {notice && <div role="status" aria-live="polite" style={{position:'fixed',top:'max(16px, env(safe-area-inset-top))',left:16,right:16,zIndex:2147483001,maxWidth:560,margin:'0 auto',padding:'14px 18px',border:'1px solid #c7dfce',borderRadius:16,background:'#f4fbf5',color:'#205b3d',boxShadow:'0 10px 30px rgba(25,60,40,.18)',display:'flex',alignItems:'center',gap:10,fontWeight:700,fontSize:14}}><span style={{width:25,height:25,borderRadius:99,background:'#26724d',color:'#fff',display:'inline-flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>✓</span><span>{notice}</span><button type="button" aria-label="Tutup pemberitahuan" onClick={()=>setNotice('')} style={{marginLeft:'auto',border:0,background:'transparent',color:'#205b3d',fontSize:20,cursor:'pointer'}}>×</button></div>}
    <style>{`
      .academic-nav {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:12px 0;}
      .academic-nav button {min-height:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:8px 5px!important;border-radius:12px!important;font-size:11px!important;line-height:1.2!important;text-align:center;}
      .academic-nav svg {width:20px;height:20px;flex:0 0 auto;}
      .academic-metrics {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;}
      .academic-metric {min-height:94px;}
      @media(max-width:650px) {
        .academic-nav {grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;padding:9px 0;}
        .academic-nav button {min-height:61px;font-size:10px!important;}
        .academic-metrics {grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
        .academic-metric {min-height:76px!important;padding:10px!important;gap:8px!important;border-top-width:2px!important;}
        .academic-metric-icon {width:34px!important;height:34px!important;flex-basis:34px!important;border-radius:10px!important;}
        .academic-metric-icon svg {width:19px!important;height:19px!important;}
        .academic-metric-label {font-size:10px!important;}
        .academic-metric-value {font-size:22px!important;margin-top:1px!important;}
        .academic-metric-detail {font-size:9px!important;margin-top:2px!important;}
        .academic-dashboard-head {padding:12px!important;gap:10px!important;}
        .academic-dashboard-head-icon {width:40px!important;height:40px!important;border-radius:12px!important;}
        .academic-dashboard-head h2 {font-size:19px!important;}
        .academic-dashboard-head p {font-size:10px!important;line-height:1.35!important;}
      }
    `}</style>
    <div className="academic-nav">{tabs.map(([key,title]) => {
      const paths={
        dashboard:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
        students:<><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5"/></>,
        classes:<><rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="8" y="14" width="8" height="7" rx="1.5"/></>,
        periods:<><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M7 2v4M17 2v4M3 9h18"/></>,
        daily:<><path d="M4 5h16M4 10h16M4 15h10"/><path d="m16 17 2 2 4-5"/></>,
        leave:<><path d="M12 3v18M5 8h14M5 16h14"/><path d="M8 5 5 8l3 3M16 13l3 3-3 3"/></>,
        leaveAdmin:<><path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h5"/></>,
        teachingRecap:<><path d="M4 19V5M4 19h17"/><path d="M8 15v-4M13 15V7M18 15V9"/></>,
        history:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
        assessment:<><path d="M7 3h8l4 4v14H5V3z"/><path d="M14 3v5h5M8 13h8M8 17h5"/></>,
        iqroExam:<><path d="M4 4h16v16H4z"/><path d="m8 12 3 3 5-6"/></>,
        evaluations:<><path d="M5 3h14v18H5z"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
        assignments:<><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M17 8h4M19 6v4"/></>,
        examiners:<><path d="M12 3 20 7v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/><path d="m8 12 2.5 2.5L16 9"/></>,
        teachers:<><circle cx="12" cy="7" r="3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/></>,
        curriculum:<><path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
        reportSettings:<><path d="M7 3h10v18H7z"/><path d="M9 8h6M9 12h6M9 16h3"/></>
      };
      return <button key={key} onClick={() => { setTab(key); setError(''); setNotice(''); }} style={{ ...((tab===key)?btn:softBtn),minWidth:0,whiteSpace:'normal' }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[key]||<circle cx="12" cy="12" r="8"/>}</svg><span>{title}</span></button>;
    })}</div>


    {tab==='reportSettings'&&!isTeacher&&<div style={{display:'grid',gap:14}}>
      <div style={panel}>
        <h3 style={{marginTop:0}}>Identitas dan Tanda Tangan Rapor</h3>
        <p style={{fontSize:13,color:'#718075'}}>Pengaturan ini berlaku untuk seluruh rapor Akademik MQKU. Berkas tanda tangan disimpan pada penyimpanan privat dan hanya dapat dibaca anggota Akademik yang terdaftar.</p>
        {reportSettingsLoading?<p>Memuat pengaturan...</p>:<>
          <label style={{display:'grid',gap:6}}><span style={labelStyle}>Nama Pimpinan Markaz Quran</span><input style={fieldStyle} value={reportSettings.leader_name||''} onChange={e=>setReportSettings(v=>({...v,leader_name:e.target.value}))} placeholder="Masukkan nama lengkap pimpinan"/></label>
          <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',marginTop:10}}><button type="button" style={btn} disabled={reportSignatureBusy} onClick={saveReportLeaderName}>Simpan nama pimpinan</button><label style={{...softBtn,display:'inline-flex',alignItems:'center',cursor:'pointer'}}>Unggah tanda tangan pimpinan (PNG)<input type="file" accept="image/png" disabled={reportSignatureBusy} style={{display:'none'}} onChange={e=>{uploadReportSignature(e.target.files?.[0],'leader');e.target.value='';}}/></label></div>
          <p style={{fontSize:12,color:'#718075'}}>Status tanda tangan pimpinan: {reportSettings.leader_signature_path?'Sudah tersimpan':'Belum diunggah'}</p>
          <hr style={{border:0,borderTop:'1px solid #dce9df',margin:'18px 0'}}/>
          <h4 style={{margin:'0 0 8px'}}>Tanda Tangan Guru Kelas</h4>
          <label style={{display:'grid',gap:6}}><span style={labelStyle}>Pilih guru</span><MQSelect style={fieldStyle} value={reportSignatureTeacherId} onChange={e=>setReportSignatureTeacherId(e.target.value)}><option value="">Pilih guru</option>{teachers.map(t=><option key={t.id} value={t.id}>{t.full_name}</option>)}</MQSelect></label>
          {reportSignatureTeacherId&&<><p style={{fontSize:12,color:'#718075'}}>Akun login: {(teachers.find(t=>t.id===reportSignatureTeacherId)?.user_id||teacherAccounts.find(a=>a.teacher_id===reportSignatureTeacherId)?.user_id)?'Terhubung':'Belum terhubung'}. Tanda tangan akan dipasangkan dengan ID guru ini.</p><label style={{...softBtn,display:'inline-flex',alignItems:'center',cursor:'pointer',marginTop:4}}>Unggah tanda tangan guru (PNG)<input type="file" accept="image/png" disabled={reportSignatureBusy} style={{display:'none'}} onChange={e=>{uploadReportSignature(e.target.files?.[0],'teacher',reportSignatureTeacherId);e.target.value='';}}/></label><p style={{fontSize:12,color:'#718075'}}>Status: {reportTeacherSignatures.some(x=>x.teacher_id===reportSignatureTeacherId)?'Sudah tersimpan':'Belum diunggah'}</p></>}
        </>}
      </div>
    </div>}

    {tab==='dashboard' && (()=>{
      const activeStudents=students.filter(x=>x.active!==false).length;
      const inactiveStudents=students.length-activeStudents;
      const activeClasses=classes.filter(x=>x.active!==false).length;
      const activeTeachers=teachers.filter(x=>x.active!==false).length;
      const completedMeetings=meetings.filter(x=>x.status==='completed').length;
      const totalMeetings=meetings.length;
      const totalPresent=attendanceSummaries.reduce((n,x)=>n+Number(x.meetings_present||0),0);
      const totalAttendance=attendanceSummaries.reduce((n,x)=>n+Number(x.meetings_total||0),0);
      const attendanceRate=pct(totalPresent,totalAttendance);
      const recentMeetings=meetings.slice(0,5);
      const recentEvaluations=evaluations.slice(0,5);
      const metricIcons={
        'Total santri':<><circle cx="9" cy="8" r="3"/><path d="M3 19v-1a6 6 0 0 1 12 0v1"/><path d="M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V19"/></>,
        'Santri aktif':<><path d="M5 12.5 9.5 17 19 7.5"/><circle cx="12" cy="12" r="9"/></>,
        'Off / Cuti':<><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></>,
        'Kelompok aktif':<><rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="8" y="14" width="8" height="7" rx="1.5"/></>,
        'Pengajar aktif':<><circle cx="12" cy="7" r="3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1M18 5l2 2-2 2"/></>,
        'Penilaian tersimpan':<><path d="M7 3h8l4 4v14H5V3z"/><path d="M14 3v5h5M8 13h8M8 17h5"/></>,
        'Pertemuan selesai':<><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M7 2v4M17 2v4M3 9h18M8 14l2.5 2.5L16 11"/></>,
        'Kehadiran':<><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 5-6"/></>
      };
      const metric=(label,value,detail,color='#246b48')=><div className="academic-metric" style={{...panel,padding:'13px 12px',borderTop:'3px solid '+color,minWidth:0,display:'flex',alignItems:'center',gap:10,boxShadow:'0 5px 18px rgba(30,70,42,.055)'}}>
        <div className="academic-metric-icon" style={{width:38,height:38,flex:'0 0 38px',borderRadius:12,background:color+'16',color,display:'grid',placeItems:'center'}}>
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{metricIcons[label]||<circle cx="12" cy="12" r="8"/>}</svg>
        </div>
        <div style={{minWidth:0,flex:1}}>
          <div className="academic-metric-label" style={{fontSize:11,fontWeight:650,color:'#718075'}}>{label}</div>
          <div className="academic-metric-value" style={{fontSize:24,lineHeight:1.1,fontWeight:850,color,marginTop:2}}>{value}</div>
          <div className="academic-metric-detail" style={{fontSize:9,color:'#849087',marginTop:2,lineHeight:1.25}}>{detail}</div>
        </div>
      </div>;
      const dashHeading=(icon,title,subtitle)=> <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:13}}>
        <div style={{width:34,height:34,borderRadius:11,background:'#edf5ef',color:'#246b48',display:'grid',placeItems:'center',flexShrink:0}}>
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
        </div>
        <div><h3 style={{margin:0,fontSize:15,color:'#214c34'}}>{title}</h3>{subtitle&&<div style={{fontSize:11,color:'#879389',marginTop:2}}>{subtitle}</div>}</div>
      </div>;
      return <div style={{display:'grid',gap:14}}>
        <div className="academic-dashboard-head" style={{...panel,background:'linear-gradient(115deg,#eaf5ed,#fff)',borderColor:'#dce9df',padding:'16px 18px',display:'flex',alignItems:'center',gap:14}}>
          <div className="academic-dashboard-head-icon" style={{width:48,height:48,borderRadius:15,background:'#176b49',color:'#fff',display:'grid',placeItems:'center',flexShrink:0}}>
            <svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 20h18M5 17V9m7 8V4m7 13v-6"/></svg>
          </div>
          <div><div style={{fontSize:10,letterSpacing:1.4,color:'#a27d35',fontWeight:800}}>RINGKASAN AKADEMIK</div><h2 style={{margin:'3px 0',fontSize:22,color:'#174c35'}}>Dashboard MQKU</h2><div style={{fontSize:12,color:'#718075'}}>Pantauan kegiatan belajar dan data akademik lembaga.</div></div>
        </div>
        <div className="academic-metrics">
          {metric('Total santri',students.length,'Seluruh data santri')}
          {metric('Santri aktif',activeStudents,'Sedang mengikuti program','#16804a')}
          {metric('Off / Cuti',inactiveStudents,'Tidak aktif sementara','#b65a50')}
          {metric('Kelompok aktif',activeClasses,'Dari '+classes.length+' kelompok','#3b6f9b')}
          {metric('Pengajar aktif',activeTeachers,'Dari '+teachers.length+' pengajar','#8b6b32')}
          {metric('Penilaian tersimpan',evaluations.length,'Catatan evaluasi santri','#6c5a9b')}
          {metric('Pertemuan selesai',completedMeetings,'Dari '+totalMeetings+' pertemuan tercatat','#168078')}
          {metric('Kehadiran',attendanceRate+'%','Berdasarkan rekap presensi','#16804a')}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,300px),1fr))',gap:14,alignItems:'stretch'}}>
          <div style={{...panel,padding:18}}>
            {dashHeading(<><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></>,'Komposisi santri','Perbandingan status santri aktif dan off/cuti')}
            <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:22,flexWrap:'wrap'}}>
              <div style={{position:'relative',width:142,height:142,flexShrink:0}}>
                <svg viewBox="0 0 120 120" width="142" height="142" style={{transform:'rotate(-90deg)'}}>
                  <circle cx="60" cy="60" r="46" fill="none" stroke="#f0d9d6" strokeWidth="13"/>
                  <circle cx="60" cy="60" r="46" fill="none" stroke="#238052" strokeWidth="13" strokeDasharray={String((activeStudents/Math.max(students.length,1))*289.03)+' 289.03'} strokeLinecap="round"/>
                </svg>
                <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}><b style={{fontSize:25,color:'#174c35'}}>{students.length}</b><span style={{fontSize:10,color:'#718075'}}>Santri</span></div>
              </div>
              <div style={{display:'grid',gap:12,minWidth:112}}>
                <div><span style={{display:'inline-block',width:9,height:9,borderRadius:9,background:'#238052',marginRight:7}}/><b style={{color:'#238052'}}>{activeStudents}</b><div style={{fontSize:12,color:'#718075'}}>Aktif</div></div>
                <div><span style={{display:'inline-block',width:9,height:9,borderRadius:9,background:'#c8756b',marginRight:7}}/><b style={{color:'#b65a50'}}>{inactiveStudents}</b><div style={{fontSize:12,color:'#718075'}}>Off / Cuti</div></div>
              </div>
            </div>
          </div>
          <div style={{...panel,padding:18}}>
            {dashHeading(<><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 5-6"/></>,'Kehadiran santri','Ringkasan presensi yang tersimpan')}
            {[
              ['Hadir',attendanceSummaries.reduce((n,x)=>n+Number(x.meetings_present||0),0),'#238052'],
              ['Izin',attendanceSummaries.reduce((n,x)=>n+Number(x.meetings_excused||0),0),'#c39a45'],
              ['Sakit',attendanceSummaries.reduce((n,x)=>n+Number(x.meetings_sick||0),0),'#5485ad'],
              ['Alfa',attendanceSummaries.reduce((n,x)=>n+Number(x.meetings_absent||0),0),'#c8756b']
            ].map(([label,value,color])=><div key={label} style={{marginBottom:11}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:5}}><span style={{color:'#607267'}}>{label}</span><b style={{color:'#24412f'}}>{value}</b></div>
              <div style={{height:9,background:'#edf1ed',borderRadius:20,overflow:'hidden'}}><div style={{height:'100%',width:((Number(value)/Math.max(attendanceSummaries.reduce((n,x)=>n+Number(x.meetings_total||0),0),1))*100)+'%',background:color,borderRadius:20}}/></div>
            </div>)}
            <div style={{fontSize:11,color:'#849087',marginTop:5}}>Berdasarkan rekap presensi tersimpan.</div>
          </div>
        </div>
        <div style={{...panel,padding:18}}>
          {dashHeading(<><rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="8" y="14" width="8" height="7" rx="1.5"/></>,'Sebaran santri per kelompok kelas','Jumlah santri pada setiap kelompok')}
          {classes.length?classes.slice(0,8).map(c=>{
            const count=students.filter(s=>s.class_id===c.id).length;
            const maxCount=Math.max(...classes.map(k=>students.filter(s=>s.class_id===k.id).length),1);
            return <div key={c.id} style={{display:'grid',gridTemplateColumns:'minmax(88px,1fr) 2fr 28px',alignItems:'center',gap:9,marginBottom:10}}>
              <span style={{fontSize:12,color:'#607267',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{c.name}</span>
              <div style={{height:10,background:'#edf1ed',borderRadius:20,overflow:'hidden'}}><div style={{height:'100%',width:((count/maxCount)*100)+'%',background:'#2b7954',borderRadius:20}}/></div>
              <b style={{fontSize:12,textAlign:'right',color:'#174c35'}}>{count}</b>
            </div>;
          }):<div style={{fontSize:13,color:'#718075'}}>Belum ada kelompok kelas.</div>}
          <div style={{fontSize:11,color:'#849087',marginTop:4}}>Jumlah santri berdasarkan kelompok yang tercatat.</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,300px),1fr))',gap:14}}>
          <div style={{...panel,padding:18}}>{dashHeading(<><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M7 2v4M17 2v4M3 9h18"/></>,'Pertemuan terbaru','Aktivitas kelas terakhir')}{recentMeetings.length?recentMeetings.map(m=><div key={m.id} style={{padding:'9px 0',borderBottom:'1px solid #edf1ed',display:'flex',justifyContent:'space-between',gap:8,fontSize:13}}><div><b>{classes.find(c=>c.id===m.class_id)?.name||'Kelompok kelas'}</b><div style={{fontSize:11,color:'#718075'}}>{m.meeting_date}</div></div><span style={{fontSize:11,color:m.status==='completed'?'#24734a':'#9a7135'}}>{m.status==='completed'?'Selesai':'Draft'}</span></div>):<div style={{fontSize:13,color:'#718075'}}>Belum ada pertemuan tercatat.</div>}</div>
          <div style={{...panel,padding:18}}>{dashHeading(<><path d="M7 3h8l4 4v14H5V3z"/><path d="M14 3v5h5M8 13h8M8 17h5"/></>,'Penilaian terbaru','Catatan evaluasi santri terakhir')}{recentEvaluations.length?recentEvaluations.map(e=><div key={e.id} style={{padding:'9px 0',borderBottom:'1px solid #edf1ed',fontSize:13}}><b>{e.academic_students?.full_name||students.find(x=>x.id===e.student_id)?.full_name||'Santri'}</b><div style={{fontSize:11,color:'#718075'}}>{rubrics.find(r=>r.id===e.rubric_id)?.title||'Evaluasi'} · {e.assessment_date}</div></div>):<div style={{fontSize:13,color:'#718075'}}>Belum ada penilaian tersimpan.</div>}</div>
        </div>
        <div style={{...panel,display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><div><b style={{fontSize:14}}>Data belum terbaru?</b><div style={{fontSize:12,color:'#718075'}}>Muat ulang untuk mengambil ringkasan terkini dari database.</div></div><button type="button" style={softBtn} onClick={loadAll}>↻ Muat ulang dashboard</button></div>
      </div>;
    })()}

    {tab==='students' && <div style={panel}>
      {!isTeacher && <><h3 style={{ marginTop:0 }}>{editingStudent?'Edit data santri':'Tambah data santri'}</h3>
      <form onSubmit={saveStudent} style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:10 }}>
        <label><span style={labelStyle}>Nama lengkap *</span><input style={fieldStyle} required value={studentForm.full_name} onChange={e=>setStudentForm({...studentForm,full_name:e.target.value})}/></label>
        <label><span style={labelStyle}>Jenis kelamin *</span><MQSelect required style={fieldStyle} value={studentForm.gender} onChange={e=>setStudentForm({...studentForm,gender:e.target.value})}><option value="">Pilih jenis kelamin</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></MQSelect></label>
        <label><span style={labelStyle}>Tempat lahir</span><input style={fieldStyle} value={studentForm.birth_place} onChange={e=>setStudentForm({...studentForm,birth_place:e.target.value})}/></label>
        <label><span style={labelStyle}>Tanggal lahir</span><input type="date" style={fieldStyle} value={studentForm.birth_date} onChange={e=>setStudentForm({...studentForm,birth_date:e.target.value})}/></label>
        <label><span style={labelStyle}>Jenjang *</span><MQSelect required disabled={!!editingStudent} style={fieldStyle} value={studentForm.level} onChange={e=>setStudentForm({...studentForm,level:e.target.value,class_id:''})}>{LEVELS.map(x=><option key={x} value={x}>{x}</option>)}</MQSelect></label>
        <label><span style={labelStyle}>Tanggal bergabung *</span><input type="date" required={!editingStudent} style={fieldStyle} value={studentForm.joined_date} onChange={e=>setStudentForm({...studentForm,joined_date:e.target.value,entry_year:e.target.value?e.target.value.slice(0,4):studentForm.entry_year})}/></label>
         <label><span style={labelStyle}>Tahun masuk MQKU *</span><input type="number" min="2000" max="2100" required style={fieldStyle} value={studentForm.entry_year} onChange={e=>setStudentForm({...studentForm,entry_year:e.target.value})}/></label>
        <label><span style={labelStyle}>Kelas {editingStudent?'(ubah melalui profil santri)':''}</span><MQSelect disabled={!!editingStudent} style={fieldStyle} value={studentForm.class_id} onChange={e=>setStudentForm({...studentForm,class_id:e.target.value})}><option value="">Pilih kelas</option>{classes.filter(c=>c.active!==false&&c.gender===studentForm.gender&&(c.level===studentForm.level || (studentForm.level==='Pra Qur’an'&&c.level==='Pra-Qur’an'))).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</MQSelect></label>
        <label><span style={labelStyle}>Nama ayah</span><input style={fieldStyle} value={studentForm.father_name} onChange={e=>setStudentForm({...studentForm,father_name:e.target.value})}/></label>
        <label><span style={labelStyle}>WhatsApp ayah</span><input style={fieldStyle} value={studentForm.father_whatsapp} onChange={e=>setStudentForm({...studentForm,father_whatsapp:e.target.value})}/></label>
        <label><span style={labelStyle}>Nama ibu</span><input style={fieldStyle} value={studentForm.mother_name} onChange={e=>setStudentForm({...studentForm,mother_name:e.target.value})}/></label>
        <label><span style={labelStyle}>WhatsApp ibu</span><input style={fieldStyle} value={studentForm.mother_whatsapp} onChange={e=>setStudentForm({...studentForm,mother_whatsapp:e.target.value})}/></label>
        <label style={{gridColumn:'1/-1'}}><span style={labelStyle}>Alamat</span><input style={fieldStyle} value={studentForm.address} onChange={e=>setStudentForm({...studentForm,address:e.target.value})}/></label>
        <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'end'}}><button style={btn} disabled={busy}>{busy?'Menyimpan...':editingStudent?'Perbarui data santri':'Simpan santri & buat nomor induk'}</button>{editingStudent&&<button type="button" style={softBtn} disabled={busy} onClick={resetStudentForm}>Batal edit</button>}</div>
      </form>
      </>}
      <h3>{isTeacher ? 'Santri binaan' : 'Daftar santri'} · {students.length}</h3>
      <div style={{display:'flex',alignItems:'center',gap:7,margin:'8px 0 5px'}}>
        <input aria-label="Cari santri" style={{...fieldStyle,flex:1,minWidth:0,padding:'8px 10px',fontSize:13,borderRadius:8}} value={studentSearch} onChange={e=>setStudentSearch(e.target.value)} placeholder="Cari nama / nomor induk / orang tua"/>
        <button type="button" style={{...softBtn,padding:'8px 11px',fontSize:12,whiteSpace:'nowrap'}} onClick={()=>setShowStudentFilters(v=>!v)}>{showStudentFilters?'Tutup filter':'Filter'}</button>
      </div>
      {showStudentFilters&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:7,margin:'6px 0'}}>
        <MQSelect aria-label="Filter status santri" style={{...fieldStyle,padding:'8px 9px',fontSize:13}} value={studentStatusFilter} onChange={e=>setStudentStatusFilter(e.target.value)}><option value="all">Semua status</option><option value="active">Aktif</option><option value="inactive">Off / Cuti</option></MQSelect>
        <MQSelect aria-label="Filter jenjang" style={{...fieldStyle,padding:'8px 9px',fontSize:13}} value={studentLevelFilter} onChange={e=>setStudentLevelFilter(e.target.value)}><option value="all">Semua jenjang</option>{LEVELS.map(x=><option key={x} value={x}>{x}</option>)}</MQSelect>
        <MQSelect aria-label="Filter kelas" style={{...fieldStyle,padding:'8px 9px',fontSize:13}} value={studentClassFilter} onChange={e=>setStudentClassFilter(e.target.value)}><option value="all">Semua kelas</option>{classes.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</MQSelect>
      </div>}
      <div style={{fontSize:11,color:'#64766a',marginBottom:7}}>Menampilkan {visibleStudents.length} dari {students.length} santri</div>
      {!isTeacher&&<div style={{...panel,margin:'10px 0',padding:13}}>
        <b>Impor banyak data santri</b><p style={{fontSize:12,color:'#718075'}}>Unduh template CSV, isi satu santri per baris, lalu unggah untuk pratinjau dan validasi.</p>
        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" style={softBtn} onClick={downloadStudentImportTemplate}>Unduh template impor</button><label style={{...btn,cursor:'pointer'}}>Pilih file CSV<input type="file" accept=".csv,text/csv" disabled={studentImportBusy} onChange={e=>previewStudentImport(e.target.files?.[0])} style={{display:'none'}}/></label></div>
        {studentImportName&&<p style={{fontSize:12}}>File: {studentImportName}</p>}
        {studentImportPreview.length>0&&<div style={{marginTop:8}}><b style={{fontSize:12}}>Pratinjau: {studentImportPreview.filter(x=>x.valid).length} valid · {studentImportPreview.filter(x=>!x.valid).length} bermasalah</b><div style={{maxHeight:220,overflowY:'auto'}}>{studentImportPreview.map(x=><div key={x.row} style={{padding:7,borderBottom:'1px solid #edf1ed',fontSize:12}}><b>Baris {x.row}: {x.name||'(tanpa nama)'}</b> <span style={{color:x.valid?'#247447':'#a13f32'}}>{x.valid?'Valid':x.errors.join(' · ')}</span></div>)}</div><button type="button" style={{...btn,width:'100%',marginTop:8}} disabled={studentImportBusy||!studentImportPreview.some(x=>x.valid)} onClick={saveStudentImport}>Impor {studentImportPreview.filter(x=>x.valid).length} santri valid</button></div>}
      </div>}
      {!isTeacher&&<div style={{display:'flex',gap:8,flexWrap:'wrap',margin:'8px 0 12px'}}>
        <button type="button" style={{...btn,flex:'1 1 150px'}} onClick={exportStudentsCsv}>⬇ Unduh Excel (CSV)</button>
        <button type="button" style={{...btn,flex:'1 1 190px',background:'#a27d35'}} onClick={exportMuhaffizhCsv}>⇧ Kirim Data Pra Tahfizh/Tahfizh</button>
        <button type="button" style={{...softBtn,flex:'1 1 130px'}} onClick={printStudentList}>🖨 Cetak Data Santri</button>
      </div>}
      {!isTeacher&&<div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:10,margin:'10px 0 14px'}}><div style={{...panel,padding:13,borderLeft:'4px solid #16804a'}}><div style={{fontSize:12,color:'#64766a'}}>Santri Aktif</div><div style={{fontSize:25,fontWeight:800,color:'#16804a'}}>{students.filter(x=>x.active).length}</div></div><div style={{...panel,padding:13,borderLeft:'4px solid #dc3545'}}><div style={{fontSize:12,color:'#64766a'}}>Santri Off / Cuti</div><div style={{fontSize:25,fontWeight:800,color:'#dc3545'}}>{students.filter(x=>!x.active).length}</div></div></div>}
      {profileStudent&&<div role="dialog" aria-modal="true" aria-label="Profil lengkap santri" style={{position:'fixed',inset:0,zIndex:1000,background:'rgba(10,30,18,.58)',display:'flex',alignItems:'center',justifyContent:'center',padding:12}} onClick={e=>{if(e.target===e.currentTarget)setProfileStudent(null);}}>
        <div style={{background:'#f6faf6',width:'100%',maxWidth:850,maxHeight:'92vh',overflowY:'auto',borderRadius:16,padding:16,boxShadow:'0 18px 60px rgba(0,0,0,.25)'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'start',gap:12}}>
            <div><div style={{fontSize:11,color:'#a27d35',fontWeight:800,letterSpacing:1}}>PROFIL SANTRI MQKU</div><h2 style={{margin:'4px 0',color:'#174c35'}}>{profileStudent.full_name}</h2><div style={{fontSize:12,color:'#66776b'}}>No. Induk: {profileStudent.student_number||profileStudent.student_code||'-'}</div></div>
            <button type="button" style={softBtn} onClick={()=>setProfileStudent(null)}>Tutup ✕</button>
          </div>
          {!isTeacher&&<div style={{display:'flex',justifyContent:'flex-end',marginTop:10}}><button type="button" style={btn} onClick={()=>setShowMoveForm(v=>!v)}>↗ Pindahkan kelas</button></div>}
          {showMoveForm&&!isTeacher&&<form onSubmit={moveStudentClass} style={{...panel,marginTop:10,borderColor:'#cbdccf'}}><b>Perpindahan kelas / kenaikan jenjang</b><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:9,marginTop:10}}><label><span style={labelStyle}>Jenis proses *</span><MQSelect style={fieldStyle} value={moveForm.movement_type} onChange={e=>setMoveForm({...moveForm,movement_type:e.target.value,to_class_id:''})}><option value="class_transfer">Pindah kelas (jenjang sama)</option><option value="level_promotion">Kenaikan jenjang (wajib lulus ujian)</option></MQSelect></label><label style={{position:'relative'}}><span style={labelStyle}>Kelas tujuan *</span><button type="button" style={{...fieldStyle,textAlign:'left',display:'flex',justifyContent:'space-between',alignItems:'center',background:'#fff'}} onClick={()=>setShowClassOptions(v=>!v)}>{classes.find(x=>x.id===moveForm.to_class_id)?.name||'Pilih kelas tujuan'} <span>⌄</span></button>{showClassOptions&&<div style={{position:'absolute',zIndex:30,top:'100%',left:0,right:0,marginTop:4,background:'#fff',border:'1px solid #d8e2da',borderRadius:12,boxShadow:'0 8px 24px rgba(25,60,40,.14)',maxHeight:220,overflowY:'auto'}}>{classes.filter(x=>x.active!==false&&x.id!==profileStudent.class_id&&x.gender===profileStudent.gender&&(moveForm.movement_type==='class_transfer'?x.level===(profileStudent.level||classes.find(c=>c.id===profileStudent.class_id)?.level):x.level!==(profileStudent.level||classes.find(c=>c.id===profileStudent.class_id)?.level))).map(x=><button key={x.id} type="button" onClick={()=>{setMoveForm({...moveForm,to_class_id:x.id});setShowClassOptions(false);}} style={{display:'block',width:'100%',padding:'12px',textAlign:'left',border:0,borderBottom:'1px solid #edf1ed',background:moveForm.to_class_id===x.id?'#edf5ef':'#fff',color:'#234a35',fontSize:14}}>{x.name} · {x.level}</button>)}</div>}</label><label><span style={labelStyle}>Tanggal efektif *</span><input required type="date" style={fieldStyle} value={moveForm.effective_date} onChange={e=>setMoveForm({...moveForm,effective_date:e.target.value})}/></label>{moveForm.movement_type==='level_promotion'&&<><label><span style={labelStyle}>Tanggal ujian yang dinyatakan lulus *</span><input required type="date" style={fieldStyle} value={moveForm.exam_date} onChange={e=>setMoveForm({...moveForm,exam_date:e.target.value})}/></label><label style={{gridColumn:'1/-1'}}><span style={labelStyle}>Catatan penguji (opsional)</span><input style={fieldStyle} value={moveForm.examiner_note} onChange={e=>setMoveForm({...moveForm,examiner_note:e.target.value})} placeholder="Catatan hasil ujian"/></label><div style={{gridColumn:'1/-1',fontSize:12,color:'#246b48',background:'#edf5ef',padding:10,borderRadius:8}}>Sistem akan memverifikasi hasil ujian LULUS pada tanggal tersebut. Santri tidak dapat dinaikkan jika hasil ujian tidak ditemukan atau belum lulus.</div></>}</div><label style={{display:'block',marginTop:9}}><span style={labelStyle}>Alasan / catatan</span><input style={fieldStyle} value={moveForm.reason} onChange={e=>setMoveForm({...moveForm,reason:e.target.value})} placeholder="Catatan perpindahan"/></label><div style={{display:'flex',gap:8,marginTop:10}}><button style={btn} disabled={busy}>{busy?'Menyimpan...':moveForm.movement_type==='level_promotion'?'Sahkan Kenaikan Jenjang':'Simpan perpindahan'}</button><button type="button" style={softBtn} onClick={()=>setShowMoveForm(false)}>Batal</button></div></form>}
          <div style={{display:'flex',gap:7,flexWrap:'wrap',margin:'12px 0'}}><span style={{...softBtn,cursor:'default',background:profileStudent.active===false?'#fceeee':'#eaf5ed',color:profileStudent.active===false?'#a33b32':'#246b48'}}>{profileStudent.active===false?'Off / Cuti':'Aktif'}</span><span style={{...softBtn,cursor:'default'}}>{profileStudent.level||classes.find(x=>x.id===profileStudent.class_id)?.level||'Jenjang belum diisi'}</span><span style={{...softBtn,cursor:'default'}}>{classes.find(x=>x.id===profileStudent.class_id)?.name||'Belum ada kelas'}</span></div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:10}}>
            <div style={panel}><b>Identitas</b><div style={{fontSize:13,lineHeight:1.9,marginTop:7}}>Jenis kelamin: {profileStudent.gender==='L'?'Laki-laki':profileStudent.gender==='P'?'Perempuan':profileStudent.gender||'-'}<br/>Tempat lahir: {profileStudent.birth_place||'-'}<br/>Tanggal lahir: {profileStudent.birth_date||'-'}<br/>Tanggal bergabung: {profileStudent.joined_date?new Date(profileStudent.joined_date+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'-'}<br/>Tahun masuk: {profileStudent.entry_year||'-'}<br/>Alamat: {profileStudent.address||'-'}</div></div>
            <div style={panel}><b>Orang tua / wali</b><div style={{fontSize:13,lineHeight:1.9,marginTop:7}}>Ayah: {profileStudent.father_name||'-'}<br/>WA ayah: {profileStudent.father_whatsapp||'-'}<br/>Ibu: {profileStudent.mother_name||'-'}<br/>WA ibu: {profileStudent.mother_whatsapp||'-'}</div></div>
          </div>
          {profileStudent.active===false&&<div style={{...panel,marginTop:10,borderColor:'#edcfcb'}}><b style={{color:'#9b3c35'}}>Catatan Off / Cuti</b><div style={{fontSize:13,marginTop:5}}>{profileStudent.off_reason||'Belum ada catatan.'}</div></div>}
          <div style={{...panel,marginTop:10}}><b>Riwayat Status Off / Cuti</b>{profileStatusHistory.length?profileStatusHistory.map(x=><div key={x.id} style={{padding:'9px 0',borderBottom:'1px solid #e6ede7',fontSize:13}}><b style={{color:x.status==='off'?'#9b3c35':'#167447'}}>{x.status==='off'?'Off / Cuti':'Aktif kembali'}</b><div style={{fontSize:12,color:'#718075'}}>Berlaku: {x.effective_date} · Dicatat: {new Date(x.created_at).toLocaleDateString('id-ID')}</div>{x.reason&&<div style={{marginTop:3}}>Alasan: {x.reason}</div>}</div>):<p style={{fontSize:13,color:'#718075'}}>Belum ada riwayat Off/Cuti yang tercatat. Status sebelum fitur ini tersedia tidak dibuat-buat.</p>}</div>
          <div style={{...panel,marginTop:10}}><b>Riwayat perpindahan kelas & jenjang</b>{profileClassHistory.length?profileClassHistory.map(x=><div key={x.id} style={{padding:'10px 0',borderBottom:'1px solid #e6ede7',fontSize:13}}><b>{x.from_class_name||'Belum ada kelas'} ({x.from_level||'-'}) → {x.to_class_name} ({x.to_level})</b><div style={{fontSize:12,color:'#718075'}}>Efektif: {x.effective_date} · Dicatat: {new Date(x.created_at).toLocaleDateString('id-ID')}</div>{x.reason&&<div style={{marginTop:3}}>Catatan: {x.reason}</div>}</div>):<p style={{fontSize:13,color:'#718075'}}>Belum ada riwayat perpindahan yang tercatat. Perpindahan sebelum fitur ini tersedia tidak dibuat-buat.</p>}</div>
          <div style={{...panel,marginTop:10}}><b>Rekap kehadiran per periode</b>
            {profileLoading?<p style={{fontSize:13}}>Memuat riwayat...</p>:profileData.attendance.length?<div style={{overflowX:'auto',marginTop:8}}><table style={{width:'100%',borderCollapse:'collapse',fontSize:12}}><thead><tr>{['Periode','Total','Hadir','Izin','Sakit','Alpa'].map(x=><th key={x} style={{padding:7,textAlign:'left',background:'#edf4ee'}}>{x}</th>)}</tr></thead><tbody>{profileData.attendance.map((x,i)=><tr key={i}>{[x.academic_periods?.name||'-',x.meetings_total,x.meetings_present,x.meetings_excused,x.meetings_sick,x.meetings_absent].map((v,j)=><td key={j} style={{padding:7,borderBottom:'1px solid #e4ebe5'}}>{v??0}</td>)}</tr>)}</tbody></table></div>:!profileLoading&&<p style={{fontSize:13,color:'#718075'}}>Belum ada rekap kehadiran tersimpan.</p>}
          </div>
          <div style={{...panel,marginTop:10}}><b>Riwayat evaluasi semester</b>
            {profileData.evaluations.length?profileData.evaluations.map(x=><div key={x.id} style={{padding:'10px 0',borderBottom:'1px solid #e6ede7',fontSize:13}}><b>{x.academic_rubrics?.title||'Evaluasi'}</b><div style={{color:'#718075',fontSize:12}}>{x.academic_periods?.name||'-'} · {x.assessment_date}</div><div style={{marginTop:4}}>{(x.iqra_jilid_start||x.iqra_jilid_end)?'Iqra jilid '+(x.iqra_jilid_start||'-')+' hlm '+(x.iqra_page_start||'-')+' → jilid '+(x.iqra_jilid_end||'-')+' hlm '+(x.iqra_page_end||'-'):x.memorization_target||x.memorization_progress||'Capaian belum dicatat'}</div>{x.teacher_note&&<div style={{color:'#53695a',marginTop:3}}>Catatan: {x.teacher_note}</div>}</div>):!profileLoading&&<p style={{fontSize:13,color:'#718075'}}>Belum ada evaluasi tersimpan.</p>}
          </div>
          <div style={{...panel,marginTop:10}}><b>Catatan pembelajaran harian terbaru</b>
            {profileData.readings.length?profileData.readings.map(x=><div key={x.id} style={{padding:'9px 0',borderBottom:'1px solid #e6ede7',fontSize:13}}><b>{x.subject||'Bacaan'} · {x.academic_meetings?.meeting_date||new Date(x.created_at).toLocaleDateString('id-ID')}</b><div>Posisi: {x.previous_position||'-'} → {x.current_position||'-'} · Nilai: {x.score??'-'}</div>{x.correction_note&&<div>Koreksi: {x.correction_note}</div>}{x.teacher_note&&<div>Catatan: {x.teacher_note}</div>}</div>):!profileLoading&&<p style={{fontSize:13,color:'#718075'}}>Belum ada catatan pembelajaran harian tersimpan.</p>}
          </div>
          {profileLoading&&<p style={{fontSize:13,color:'#718075'}}>Memuat riwayat santri...</p>}
          <div style={{display:'flex',justifyContent:'flex-end',marginTop:12}}><button type="button" style={softBtn} onClick={()=>setProfileStudent(null)}>Tutup profil</button></div>
        </div>
      </div>}
      <style>{'@media(max-width:700px){.academic-student-table{display:none!important}.academic-student-cards{display:grid!important}}@media(min-width:701px){.academic-student-cards{display:none!important}}'}</style>
      <div className="academic-student-cards" style={{display:'none',gap:10,marginBottom:12}}>
        {visibleStudents.map(s=><article key={s.id} style={{border:'1px solid #dce7de',borderRadius:15,padding:14,background:'#fff',boxShadow:'0 2px 8px rgba(30,70,42,.035)',opacity:s.active?1:.72}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:8}}><div style={{fontSize:17,fontWeight:800,color:'#183f30',lineHeight:1.35}}>{s.full_name}</div><span style={{fontSize:11,fontWeight:800,padding:'5px 9px',borderRadius:20,whiteSpace:'nowrap',background:s.active?'#e7f4ec':'#fff0f0',color:s.active?'#176b45':'#b23d48'}}>{s.active?'Aktif':'Off / Cuti'}</span></div>
          <div style={{fontSize:12,color:'#718075',marginTop:5}}>No. {s.student_number||s.student_code||'-'}</div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,marginTop:12}}><button type="button" style={{...softBtn,padding:'8px 12px',fontSize:12}} onClick={()=>openStudentProfile(s)}>Lihat profil</button>{!isTeacher&&<div style={{position:'relative'}}><button type="button" style={{...softBtn,padding:'8px 13px',fontSize:12}} onClick={()=>setOpenStudentMenu(openStudentMenu===s.id?null:s.id)}>Kelola ▾</button>{openStudentMenu===s.id&&<div style={{position:'absolute',right:0,top:'calc(100% + 6px)',zIndex:30,minWidth:190,background:'#fff',border:'1px solid #dce7de',borderRadius:12,padding:6,boxShadow:'0 10px 28px rgba(20,55,35,.16)'}}><button type="button" style={menuActionStyle} onClick={()=>{setOpenStudentMenu(null);startEditStudent(s);}}>Edit data</button><button type="button" style={menuActionStyle} disabled={busy||!s.active} onClick={()=>{setOpenStudentMenu(null);if(s.active)toggleStudentActive(s);}}>Off / Cuti</button><button type="button" style={menuActionStyle} disabled={busy||s.active} onClick={()=>{setOpenStudentMenu(null);if(!s.active)toggleStudentActive(s);}}>Aktifkan kembali</button><div style={{height:1,background:'#edf1ed',margin:'4px 2px'}}/><button type="button" style={{...menuActionStyle,color:'#a33b32'}} disabled={busy} onClick={()=>{setOpenStudentMenu(null);deleteStudent(s);}}>Hapus data</button></div>}</div>}</div>
        </article>)}
      </div>
      <div className="academic-student-table" style={{overflowX:'auto'}}><table style={{minWidth:1450,width:'max-content',borderCollapse:'collapse',fontSize:14,border:'1px solid #aebdb4'}}><thead><tr>{['Nama santri','Nomor induk','Tanggal bergabung','Tempat, tanggal lahir','Jenjang','Kelas','Gender','Nama ayah','WA ayah','Nama ibu','WA ibu','Alamat','Catatan / Alasan Off-Cuti',].map(h=><th key={h} style={{textAlign:'left',padding:'13px 12px',whiteSpace:'nowrap',background:'#e8f0eb',border:'1px solid #aebdb4',fontWeight:800,color:'#173f30',position:'sticky',top:0,zIndex:1}}>{h}</th>)}</tr></thead><tbody>{visibleStudents.map(s=><tr key={s.id} style={{opacity:s.active?1:.58}}><td style={{padding:11,border:'1px solid #c5d0c9',verticalAlign:'top',minWidth:210}}><div style={{fontSize:17,fontWeight:800,lineHeight:1.35,whiteSpace:'normal',color:'#183f30'}}>{s.full_name}</div><div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap',marginTop:8}}><button type="button" style={{...softBtn,padding:'7px 11px',fontSize:12}} onClick={()=>openStudentProfile(s)}>Lihat profil</button>{!isTeacher&&<div style={{position:'relative'}}><button type="button" style={{...softBtn,padding:'7px 12px',fontSize:12}} onClick={()=>setOpenStudentMenu(openStudentMenu===s.id?null:s.id)}>Kelola ▾</button>{openStudentMenu===s.id&&<div style={{position:'absolute',right:0,top:'calc(100% + 6px)',zIndex:30,minWidth:185,background:'#fff',border:'1px solid #dce7de',borderRadius:12,padding:6,boxShadow:'0 10px 28px rgba(20,55,35,.16)'}}><button type="button" style={menuActionStyle} onClick={()=>{setOpenStudentMenu(null);startEditStudent(s);}}>Edit data</button><button type="button" style={menuActionStyle} disabled={busy||!s.active} onClick={()=>{setOpenStudentMenu(null);if(s.active)toggleStudentActive(s);}}>Off / Cuti</button><button type="button" style={menuActionStyle} disabled={busy||s.active} onClick={()=>{setOpenStudentMenu(null);if(!s.active)toggleStudentActive(s);}}>Aktifkan kembali</button><div style={{height:1,background:'#edf1ed',margin:'4px 2px'}}/><button type="button" style={{...menuActionStyle,color:'#a33b32'}} disabled={busy} onClick={()=>{setOpenStudentMenu(null);deleteStudent(s);}}>Hapus data</button></div>}</div>}</div></td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top',fontWeight:700,whiteSpace:'nowrap'}}>{s.student_number||s.student_code||'-'}</td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top',whiteSpace:'nowrap'}}>{s.joined_date?new Date(s.joined_date+'T00:00:00').toLocaleDateString('id-ID'):'-'}</td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top',whiteSpace:'nowrap'}}>{[s.birth_place,s.birth_date?new Date(s.birth_date+'T00:00:00').toLocaleDateString('id-ID'):''].filter(Boolean).join(', ')||'-'}</td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top'}}>{s.level||classes.find(c=>c.id===s.class_id)?.level||'-'}</td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top'}}>{classes.find(c=>c.id===s.class_id)?.name||'-'}</td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top'}}>{s.gender==='L'?'Laki-laki':s.gender==='P'?'Perempuan':s.gender||'-'}</td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top'}}>{s.father_name||'-'}</td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top',whiteSpace:'nowrap'}}>{s.father_whatsapp||'-'}</td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top'}}>{s.mother_name||'-'}</td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top',whiteSpace:'nowrap'}}>{s.mother_whatsapp||'-'}</td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top',minWidth:150}}>{s.address||'-'}</td><td style={{padding:9,border:'1px solid #c5d0c9',verticalAlign:'top',minWidth:220,color:s.active?'#8a978e':'#9b3c35'}}>{s.active?'-':(s.off_reason||'Belum ada catatan')}</td></tr>)}</tbody></table></div>
    </div>}

    {tab==='assignments' && !isTeacher && <div style={panel}>
      {memberRole==='admin' && <section style={{...panel,marginBottom:18}}>
        <h3 style={{marginTop:0}}>Aktivasi akun Admin Akademik</h3>
        <p style={{fontSize:13,color:'#68796d'}}>Akun target: adminakademikmqku@gmail.com. Masukkan kata sandi baru minimal 10 karakter. Jangan gunakan kata sandi yang dipakai pada akun lain.</p>
        <form onSubmit={activateAcademicAdmin} style={{display:'grid',gap:10}}>
          <label style={{display:'grid',gap:5}}><span style={labelStyle}>Kata sandi baru akun Admin Akademik *</span><input type="password" autoComplete="new-password" required minLength={10} value={adminActivationPassword} onChange={e=>setAdminActivationPassword(e.target.value)} style={{...fieldStyle,width:'100%',boxSizing:'border-box'}} placeholder="Minimal 10 karakter"/></label>
          <button type="submit" style={btn} disabled={busy || adminActivationPassword.length<10}>{busy?'Memproses…':'Aktifkan akun Admin Akademik'}</button>
        </form>
      </section>}
      <h3 style={{marginTop:0}}>Akun guru & penugasan kelas</h3>      <h3 style={{marginTop:0}}>Akun guru & penugasan kelas</h3>
      <p style={{fontSize:13,color:'#68796d'}}>Buat akun melalui menu Data Pengajar terlebih dahulu. Setelah akun tersedia, pilih pengajar dan kelas yang diampu. Guru hanya dapat melihat kelas yang ditugaskan kepadanya.</p>
      <form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');setNotice('');const uid=teacherUserId.trim();if(!teacherAccounts.some(a=>a.user_id===uid)){setError('Pilih pengajar yang sudah memiliki akun Akademik.');setBusy(false);return;}const {error:assignError}=await supabase.from('academic_class_assignments').upsert({institution_id:institutionId,teacher_user_id:uid,class_id:assignmentClassId},{onConflict:'class_id,teacher_user_id'});if(assignError)setError('Penugasan gagal: '+assignError.message);else{setNotice('Pengajar berhasil ditugaskan ke kelas.');setTeacherUserId('');setAssignmentClassId('');await loadAll();}setBusy(false);}} style={{display:'grid',gap:10}}>
        <label><span style={labelStyle}>Pengajar yang sudah memiliki akun *</span><MQSelect style={fieldStyle} required value={teacherUserId} onChange={e=>setTeacherUserId(e.target.value)}><option value="">Pilih pengajar</option>{teacherAccounts.map(a=><option key={a.user_id} value={a.user_id}>{teachers.find(t=>t.id===a.teacher_id)?.full_name||'Pengajar'} · @{a.username}</option>)}</MQSelect></label>
        <label><span style={labelStyle}>Kelas yang ditugaskan *</span><MQSelect style={fieldStyle} required value={assignmentClassId} onChange={e=>setAssignmentClassId(e.target.value)}><option value="">Pilih kelas</option>{classes.map(c=><option key={c.id} value={c.id}>{c.name} · {c.level}</option>)}</MQSelect></label>
        <button style={btn} disabled={busy||!teacherAccounts.length}>Tugaskan pengajar ke kelas</button>
        {!teacherAccounts.length&&<p style={{fontSize:12,color:'#9a6a22'}}>Belum ada akun guru. Buat akun terlebih dahulu melalui menu Data Pengajar.</p>}
      </form>
      <h3>Daftar penugasan</h3>
      {assignments.map(a=><div key={a.id} style={{padding:'10px 0',borderBottom:'1px solid #e8eee9',fontSize:13,display:'flex',justifyContent:'space-between',gap:8,alignItems:'center'}}><div><b>{classes.find(c=>c.id===a.class_id)?.name || 'Kelas tidak ditemukan'}</b><div style={{color:'#68796d',overflowWrap:'anywhere'}}>{teachers.find(t=>t.user_id===a.teacher_user_id)?.full_name||teacherAccounts.find(x=>x.user_id===a.teacher_user_id)?.username||'Pengajar'}</div></div><button type="button" style={softBtn} onClick={()=>removeAssignment(a)}>Hapus penugasan</button></div>)}
    </div>}
    {tab==='examiners' && !isTeacher && <div style={panel}>
      <h3 style={{marginTop:0}}>Manajemen Guru Penguji</h3>
      <p style={{fontSize:13,color:'#68796d'}}>Guru tetap menggunakan satu akun. Admin memberikan kewenangan ujian sebagai akses tambahan sesuai amanah.</p>
        <form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');setNotice('');const teacher=teachers.find(t=>t.id===examinerTeacherId);if(!teacher||!teacherAccounts.some(a=>a.teacher_id===teacher.id)){setError('Pilih guru yang sudah memiliki akun login.');setBusy(false);return;}const {error:e2}=await supabase.from('academic_examiner_assignments').upsert({institution_id:institutionId,teacher_id:teacher.id,exam_scope:examinerScope,is_active:true,assigned_by:currentUserId,starts_on:null,ends_on:null},{onConflict:'institution_id,teacher_id,exam_scope'});if(e2)setError('Penetapan penguji gagal: '+e2.message);else{setNotice('Amanah penguji berhasil diberikan. Guru tetap memakai akun yang sama.');setExaminerTeacherId('');await loadAll();}setBusy(false);}} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:10}}>
          <label><span style={labelStyle}>Guru yang sudah memiliki akun *</span><MQSelect required style={fieldStyle} value={examinerTeacherId} onChange={e=>setExaminerTeacherId(e.target.value)}><option value=''>Pilih guru</option>{teachers.filter(t=>teacherAccounts.some(a=>a.teacher_id===t.id)).map(t=><option key={t.id} value={t.id}>{t.full_name}</option>)}</MQSelect></label>
          <label><span style={labelStyle}>Kewenangan ujian *</span><MQSelect required style={fieldStyle} value={examinerScope} onChange={e=>setExaminerScope(e.target.value)}>{examinerScopes.map(x=><option key={x.value} value={x.value}>{x.label}</option>)}</MQSelect></label>
          <button type='submit' style={{...btn,alignSelf:'end'}} disabled={busy||!teacherAccounts.length}>Berikan amanah penguji</button>
        </form>
        <h4 style={{marginBottom:8}}>Daftar guru penguji</h4>
        {!examinerAssignments.length&&<p style={{fontSize:12,color:'#8a6b35'}}>Belum ada guru yang ditetapkan sebagai penguji.</p>}
        {examinerAssignments.map(a=><div key={a.id} style={{padding:'10px 0',borderBottom:'1px solid #e8eee9',display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}>
          <div><b>{teachers.find(t=>t.id===a.teacher_id)?.full_name||'Guru tidak ditemukan'}</b><div style={{fontSize:12,color:'#68796d'}}>{examinerScopes.find(x=>x.value===a.exam_scope)?.label||a.exam_scope} · {a.is_active?'Aktif':'Dicabut'}</div></div>
          <button type='button' style={softBtn} disabled={busy||!a.is_active} onClick={async()=>{if(!window.confirm('Cabut kewenangan penguji ini? Akun guru tetap aktif.'))return;setBusy(true);const {error:e2}=await supabase.from('academic_examiner_assignments').update({is_active:false,updated_at:new Date().toISOString()}).eq('id',a.id).eq('institution_id',institutionId);if(e2)setError('Gagal mencabut amanah: '+e2.message);else{setNotice('Kewenangan penguji dicabut. Akun guru tetap aktif.');await loadAll();}setBusy(false);}}>Cabut amanah</button>
        </div>)}

    </div>}
    {tab==='classes' && !isTeacher && <div style={panel}>
      <h3 style={{marginTop:0}}>Kelola kelompok & kelas MQKU</h3><p style={{fontSize:13,color:'#68796d',marginTop:-4}}>Nama kelompok bebas, setiap kelompok memiliki satu jenjang dan jenis waktu kelas. Jadwal pertemuan dapat dipilih sesuai kebutuhan; jam setiap hari bisa berbeda.</p>
      <form onSubmit={saveClass} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
        <label><span style={labelStyle}>Nama kelompok / kelas *</span><input style={fieldStyle} required maxLength={60} value={classForm.name} onChange={e=>setClassForm({...classForm,name:e.target.value})} placeholder="Contoh: Mangga, Anggur, Utsman"/><small style={{display:'block',fontSize:11,color:'#718075',marginTop:4}}>Nama bebas; jenjang ditetapkan khusus untuk kelompok ini.</small></label>
        <label><span style={labelStyle}>Jenjang kelompok *</span><MQSelect required style={fieldStyle} value={classForm.level} onChange={e=>setClassForm({...classForm,level:e.target.value})}>{LEVELS.map(x=><option key={x}>{x}</option>)}</MQSelect></label>
        <label><span style={labelStyle}>Jenis kelompok / gender *</span><MQSelect required style={fieldStyle} value={classForm.gender} onChange={e=>setClassForm({...classForm,gender:e.target.value})}><option value="">Pilih jenis kelompok</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></MQSelect></label>
        <label><span style={labelStyle}>Jenis waktu kelas *</span><MQSelect required style={fieldStyle} value={classForm.class_type} onChange={e=>{const type=e.target.value;setClassForm({...classForm,class_type:type});setClassScheduleForm(old=>Object.fromEntries(Object.entries(old).filter(([day])=>classScheduleDays.find(d=>String(d.day)===day)?.group===type)));}}><option value="weekday">Weekday (Senin–Kamis)</option><option value="weekend">Weekend (Jumat–Ahad)</option></MQSelect></label>
        <label><span style={labelStyle}>Nama pengajar</span><MQSelect style={fieldStyle} value={classForm.teacher_name} onChange={e=>setClassForm({...classForm,teacher_name:e.target.value})}><option value="">Belum ditentukan</option>{teachers.filter(t=>t.active).map(t=><option key={t.id} value={t.full_name}>{t.full_name}</option>)}</MQSelect></label>
        <div style={{gridColumn:'1/-1',border:'1px solid #dce8de',borderRadius:12,padding:12,background:'#fbfdfb'}}>
          <b style={{fontSize:13,color:'#28583d'}}>Jadwal pertemuan mingguan (opsional)</b>
          <p style={{fontSize:11,color:'#718075',margin:'4px 0 10px'}}>Centang hari yang digunakan. Tidak harus semua hari; isi jam mulai dan selesai untuk masing-masing hari.</p>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:9}}>
            {classScheduleDays.filter(x=>x.group===classForm.class_type).map(day=><div key={day.day} style={{border:'1px solid #e0e9e1',borderRadius:9,padding:9,background:'#fff'}}>
              <label style={{display:'flex',alignItems:'center',gap:7,fontWeight:700,fontSize:13,color:'#31563d'}}><input type="checkbox" checked={!!classScheduleForm[day.day]?.enabled} onChange={e=>setClassScheduleForm(old=>({...old,[day.day]:{enabled:e.target.checked,start_time:old[day.day]?.start_time||'16:00',end_time:old[day.day]?.end_time||'17:00'}}))}/>{day.label}</label>
              {classScheduleForm[day.day]?.enabled&&<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:7,marginTop:8}}>
                <label style={{fontSize:10,color:'#68796d'}}>Mulai<input type="time" required style={{...fieldStyle,padding:'7px 5px',fontSize:12}} value={classScheduleForm[day.day].start_time} onChange={e=>setClassScheduleForm(old=>({...old,[day.day]:{...old[day.day],start_time:e.target.value}}))}/></label>
                <label style={{fontSize:10,color:'#68796d'}}>Selesai<input type="time" required style={{...fieldStyle,padding:'7px 5px',fontSize:12}} value={classScheduleForm[day.day].end_time} onChange={e=>setClassScheduleForm(old=>({...old,[day.day]:{...old[day.day],end_time:e.target.value}}))}/></label>
              </div>}
            </div>)}
          </div>
        </div>
        <button style={{...btn,alignSelf:'end'}} disabled={busy}>{editingClass?'Perbarui kelas':'Simpan kelas'}</button>
        {editingClass&&<button type="button" style={softBtn} disabled={busy} onClick={()=>{setEditingClass(null);setClassForm({name:'',level:'Iqro',gender:'',teacher_name:'',class_type:'weekday'});setClassScheduleForm({});}}>Batal edit</button>}
      </form>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:10,marginTop:14}}>{classes.map(item=>{const members=students.filter(x=>x.class_id===item.id);const activeMembers=members.filter(x=>x.active!==false).length;return <div key={item.id} style={{...panel,background:'#f9fcf9',opacity:item.active!==false?1:.65}}><b>{item.name}</b><div style={{fontSize:12,color:'#68796d',marginTop:5}}>Jenjang: <b>{item.level}</b></div><div style={{fontSize:12,color:'#68796d',marginTop:4}}>Jenis waktu: <b>{item.class_type==='weekend'?'Weekend (Jumat–Ahad)':'Weekday (Senin–Kamis)'}</b></div><div style={{fontSize:12,color:'#68796d',marginTop:4}}>Jenis kelompok: <b>{item.gender==='L'?'Laki-laki':item.gender==='P'?'Perempuan':'Belum ditentukan'}</b></div><div style={{fontSize:12,color:'#68796d',marginTop:4}}>Pengajar: {item.teacher_name||'Belum ditentukan'}</div><div style={{display:'flex',gap:7,flexWrap:'wrap',marginTop:8}}><span style={{fontSize:11,padding:'4px 8px',borderRadius:20,background:'#eaf4ed',color:'#246b48'}}>{activeMembers} santri aktif</span><span style={{fontSize:11,padding:'4px 8px',borderRadius:20,background:'#f0f2f0',color:'#607267'}}>{members.length} total anggota</span><span style={{fontSize:11,padding:'4px 8px',borderRadius:20,background:item.active!==false?'#eaf4ed':'#fceeee',color:item.active!==false?'#246b48':'#a33b32'}}>{item.active!==false?'Kelompok aktif':'Nonaktif'}</span></div><div style={{display:'flex',justifyContent:'flex-end',marginTop:12}}><div style={{position:'relative'}}><button type="button" style={{...softBtn,padding:'8px 13px',fontSize:12,display:'inline-flex',alignItems:'center',gap:7}} onClick={()=>setOpenClassMenu(openClassMenu===item.id?null:item.id)}>Kelola <span style={{fontSize:10}}>▾</span></button>{openClassMenu===item.id&&<div style={{position:'absolute',right:0,top:'calc(100% + 6px)',zIndex:30,minWidth:190,background:'#fff',border:'1px solid #dce7de',borderRadius:12,padding:6,boxShadow:'0 10px 28px rgba(20,55,35,.16)'}}><button type="button" style={menuActionStyle} onClick={async()=>{setOpenClassMenu(null);setEditingClass(item);setClassForm({name:item.name,level:item.level,gender:item.gender||'',teacher_name:item.teacher_name||'',class_type:item.class_type||'weekday'});setClassScheduleForm({});const {data,error:e}=await supabase.from('academic_class_schedules').select('weekday,start_time,end_time,active').eq('class_id',item.id).eq('institution_id',institutionId);if(e){setError('Jadwal kelas gagal dimuat: '+e.message);return;}const next={};(data||[]).forEach(x=>{next[x.weekday]={enabled:x.active!==false,start_time:String(x.start_time||'').slice(0,5),end_time:String(x.end_time||'').slice(0,5)};});setClassScheduleForm(next);}}>Edit kelas & jadwal</button><button type="button" style={menuActionStyle} disabled={busy} onClick={()=>{setOpenClassMenu(null);toggleClass(item);}}>{item.active!==false?'Nonaktifkan kelas':'Aktifkan kelas'}</button><div style={{height:1,background:'#edf1ed',margin:'4px 2px'}}/><button type="button" style={{...menuActionStyle,color:'#a33b32'}} disabled={busy} onClick={()=>{setOpenClassMenu(null);deleteClass(item);}}>Hapus kelas</button></div>}</div></div></div>})}</div>
    </div>}
    {tab==='teachers' && !isTeacher && <div style={panel}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap',marginBottom:14}}>
        <div><h3 style={{margin:'0 0 4px'}}>Data pengajar MQKU</h3><p style={{fontSize:12,color:'#68796d',margin:0}}>Lengkapi profil dan status pengajar.</p></div>
        {editingTeacher&&<span style={{fontSize:11,fontWeight:700,color:'#276747',background:'#eaf3ec',padding:'5px 9px',borderRadius:20}}>Mode edit</span>}
      </div>
      <form onSubmit={saveTeacher} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,230px),1fr))',gap:12}}>
        <div style={{gridColumn:'1/-1',fontSize:12,fontWeight:800,color:'#28583d',paddingBottom:5,borderBottom:'1px solid #e5ece6'}}>Identitas pengajar</div>
        <label style={{display:'grid',gap:5}}><span style={labelStyle}>Nama lengkap *</span><input required style={{...fieldStyle,width:'100%',boxSizing:'border-box'}} placeholder="Nama lengkap pengajar" value={teacherForm.full_name} onChange={e=>setTeacherForm({...teacherForm,full_name:e.target.value})}/></label>
        <label style={{display:'grid',gap:5}}><span style={labelStyle}>Tempat lahir</span><input style={{...fieldStyle,width:'100%',boxSizing:'border-box'}} placeholder="Kota / kabupaten" value={teacherForm.birth_place} onChange={e=>setTeacherForm({...teacherForm,birth_place:e.target.value})}/></label>
        <label style={{display:'grid',gap:5}}><span style={labelStyle}>Tanggal lahir</span><input type="date" style={{...fieldStyle,width:'100%',boxSizing:'border-box'}} value={teacherForm.birth_date} onChange={e=>setTeacherForm({...teacherForm,birth_date:e.target.value})}/></label>
        <label style={{display:'grid',gap:5}}><span style={labelStyle}>Jenis kelamin</span><MQSelect style={{...fieldStyle,width:'100%',boxSizing:'border-box'}} value={teacherForm.gender} onChange={e=>setTeacherForm({...teacherForm,gender:e.target.value})}><option value="">Pilih jenis kelamin</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></MQSelect></label>
        <label style={{display:'grid',gap:5}}><span style={labelStyle}>Status pengajar</span><MQSelect style={{...fieldStyle,width:'100%',boxSizing:'border-box'}} value={teacherForm.status||'active'} onChange={e=>setTeacherForm({...teacherForm,status:e.target.value})}><option value="active">Aktif</option><option value="off">Off</option><option value="leave">Cuti</option></MQSelect></label>
        <div style={{gridColumn:'1/-1',fontSize:12,fontWeight:800,color:'#28583d',padding:'7px 0 5px',borderBottom:'1px solid #e5ece6'}}>Akun login pengajar</div><label style={{gridColumn:'1/-1',display:'grid',gap:5}}><span style={labelStyle}>User UID Supabase Auth (opsional)</span><input style={{...fieldStyle,width:'100%',boxSizing:'border-box'}} value={teacherForm.user_id||''} onChange={e=>setTeacherForm({...teacherForm,user_id:e.target.value})} placeholder='Tempel User UID akun pengajar'/><small style={{color:'#718075'}}>Pastikan UID benar agar tugas pengganti masuk ke akun yang tepat.</small></label><div style={{gridColumn:'1/-1',fontSize:12,fontWeight:800,color:'#28583d',padding:'7px 0 5px',borderBottom:'1px solid #e5ece6'}}>Kontak dan alamat</div>
        <label style={{display:'grid',gap:5}}><span style={labelStyle}>Nomor WhatsApp</span><input type="tel" style={{...fieldStyle,width:'100%',boxSizing:'border-box'}} placeholder="08xxxxxxxxxx" value={teacherForm.phone} onChange={e=>setTeacherForm({...teacherForm,phone:e.target.value})}/></label>
        <label style={{display:'grid',gap:5}}><span style={labelStyle}>Email</span><input type="email" style={{...fieldStyle,width:'100%',boxSizing:'border-box'}} placeholder="nama@email.com" value={teacherForm.email} onChange={e=>setTeacherForm({...teacherForm,email:e.target.value})}/></label>
        <label style={{gridColumn:'1/-1',display:'grid',gap:5}}><span style={labelStyle}>Alamat tempat tinggal</span><textarea rows={2} placeholder="Alamat lengkap" style={{...fieldStyle,width:'100%',boxSizing:'border-box',resize:'vertical'}} value={teacherForm.address} onChange={e=>setTeacherForm({...teacherForm,address:e.target.value})}/></label>
        <div style={{gridColumn:'1/-1',display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',paddingTop:3}}>
          <button style={{...btn,minWidth:145}} disabled={busy}>{editingTeacher?'Simpan perubahan':'Tambah pengajar'}</button>
          {editingTeacher&&<button type="button" style={softBtn} onClick={()=>{setEditingTeacher(null);setTeacherForm(emptyTeacherForm);}}>Batal</button>}
        </div>
      </form>
      <h3 style={{marginTop:22,marginBottom:10}}>Daftar pengajar · {teachers.length}</h3>
      <div style={{display:'grid',gap:8}}>
      {teachers.map(t=>{const taughtClasses=classes.filter(c=>String(c.teacher_name||'').trim().toLocaleLowerCase('id')===String(t.full_name||'').trim().toLocaleLowerCase('id'));return <div key={t.id} style={{padding:'11px 12px',border:'1px solid #e3ebe4',borderRadius:12,background:'#fbfdfb',opacity:t.active?1:.68}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'flex-start'}}>
          <div style={{minWidth:0,flex:1}}>
            <div style={{fontSize:14,fontWeight:800,color:'#244b36',lineHeight:1.35}}>{t.full_name}</div>
            <div style={{fontSize:11,color:'#68796d',marginTop:3,overflowWrap:'anywhere'}}>{t.phone||'Tanpa WhatsApp'}{t.email?' · '+t.email:''}</div>
            <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap',marginTop:7}}><span style={{fontSize:11,color:teacherAccounts.some(a=>a.teacher_id===t.id)?'#247448':'#8a6b35',fontWeight:700}}>{teacherAccounts.some(a=>a.teacher_id===t.id)?'Akun: '+teacherAccounts.find(a=>a.teacher_id===t.id).username:'Belum memiliki akun login'}</span><button type='button' style={{...softBtn,padding:'5px 9px',fontSize:11}} disabled={busy||t.active===false} onClick={()=>{const account=teacherAccounts.find(a=>a.teacher_id===t.id);setTeacherAccountForm({username:account?.username||String(t.full_name||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'.').replace(/^\\.|\\.$/g,'').slice(0,24),password:''});setTeacherAccountDialog({teacher:t,action:account?'reset':'create'});setError('');}}>{teacherAccounts.some(a=>a.teacher_id===t.id)?'Reset password':'Buat akun login'}</button></div>
          </div>
          <div style={{position:'relative',flexShrink:0}}>
            <button type="button" style={{...softBtn,padding:'6px 10px',fontSize:11,display:'inline-flex',alignItems:'center',gap:5}} onClick={()=>setOpenTeacherMenu(openTeacherMenu===t.id?null:t.id)}>Kelola <span style={{fontSize:10}}>▾</span></button>
            {openTeacherMenu===t.id&&<div style={{position:'absolute',right:0,top:'calc(100% + 5px)',zIndex:30,minWidth:155,background:'#fff',border:'1px solid #dce7de',borderRadius:10,padding:5,boxShadow:'0 10px 24px rgba(20,55,35,.15)'}}>
              <button type="button" style={menuActionStyle} onClick={()=>{setOpenTeacherMenu(null);setEditingTeacher(t);setTeacherForm({full_name:t.full_name||'',birth_place:t.birth_place||'',birth_date:t.birth_date||'',gender:t.gender||'',phone:t.phone||'',email:t.email||'',address:t.address||'',status:t.status||(t.active===false?'off':'active'),user_id:t.user_id||''});window.scrollTo({top:0,behavior:'smooth'});}}>Edit data</button>
              {['active','off','leave'].filter(v=>v!==(t.status||(t.active===false?'off':'active'))).map(v=><button key={v} type="button" style={menuActionStyle} disabled={busy} onClick={()=>{setOpenTeacherMenu(null);setTeacherStatus(t,v);}}>{({active:'Tandai Aktif',off:'Tandai Off',leave:'Tandai Cuti'})[v]}</button>)}
            </div>}
          </div>
        </div>
        <div style={{display:'flex',flexWrap:'wrap',gap:'4px 10px',fontSize:11,color:'#53695a',marginTop:7,lineHeight:1.5}}>
          <span style={{fontWeight:800,color:(t.status||(t.active===false?'off':'active'))==='active'?'#247448':(t.status==='leave'?'#9a6a22':'#78847c')}}>● {({active:'Aktif',off:'Off',leave:'Cuti'})[t.status||(t.active===false?'off':'active')]||'Aktif'}</span>
          <span>{t.gender==='L'?'Laki-laki':t.gender==='P'?'Perempuan':'Gender belum diisi'}</span>
          <span>{[t.birth_place,t.birth_date?new Date(t.birth_date+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):''].filter(Boolean).join(', ')||'Tanggal lahir belum diisi'}</span>
        </div>
        <div style={{fontSize:11,color:'#53695a',marginTop:5,lineHeight:1.45}}>Alamat: {t.address||'-'}</div>
        <div style={{display:'flex',flexWrap:'wrap',gap:'4px 12px',fontSize:11,color:'#53695a',marginTop:5,lineHeight:1.45}}>
          <span>Tanggal Off/Cuti: {t.off_date?new Date(t.off_date+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'-'}</span>
          <span>Aktif kembali: {t.reactivated_date?new Date(t.reactivated_date+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'-'}</span>
        </div>
        {t.off_reason&&<div style={{fontSize:11,color:'#68796d',marginTop:3}}>Catatan: {t.off_reason}</div>}
        <div style={{fontSize:11,color:'#28583d',marginTop:5,fontWeight:700}}>Kelas: {taughtClasses.length?taughtClasses.map(c=>c.name).join(', '):'Belum ditentukan'}</div>
      </div>;})}
      </div>
      {!teachers.length&&<p style={{fontSize:13,color:'#718075'}}>Belum ada data pengajar.</p>}
    </div>}
    {tab==='periods' && !isTeacher && <div style={panel}>
      <h3 style={{marginTop:0}}>Periode penilaian</h3>
      <form onSubmit={e=>editingPeriod?savePeriod(e):(e.preventDefault(),periodForm.end_date<=periodForm.start_date?setError('Tanggal selesai harus setelah tanggal mulai.'):submitRow('academic_periods',{...periodForm,name:periodForm.name.trim(),active:true},'Periode berhasil dibuat.',()=>setPeriodForm({name:'',start_date:'',end_date:'',cycle_iqro:'A',cycle_quran:'A'})))} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
        <label><span style={labelStyle}>Nama periode *</span><input style={fieldStyle} required value={periodForm.name} onChange={e=>setPeriodForm({...periodForm,name:e.target.value})} placeholder="Januari–Juni 2027"/></label>
        <label><span style={labelStyle}>Tanggal mulai *</span><input style={fieldStyle} type="date" required value={periodForm.start_date} onChange={e=>setPeriodForm({...periodForm,start_date:e.target.value})}/></label>
        <label><span style={labelStyle}>Tanggal selesai *</span><input style={fieldStyle} type="date" required value={periodForm.end_date} onChange={e=>setPeriodForm({...periodForm,end_date:e.target.value})}/></label>
        <label><span style={labelStyle}>Siklus Iqro *</span><MQSelect style={fieldStyle} value={periodForm.cycle_iqro} onChange={e=>setPeriodForm({...periodForm,cycle_iqro:e.target.value})}>{['A','B','C'].map(x=><option key={x} value={x}>Siklus {x}</option>)}</MQSelect></label>
        <label><span style={labelStyle}>Siklus Pra Quran & Qiroatul Quran *</span><MQSelect style={fieldStyle} value={periodForm.cycle_quran} onChange={e=>setPeriodForm({...periodForm,cycle_quran:e.target.value})}>{['A','B','C'].map(x=><option key={x} value={x}>Siklus {x}</option>)}</MQSelect></label>
        <div style={{display:'flex',gap:8,alignItems:'end',flexWrap:'wrap'}}><button style={btn} disabled={busy}>{editingPeriod?'Simpan perubahan':'Buat periode'}</button>{editingPeriod&&<button type="button" style={softBtn} disabled={busy} onClick={()=>{setEditingPeriod(null);setPeriodForm({name:'',start_date:'',end_date:'',cycle_iqro:'A',cycle_quran:'A'});}}>Batal edit</button>}</div>
      </form>
      {periods.map(p=><div key={p.id} style={{padding:'13px 0',borderBottom:'1px solid #e8eee9'}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center',flexWrap:'wrap'}}><b>{p.name}</b><span style={{fontSize:11,fontWeight:800,color:p.active===false?'#9a6a22':'#247448'}}>{p.active===false?'Nonaktif':'Aktif'}</span></div>
        <div style={{fontSize:12,color:'#68796d',marginTop:3}}>{p.start_date} s.d. {p.end_date} · Siklus Iqra {p.cycle_iqro||'A'} · Siklus Quran {p.cycle_quran||'A'}</div>
        <div style={{display:'flex',gap:7,flexWrap:'wrap',marginTop:9}}>
          <button type="button" style={softBtn} disabled={busy} onClick={()=>startPeriodEdit(p)}>Edit</button>
          <button type="button" style={softBtn} disabled={busy} onClick={()=>togglePeriodActive(p)}>{p.active===false?'Aktifkan':'Nonaktifkan'}</button>
          <button type="button" style={{...softBtn,background:'#fff1ef',color:'#a33d32',border:'1px solid #f0d1cc'}} disabled={busy} onClick={()=>{if(window.confirm('Hapus periode "'+p.name+'"? Periode hanya dapat dihapus jika belum memiliki data terkait.'))deletePeriod(p);}}>Hapus</button>
        </div>
      </div>)}
    </div>}


    {tab==='reportSettings' && !isTeacher && <div style={{display:'grid',gap:14}}>
      <div style={panel}>
        <div style={{fontSize:11,letterSpacing:1,color:'#a27d35',fontWeight:800}}>IDENTITAS DAN TANDA TANGAN RAPOR</div>
        <h3 style={{margin:'5px 0 8px'}}>Pimpinan Markaz Quran</h3>
        <label style={{display:'grid',gap:5}}><span style={labelStyle}>Nama Pimpinan Markaz</span><input style={fieldStyle} value={reportSettings.leader_name} onChange={e=>setReportSettings(old=>({...old,leader_name:e.target.value}))} placeholder="Masukkan nama Pimpinan Markaz"/></label>
        <label style={{display:'grid',gap:5,marginTop:12}}><span style={labelStyle}>Tanda tangan Pimpinan (PNG, maks. 1 MB)</span><input type="file" accept="image/png" disabled={reportSignatureBusy} onChange={e=>{const file=e.target.files?.[0];if(file)uploadReportSignature(file,'leader');e.target.value='';}}/></label>
        <button type="button" style={{...btn,marginTop:12}} disabled={reportSignatureBusy} onClick={saveReportLeaderSettings}>{reportSignatureBusy?'Menyimpan...':'Simpan identitas Pimpinan'}</button>
      </div>
      <div style={panel}>
        <h3 style={{marginTop:0}}>Tanda tangan Guru Kelas</h3>
        <p style={{fontSize:13,color:'#718075'}}>Tanda tangan dihubungkan dengan ID pengajar dan akun guru. Rapor memilih guru yang paling akhir mengajar pada pertemuan terlaksana.</p>
        {teachers.filter(t=>t.active!==false).map(t=><div key={t.id} style={{border:'1px solid #dce9df',borderRadius:10,padding:10,marginTop:8}}>
          <b>{t.full_name}</b><div style={{fontSize:11,color:'#718075',margin:'4px 0'}}> {t.user_id||teacherAccounts.some(a=>a.teacher_id===t.id)?'Akun guru terhubung':'Akun guru belum terhubung'}</div>
          <label style={{fontSize:12}}>Tanda tangan PNG <input type="file" accept="image/png" disabled={reportSignatureBusy||!(t.user_id||teacherAccounts.some(a=>a.teacher_id===t.id))} onChange={e=>{const file=e.target.files?.[0];if(file)uploadReportSignature(file,'teacher',t.id);e.target.value='';}}/></label>
          {teacherReportSignatures.some(x=>x.teacher_id===t.id)&&<span style={{fontSize:11,color:'#26724d'}}> · Tersimpan</span>}
        </div>)}
      </div>
      {reportSignatureNotice&&<div role="status" style={{...panel,background:'#f4faf5',color:'#245b3b'}}>{reportSignatureNotice}</div>}
    </div>}
    {tab==='curriculum' && !isTeacher && <div style={{display:'grid',gap:14}}>
      <div style={{...panel,border:'1px solid #dce9df',background:'linear-gradient(135deg,#f4faf5,#fff)'}}>
        <div style={{fontSize:11,letterSpacing:1,color:'#a27d35',fontWeight:800}}>BANK MATERI AKADEMIK</div>
        <h3 style={{margin:'5px 0 6px'}}>Folder Periode</h3>
        <p style={{fontSize:13,color:'#718075',marginTop:0}}>Setiap periode akademik menjadi folder tersendiri. Materi Periode A, B, dan C hanya ditampilkan di dalam folder yang dipilih, sehingga tidak bercampur dengan periode lain.</p>
        <label><span style={labelStyle}>Pilih folder periode akademik *</span><MQSelect required style={fieldStyle} value={bankPeriodId} onChange={e=>{setBankPeriodId(e.target.value);setEditingBankItem(null);}}><option value="">Pilih folder periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</MQSelect></label>
        {bankPeriodId&&<div style={{marginTop:10,padding:10,borderRadius:10,background:'#eaf4ec',color:'#245b3b',fontSize:13}}>📁 <b>{periods.find(p=>p.id===bankPeriodId)?.name}</b><div style={{fontSize:11,marginTop:3}}>Semua perubahan di bawah ini hanya berlaku untuk folder periode tersebut.</div></div>}
      </div>
      {bankPeriodId&&<>
        <div style={panel}>
          <h3 style={{marginTop:0}}>Susunan Materi dalam Folder</h3>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:8,marginBottom:14}}>
            {bankLevel!=='Pra Tahfizh'&&['A','B','C'].map(c=><button key={c} type="button" onClick={()=>{setBankCycle(c);setEditingBankItem(null);}} style={{...(bankCycle===c?btn:softBtn),padding:'13px 8px',fontSize:15}}>Periode {c}<small style={{display:'block',fontWeight:500,marginTop:3}}>{curriculumItems.filter(x=>x.period_id===bankPeriodId&&x.material_type==='regular'&&x.material_role!=='lesson_fragment'&&x.cycle_code===c&&x.active!==false&&bankLevelAliases.includes(x.level)).length} materi</small></button>)}
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10,marginBottom:14}}>
            <label><span style={labelStyle}>Jenjang</span><MQSelect style={fieldStyle} value={bankLevel} onChange={e=>{setBankLevel(e.target.value);setEditingBankItem(null);}}>{[{value:'Iqro',label:'Iqra'},{value:'Pra-Qur’an',label:'Pra Quran & Qiroatul Quran'},{value:'Pra Tahfizh',label:'Pra Tahfizh (gabungan)'}].map(x=><option key={x.value} value={x.value}>{x.label}</option>)}</MQSelect></label>
            <label><span style={labelStyle}>Mata pelajaran</span><MQSelect style={fieldStyle} value={bankSubject} onChange={e=>setBankSubject(e.target.value)}>{['Fiqih','Doa & Adab','Hafalan Surah Pendek','Tauhid','Kisah Islami'].map(x=><option key={x} value={x}>{x}</option>)}</MQSelect></label>
          </div>
          {bankLevel!=='Pra Tahfizh'&&<form onSubmit={saveBankMaterial} style={{display:'grid',gap:9}}>
            <label><span style={labelStyle}>Nama materi berikutnya · Folder {periods.find(p=>p.id===bankPeriodId)?.name} · Siklus {bankCycle}</span><input required style={fieldStyle} value={bankItemTitle} onChange={e=>setBankItemTitle(e.target.value)} placeholder="Contoh: An-Nas ayat 1–3"/></label>
            <div style={{fontSize:12,color:'#718075'}}>Materi baru otomatis ditambahkan pada urutan terakhir untuk folder, siklus, dan jenjang yang dipilih.</div>
            <button style={{...btn,justifySelf:'start'}} disabled={busy||!bankItemTitle.trim()}>{busy?'Menyimpan...':'Tambah materi ke folder'}</button>
          </form>}
          {bankLevel==='Pra Tahfizh'&&<div style={{padding:11,background:'#f0f6f1',borderRadius:10,fontSize:12,color:'#315f42'}}>Materi Pra Tahfizh adalah gabungan seluruh materi Iqra dan Pra Quran/Qiroatul Quran. Daftar ini hanya untuk dilihat; perubahan dilakukan pada bank sumbernya.</div>}
        </div>
        <div style={panel}>
          <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center',flexWrap:'wrap'}}>
            <div><h3 style={{margin:'0 0 4px'}}>📂 {periods.find(p=>p.id===bankPeriodId)?.name||'Folder periode'}</h3><p style={{fontSize:12,color:'#718075',margin:0}}>{bankLevel==='Pra Tahfizh'?'Semua siklus A, B, dan C':`Siklus ${bankCycle}`} · {bankLevel==='Pra-Qur’an'?'Pra Quran & Qiroatul Quran':bankLevel==='Pra Tahfizh'?'Gabungan Iqra + Pra Quran/Qiroatul Quran':'Iqra'} · Urutan materi tersimpan</p></div>
            <span style={{fontSize:12,color:'#607267'}}>{bankVisibleItems.length} materi aktif</span>
          </div>
          {bankVisibleItems.map((x,i)=><div key={x.id} style={{padding:'12px 0',borderBottom:'1px solid #e8eee9'}}>
            <div style={{display:'flex',gap:10,alignItems:'center'}}>
              <b style={{width:30,height:30,flexShrink:0,borderRadius:9,background:'#edf5ee',display:'grid',placeItems:'center',color:'#246b48'}}>{x.sort_order||i+1}</b>
              <div style={{flex:1,minWidth:0}}><b>{x.item_title}</b><div style={{fontSize:12,color:'#718075',marginTop:3}}>{x.subject}{bankLevel==='Pra Tahfizh'?' · Siklus '+(x.cycle_code||'-'):''}</div></div>
              {bankLevel!=='Pra Tahfizh'&&<div style={{display:'flex',gap:6,flexShrink:0}}>
                <button type="button" style={{...softBtn,padding:'8px 12px',fontWeight:800,color:'#245b3b',borderColor:'#c9ddce'}} onClick={()=>startEditBankItem(x)}>✎ Edit</button>
                <button type="button" style={{...softBtn,padding:'8px 12px',fontWeight:800,color:'#a4473f',borderColor:'#efd5d1'}} disabled={busy} onClick={()=>removeBankItem(x)}>Hapus</button>
              </div>}
            </div>
            {editingBankItem?.id===x.id&&<form onSubmit={updateBankItem} style={{display:'grid',gap:9,marginTop:12,padding:12,borderRadius:10,background:'#f5f8f5'}}>
              <label><span style={labelStyle}>Nama materi</span><input required style={fieldStyle} value={bankEditForm.item_title} onChange={e=>setBankEditForm(v=>({...v,item_title:e.target.value}))}/></label>
              <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 100px',gap:8}}>
                <label><span style={labelStyle}>Mata pelajaran</span><MQSelect style={fieldStyle} value={bankEditForm.subject} onChange={e=>setBankEditForm(v=>({...v,subject:e.target.value}))}>{['Fiqih','Doa & Adab','Hafalan Surah Pendek','Tauhid','Kisah Islami'].map(v=><option key={v}>{v}</option>)}</MQSelect></label>
                <label><span style={labelStyle}>Urutan</span><input type="number" min="1" step="1" required style={fieldStyle} value={bankEditForm.sort_order} onChange={e=>setBankEditForm(v=>({...v,sort_order:e.target.value}))}/></label>
              </div>
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="submit" style={btn} disabled={busy}>{busy?'Menyimpan...':'Simpan perubahan'}</button><button type="button" style={softBtn} onClick={()=>setEditingBankItem(null)}>Batal</button></div>
            </form>}
            {x.material_role!=='lesson_fragment'&&<div style={{margin:'10px 0 0 40px',padding:10,borderRadius:10,background:'#f7faf7'}}>
              <b style={{fontSize:12,color:'#315f42'}}>PECAHAN MATERI PERTEMUAN</b>
              {bankFragmentsFor(x.id).map(fragment=><div key={fragment.id} style={{padding:'6px 0',fontSize:12,borderBottom:'1px solid #e5eee6'}}>{fragment.item_title}{fragment.meeting_number?' · Pertemuan '+fragment.meeting_number:' · Nomor pertemuan belum ditentukan'}</div>)}
              {fragmentParentId===x.id?<form onSubmit={e=>saveBankFragment(e,x)} style={{display:'grid',gap:8,marginTop:9}}>
                <input required style={fieldStyle} value={fragmentTitle} onChange={e=>setFragmentTitle(e.target.value)} placeholder="Nama pecahan, contoh An-Nas ayat 1–3"/>
                <label><span style={labelStyle}>Nomor pertemuan (opsional dan bebas)</span><input type="number" min="1" step="1" style={fieldStyle} value={fragmentMeeting} onChange={e=>setFragmentMeeting(e.target.value)} placeholder="Contoh 1, 5, atau 8"/></label>
                <div style={{fontSize:11,color:'#718075'}}>Nomor pertemuan boleh melompat dan tidak harus berurutan.</div>
                <div style={{display:'flex',gap:7}}><button type="submit" style={btn} disabled={busy||!fragmentTitle.trim()}>Simpan pecahan</button><button type="button" style={softBtn} onClick={()=>setFragmentParentId('')}>Batal</button></div>
              </form>:<button type="button" style={{...softBtn,marginTop:8,fontSize:12}} onClick={()=>{setFragmentParentId(x.id);setFragmentTitle('');setFragmentMeeting('');}}>＋ Tambah pecahan pertemuan</button>}
            </div>}
          </div>)}
          {!bankVisibleItems.length&&<p style={{fontSize:13,color:'#718075'}}>Folder ini belum memiliki materi untuk jenjang dan siklus yang dipilih.</p>}
        </div>
      </>}
    </div>}

    {tab==='daily' && <div style={{display:'grid',gap:14}}>
      <div style={{...panel,borderBottom:'3px solid #d5e2d8'}}>
        <h3 style={{marginTop:0}}>Pembelajaran Harian</h3>
        <p style={{fontSize:13,color:'#718075'}}>Pilih kelas dan tanggal. Sistem menampilkan semua santri, riwayat bacaan, serta materi kelas yang belum ditandai selesai.</p>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
          <label><span style={labelStyle}>Kelompok kelas *</span><MQSelect style={fieldStyle} value={dailyClassId} onChange={e=>{setDailyClassId(e.target.value);setDailyMeeting(null);}}><option value="">Pilih kelompok</option>{classes.map(x=><option key={x.id} value={x.id}>{x.name} · {x.level}</option>)}</MQSelect></label>
          <label><span style={labelStyle}>Periode aktif</span><div style={{...fieldStyle,background:"#f1f6f2",display:"flex",alignItems:"center",minHeight:40,fontWeight:700}}>{activePeriod?.name||"Belum ada periode aktif"}</div></label>
          <label><span style={labelStyle}>Tanggal pertemuan *</span><input type="date" style={fieldStyle} value={dailyDate} onChange={e=>{setDailyDate(e.target.value);setDailyMeeting(null);}}/></label>
          <button style={{...btn,alignSelf:'end'}} disabled={dailyLoading} onClick={openDailyMeeting}>{dailyLoading?'Memuat...':'Buka / Lanjutkan Pertemuan'}</button>
        </div>
        {dailyClass&&<div style={{marginTop:12,padding:12,background:'#f4f8f4',border:'1px solid #dfe9e0',borderRadius:10,fontSize:13}}><b>{dailyClass.name}</b> · {dailyClass.level} · Pengajar: {dailyClass.teacher_name||'Lihat penugasan guru'} · {dailyStudents.length} santri</div>}
      </div>

      {dailyMeeting&&dailyMeeting.session_outcome==='cancelled_no_replacement'?<div style={{...panel,border:'1px solid #e6c9c5',background:'#fff8f6',color:'#93483f'}}><h3 style={{marginTop:0}}>🔒 Pembelajaran dikunci</h3><p style={{marginBottom:0}}>Kelas ini sedang diliburkan berdasarkan izin guru yang telah disetujui admin pada tanggal {dailyDate}. Absensi, evaluasi bacaan, dan materi tidak dapat diisi. Jika guru ternyata tetap mengajar, hubungi admin untuk memulihkan jadwal terlebih dahulu.</p></div>:dailyMeeting&&<>

        <div style={{...panel,borderBottom:'3px solid #d5e2d8'}}><h3 style={{marginTop:0}}>Mode Pertemuan</h3><label><span style={labelStyle}>Pelaksanaan</span><MQSelect style={fieldStyle} value={dailyTeachingMode} onChange={e=>setDailyTeachingMode(e.target.value)}><option value='offline'>Offline / Tatap Muka</option><option value='online'>Online</option></MQSelect></label>{dailyTeachingMode==='online'&&<label style={{display:'block',marginTop:9}}><span style={labelStyle}>Link Google Meet / Zoom</span><input type='url' style={fieldStyle} value={dailyMeetingUrl} onChange={e=>setDailyMeetingUrl(e.target.value)} placeholder='https://meet.google.com/...'/></label>}</div>
        <div style={{...panel,borderBottom:'3px solid #d5e2d8'}}>
          <h3 style={{marginTop:0}}>👥 Absensi seluruh santri</h3>
          <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap',marginBottom:10}}><span style={{fontSize:13,color:'#718075'}}>Tandai semua hadir, lalu ubah status santri tertentu bila diperlukan.</span><button type="button" style={softBtn} onClick={()=>setDailyAttendance(Object.fromEntries(dailyStudents.map(s=>[s.id,'present'])))}>✓ Tandai Semua Hadir</button></div>
          <div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}><thead><tr style={{background:'#f0f5f1'}}>{['No','Nama Santri','Kehadiran'].map(x=><th key={x} style={{textAlign:'left',padding:10,borderBottom:'1px solid #dbe5dc'}}>{x}</th>)}</tr></thead><tbody>{dailyStudents.map((s,i)=><tr key={s.id}><td style={{padding:9,borderBottom:'1px solid #e7eee8'}}>{i+1}</td><td style={{padding:9,borderBottom:'1px solid #e7eee8',fontWeight:700}}>{s.full_name}</td><td style={{padding:9,borderBottom:'1px solid #e7eee8'}}><MQSelect aria-label={'Kehadiran '+s.full_name} style={{...fieldStyle,minWidth:135,padding:8,minHeight:48,background:'#fff',color:'#244b34',border:'1px solid #b9cbbd',borderRadius:9,fontWeight:700}} value={dailyAttendance[s.id]||'present'} onChange={e=>setDailyAttendance(old=>({...old,[s.id]:e.target.value}))}><option value="present">Hadir</option><option value="excused">Izin</option><option value="sick">Sakit</option><option value="absent">Alpa</option></MQSelect></td></tr>)}</tbody></table></div>
        </div>
        <div style={{...panel,borderBottom:'3px solid #d5e2d8'}}>
          <h3 style={{marginTop:0}}>📖 Evaluasi bacaan dan koreksian</h3>
          <p style={{fontSize:13,color:'#718075'}}>Catatan hanya untuk santri hadir. Riwayat bacaan terakhir ditampilkan sebagai acuan.</p>
          {(isDailyIqro||isDailyPraQuran||isDailyQiroatul)&&<details style={{margin:'0 0 12px',padding:12,border:'1px solid #cbdccc',borderRadius:10,background:'#f5f9f5'}}>
            <summary style={{cursor:'pointer',fontWeight:800,color:'#244b34'}}>📘 Panduan Bobot, Indikator & Predikat Penilaian</summary>
            {isDailyIqro?<div style={{fontSize:13,lineHeight:1.65,marginTop:10,color:'#304b38'}}>
              <b>Penilaian Iqra’</b>
              <p style={{margin:'5px 0'}}>Penilaian harian menggunakan satu nilai bacaan dengan keputusan Lanjut atau Ulang. Guru menilai kelancaran membaca, ketelitian mengenali huruf, ketepatan harakat, serta ketepatan panjang-pendek sesuai materi jilid yang sedang dipelajari.</p>
              <b>Predikat khusus Iqra’</b>
              <ul style={{margin:'4px 0 8px',paddingLeft:20}}><li>A (91–100): sangat baik, lancar dan tepat.</li><li>B (81–90): baik, hanya terdapat sedikit kesalahan.</li><li>C (76–80): cukup, masih perlu beberapa koreksi.</li><li>C- (70–75): belum stabil dan membutuhkan bimbingan.</li><li>D (0–69): belum memenuhi standar, materi perlu diulang.</li></ul>
              <b>Keputusan pembelajaran:</b> nilai 70 ke atas Lanjut; nilai di bawah 70 Ulangi materi.
            </div>:isDailyPraQuran?<div style={{fontSize:13,lineHeight:1.65,marginTop:10,color:'#304b38'}}>
              <b>Pra Quran — dua komponen penilaian</b>
              <p style={{margin:'5px 0'}}><b>1. Kelancaran & Ketepatan Bacaan (60%)</b><br/>Menilai kelancaran membaca tanpa sering terhenti atau terbata-bata; ketepatan melafalkan huruf; ketepatan harakat (fathah, kasrah, dhammah, sukun, tasydid); ketepatan panjang-pendek bacaan; serta konsistensi ketepatan dari awal sampai akhir bacaan.</p>
              <p style={{margin:'5px 0'}}><b>2. Ketepatan Tajwid (40%)</b><br/>Menilai penerapan hukum nun sukun dan tanwin, mim sukun, mad, ghunnah, qalqalah, serta hukum tajwid lain yang sudah dipelajari. Penilaian memperhatikan ketepatan dan konsistensi penerapannya ketika membaca.</p>
              <b>Rumus nilai akhir:</b> (Kelancaran & Ketepatan × 60%) + (Tajwid × 40%).
              <p style={{margin:'6px 0 0'}}><b>Predikat umum:</b> A 90–100 (Sangat Baik); B 80–89 (Baik); C 70–79 (Cukup); D 0–69 (Kurang).</p>
            </div>:<div style={{fontSize:13,lineHeight:1.65,marginTop:10,color:'#304b38'}}>
              <b>Qiroatul Quran — tiga komponen penilaian</b>
              <p style={{margin:'5px 0'}}><b>1. Kelancaran & Konsistensi Tajwid (65%)</b><br/>Menilai kelancaran tanpa banyak terhenti, ketepatan dan konsistensi penerapan hukum tajwid, kestabilan panjang-pendek bacaan, ghunnah, serta kualitas bacaan dari awal sampai akhir.</p>
              <p style={{margin:'5px 0'}}><b>2. Makhorijul Huruf & Sifat (25%)</b><br/>Menilai ketepatan tempat keluarnya huruf dan karakteristik/sifat huruf, termasuk kejelasan membedakan huruf yang mirip bunyinya serta menghindari perubahan atau tertukarnya bunyi huruf.</p>
              <p style={{margin:'5px 0'}}><b>3. Waqof & Ibtida (10%)</b><br/>Menilai ketepatan memilih tempat berhenti dan memulai kembali bacaan dengan memperhatikan kesempurnaan makna ayat serta menghindari berhenti atau memulai pada tempat yang merusak makna.</p>
              <b>Rumus nilai akhir:</b> (Kelancaran & Konsistensi Tajwid × 65%) + (Makhorijul Huruf & Sifat × 25%) + (Waqof & Ibtida × 10%).
              <p style={{margin:'6px 0 0'}}><b>Predikat umum:</b> A 90–100 (Sangat Baik); B 80–89 (Baik); C 70–79 (Cukup); D 0–69 (Kurang).</p>
            </div>}
          </details>}
          {isDailyQuranShared ? <div style={{padding:12,marginBottom:12,border:'1px solid #cddfcf',borderRadius:10,background:'#f3f8f3'}}><div style={{padding:11,marginBottom:12,border:'2px solid #8eaa94',borderRadius:9,background:'#fff',boxShadow:'inset 0 0 0 1px #e4eee5'}}><div style={{fontSize:12,fontWeight:800,color:'#244b34',letterSpacing:'.02em',marginBottom:5}}>RIWAYAT BACAAN TERAKHIR KELAS</div><div style={{fontSize:14,fontWeight:700,color:'#173f2d',lineHeight:1.5}}>{dailyHistory.find(h=>h.meeting_id!==dailyMeeting?.id&&h.current_position)?.current_position||'Belum ada riwayat bacaan kelas sebelumnya'}</div></div><div style={{...labelStyle,marginBottom:9}}>Posisi bacaan bersama untuk seluruh kelas</div><div style={{display:'grid',gridTemplateColumns:'minmax(0,0.8fr) minmax(0,1.6fr) minmax(0,1fr)',gap:8,alignItems:'end'}}><label><span style={labelStyle}>Juz</span><input type="number" min="1" max="30" inputMode="numeric" style={fieldStyle} value={dailySharedPosition.juz} placeholder="1" onChange={e=>setDailySharedPosition(old=>({...old,juz:e.target.value}))}/></label><label><span style={labelStyle}>Surah</span><input style={fieldStyle} value={dailySharedPosition.surah} placeholder="Al-Baqarah" onChange={e=>setDailySharedPosition(old=>({...old,surah:e.target.value}))}/></label><label><span style={labelStyle}>Halaman</span><input type="number" min="1" inputMode="numeric" style={fieldStyle} value={dailySharedPosition.page} placeholder="2" onChange={e=>setDailySharedPosition(old=>({...old,page:e.target.value}))}/></label></div><div style={{fontSize:12,color:'#607565',marginTop:8}}>Isi Juz, Surah, dan Halaman untuk melanjutkan bacaan kelas hari ini. Posisi ini disimpan sama untuk semua santri yang hadir.</div></div> : null}
          {dailyStudents.filter(s=>dailyAttendance[s.id]==='present').map((s,i)=>{const v=dailyReadings[s.id]||{};const hist=dailyHistory.find(h=>h.student_id===s.id);return <div key={s.id} style={{padding:'13px 0',borderBottom:'1px solid #e2e9e3'}}>
            <b>{i+1}. {s.full_name}</b>{!isDailyQuranShared ? <div style={{padding:'10px 12px',margin:'7px 0 12px',border:'2px solid #9caf9f',borderLeft:'5px solid #28734c',borderRadius:10,background:'#f2f7f3'}}><div style={{fontSize:11,fontWeight:800,letterSpacing:'.04em',color:'#315b42',marginBottom:4}}>RIWAYAT BACAAN TERAKHIR</div><div style={{fontSize:14,fontWeight:700,lineHeight:1.5,color:'#173f2d',overflowWrap:'anywhere'}}>{hist?.current_position||'Belum ada riwayat bacaan sebelumnya'}</div></div> : null}
            {dailyLevel.includes('iqro')||dailyLevel.includes('iqra') ? <div style={{padding:11,borderRadius:10,marginBottom:10,background:v.repeat_required?'#fff2e9':'#f0f6f1',border:'1px solid '+(v.repeat_required?'#efc6a9':'#dce9de'),color:v.repeat_required?'#91451f':'#315f42'}}>
              <b>{v.repeat_required?'⚠ MENGULANG MATERI':'Status pembelajaran Iqro’'}</b>
              <div style={{fontSize:12,marginTop:4}}>{v.repeat_required?'Nilai pertemuan sebelumnya di bawah 70. Santri harus mengulang materi: '+(v.repeat_position||'posisi terakhir')+'. Jangan berikan materi baru sebelum memenuhi standar.':'Penilaian dilakukan setiap pertemuan. Nilai 70 ke atas: LANJUT; nilai di bawah 70: ULANGI.'}</div>
            </div>:null}
            <div style={{display:'grid',gridTemplateColumns:(isDailyPraQuran||isDailyQiroatul)?'repeat(2,minmax(0,1fr))':'repeat(auto-fit,minmax(150px,1fr))',gap:10,alignItems:'start'}}>
              {isDailyQuranShared ? null : (dailyLevel.includes('iqro')||dailyLevel.includes('iqra') ? <><label><span style={labelStyle}>Jilid</span><input type="number" min="1" inputMode="numeric" style={{...fieldStyle,width:96,maxWidth:'100%',border:'2px solid #8fa99a',borderRadius:10,minHeight:48,boxSizing:'border-box'}} value={v.iqro_jilid??((String(v.current_position||'').match(/jilid\s*(\d+)/i)||[])[1]||'')} disabled={!!v.repeat_required} onChange={e=>setDailyReadings(old=>({...old,[s.id]:{...v,iqro_jilid:e.target.value}}))}/></label><label><span style={labelStyle}>Halaman</span><input type="number" min="1" inputMode="numeric" style={{...fieldStyle,width:110,maxWidth:'100%',border:'2px solid #8fa99a',borderRadius:10,minHeight:48,boxSizing:'border-box'}} value={v.iqro_page??((String(v.current_position||'').match(/halaman\s*(\d+)/i)||[])[1]||'')} disabled={!!v.repeat_required} onChange={e=>setDailyReadings(old=>({...old,[s.id]:{...v,iqro_page:e.target.value}}))}/></label></> : <label><span style={labelStyle}>Posisi bacaan / materi hari ini</span><input style={fieldStyle} value={v.current_position||''} placeholder="Posisi bacaan" disabled={!!v.repeat_required} onChange={e=>setDailyReadings(old=>({...old,[s.id]:{...v,current_position:e.target.value}}))}/></label>)}
              {isDailyPraQuran ? <><label style={{display:'block',minWidth:0}}><span style={{...labelStyle,display:'block',fontSize:13,fontWeight:700,lineHeight:1.4,minHeight:38,color:'#254b35'}}>Kelancaran & Ketepatan Bacaan (60%)</span><input type="number" min="0" max="100" step="1" style={{...fieldStyle,width:'100%',height:50,minHeight:50,border:'2px solid #8fa99a',borderRadius:10,boxSizing:'border-box',fontSize:16}} value={v.bacaan_score??''} onChange={e=>setDailyReadings(old=>({...old,[s.id]:{...v,bacaan_score:e.target.value}}))}/></label><label style={{display:'block',minWidth:0}}><span style={{...labelStyle,display:'block',fontSize:13,fontWeight:700,lineHeight:1.4,minHeight:38,color:'#254b35'}}>Ketepatan Tajwid (40%)</span><input type="number" min="0" max="100" step="1" style={{...fieldStyle,width:'100%',height:50,minHeight:50,border:'2px solid #8fa99a',borderRadius:10,boxSizing:'border-box',fontSize:16}} value={v.tajwid_score??''} onChange={e=>setDailyReadings(old=>({...old,[s.id]:{...v,tajwid_score:e.target.value}}))}/></label></> : isDailyQiroatul ? <><label style={{display:'block',minWidth:0}}><span style={{...labelStyle,display:'block',fontSize:13,fontWeight:700,lineHeight:1.4,minHeight:38,color:'#254b35'}}>Kelancaran & Konsistensi Tajwid (65%)</span><input type="number" min="0" max="100" step="1" style={{...fieldStyle,width:'100%',height:50,minHeight:50,border:'2px solid #8fa99a',borderRadius:10,boxSizing:'border-box',fontSize:16}} value={v.qiroatul_kelancaran??''} onChange={e=>setDailyReadings(old=>({...old,[s.id]:{...v,qiroatul_kelancaran:e.target.value}}))}/></label><label style={{display:'block',minWidth:0}}><span style={{...labelStyle,display:'block',fontSize:13,fontWeight:700,lineHeight:1.4,minHeight:38,color:'#254b35'}}>Makhraj & Sifat (25%)</span><input type="number" min="0" max="100" step="1" style={{...fieldStyle,width:'100%',height:50,minHeight:50,border:'2px solid #8fa99a',borderRadius:10,boxSizing:'border-box',fontSize:16}} value={v.qiroatul_makhraj??''} onChange={e=>setDailyReadings(old=>({...old,[s.id]:{...v,qiroatul_makhraj:e.target.value}}))}/></label><label style={{display:'block',minWidth:0}}><span style={{...labelStyle,display:'block',fontSize:13,fontWeight:700,lineHeight:1.4,minHeight:38,color:'#254b35'}}>Waqaf & Ibtida (10%)</span><input type="number" min="0" max="100" step="1" style={{...fieldStyle,width:'100%',height:50,minHeight:50,border:'2px solid #8fa99a',borderRadius:10,boxSizing:'border-box',fontSize:16}} value={v.qiroatul_waqaf??''} onChange={e=>setDailyReadings(old=>({...old,[s.id]:{...v,qiroatul_waqaf:e.target.value}}))}/></label></> : <label><span style={labelStyle}>Nilai (0–100)</span><input type="number" min="0" max="100" step="1" style={{...fieldStyle,width:92,maxWidth:'100%',boxSizing:'border-box',...(dailyLevel.includes('iqro')||dailyLevel.includes('iqra')?{border:'2px solid #8fa99a',borderRadius:10,minHeight:48}:{})}} value={v.score??''} onChange={e=>setDailyReadings(old=>({...old,[s.id]:{...v,score:e.target.value}}))}/></label>}
              <label><span style={labelStyle}>Catatan pengajar</span><input style={fieldStyle} value={v.teacher_note||''} onChange={e=>setDailyReadings(old=>({...old,[s.id]:{...v,teacher_note:e.target.value}}))}/></label>
            </div>
            {isDailyPraQuran&&v.bacaan_score!==''&&v.bacaan_score!==undefined&&v.tajwid_score!==''&&v.tajwid_score!==undefined ? (()=>{const n=Number(v.bacaan_score)*.6+Number(v.tajwid_score)*.4;const g=n>=90?'A':n>=80?'B':n>=70?'C':'D';return <div style={{marginTop:8,padding:9,borderRadius:9,background:'#edf6ef',color:'#27613c',fontWeight:800,fontSize:13}}>Nilai akhir: {n.toFixed(2)} · Predikat {g}</div>;})() : null}
            {isDailyQiroatul&&[v.qiroatul_kelancaran,v.qiroatul_makhraj,v.qiroatul_waqaf].every(x=>x!==''&&x!==undefined&&x!==null) ? (()=>{const n=Number(v.qiroatul_kelancaran)*.65+Number(v.qiroatul_makhraj)*.25+Number(v.qiroatul_waqaf)*.10;const g=n>=90?'A':n>=80?'B':n>=70?'C':'D';return <div style={{marginTop:8,padding:9,borderRadius:9,background:'#edf6ef',color:'#27613c',fontWeight:800,fontSize:13}}>Nilai akhir: {n.toFixed(2)} · Predikat {g}</div>;})() : null}
            {!isDailyPraQuran&&!isDailyQiroatul ? (dailyLevel.includes('iqro')||dailyLevel.includes('iqra') ? (v.score!==''&&v.score!==null&&Number(v.score)>=0&&Number(v.score)<=100 ? <div style={{marginTop:8,padding:9,borderRadius:9,background:Number(v.score)>=70?'#edf6ef':'#fff0ed',color:Number(v.score)>=70?'#27613c':'#a13f32',fontWeight:800,fontSize:13}}>Predikat {iqroGradeFor(v.score)} · {iqroDecisionFor(v.score)}</div>:null) : <label style={{display:'block',marginTop:8}}><span style={labelStyle}>Koreksian bacaan</span><input style={fieldStyle} value={v.correction_note||''} onChange={e=>setDailyReadings(old=>({...old,[s.id]:{...v,correction_note:e.target.value}}))}/></label>) : null}
          </div>})}
        </div>
        <div style={{...panel,borderBottom:'3px solid #d5e2d8'}}>
          <h3 style={{marginTop:0}}>📚 Materi pembelajaran tambahan</h3>
          <p style={{fontSize:13,color:'#718075'}}>Centang materi yang benar-benar sudah diajarkan kepada kelas. Yang belum dicentang akan muncul kembali pada pertemuan berikutnya.</p>
          {dailyVisibleMaterials.length?dailyVisibleMaterials.map(x=>{const detail=dailyMaterialDetails[x.id]||{};const selected=dailyTaught.includes(x.id);const mode=x.record_mode||'class_progress';return <div key={x.id} style={{padding:'12px 2px',borderBottom:'1px solid #e5ece6',fontSize:13}}>
            <label style={{display:'flex',alignItems:'flex-start',gap:10}}>
              <input type="checkbox" checked={selected} onChange={e=>setDailyTaught(old=>e.target.checked?[...old,x.id]:old.filter(id=>id!==x.id))}/>
              <span><b>{x.subject}</b><span style={{display:'block',marginTop:3}}>{x.item_title}</span>{x.description&&<small style={{display:'block',color:'#718075'}}>{x.description}</small>}
                <small style={{display:'block',marginTop:4,color:'#28734c'}}>{({mandatory:'Wajib',semi_mandatory:'Semi Wajib',regular:'Reguler'})[x.material_type||'regular']} · {({teacher_talaqqi:'Talaqqi bersama guru',individual_reading:'Privat bacaan & nilai individu',topic_page_only:'Catat topik/halaman tanpa nilai individu',class_progress:'Progres materi kelas'})[mode]}</small>
              </span>
            </label>
            {selected&&(mode==='teacher_talaqqi'||mode==='topic_page_only')&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:8,margin:'10px 0 0 28px'}}>
              <label><span style={labelStyle}>Topik / materi yang dibahas</span><input style={fieldStyle} value={detail.topic||''} onChange={e=>setDailyMaterialDetails(old=>({...old,[x.id]:{...detail,topic:e.target.value}}))} placeholder="Nama surah atau topik"/></label>
              <label><span style={labelStyle}>Halaman / rentang halaman</span><input style={fieldStyle} value={detail.page_reference||''} onChange={e=>setDailyMaterialDetails(old=>({...old,[x.id]:{...detail,page_reference:e.target.value}}))} placeholder="Contoh: 12–14"/></label>
            </div>}
          </div>}) : <div style={{padding:12,background:'#f6f8f6',borderRadius:10,fontSize:13}}>Tidak ada materi lanjutan yang tertunda. Admin dapat menambahkan materi berikutnya melalui Bank Materi.</div>}
          {dailyTaught.length>0&&<div style={{marginTop:10,fontSize:12,color:'#277044'}}>✓ {dailyTaught.length} materi ditandai sudah diajarkan pada pertemuan ini.</div>}
        </div>
        <div style={{...panel,display:'flex',justifyContent:'flex-end',gap:8,flexWrap:'wrap'}}><button style={softBtn} disabled={dailyLoading} onClick={()=>saveDailyMeeting(false)}>Simpan Draft</button><button style={btn} disabled={dailyLoading} onClick={()=>saveDailyMeeting(true)}>✓ Simpan & Selesaikan Pertemuan</button></div>
      </>}
    </div>}

    {tab==='leave' && <div style={{display:'grid',gap:14}}>
      <div style={panel}>
        <h3 style={{marginTop:0}}>Pengajuan Izin Mengajar / Cuti</h3>
        <p style={{fontSize:13,color:'#718075'}}>Isi tanggal izin. Sistem menentukan kategori berdasarkan lama izin.</p>
        <form onSubmit={submitTeacherAbsenceRequest} style={{display:'grid',gap:10}}>
          {editingAbsenceRequest&&<div style={{padding:10,background:'#fff8e8',border:'1px solid #ead9ad',borderRadius:9,fontSize:13}}>Sedang mengedit pengajuan tanggal {editingAbsenceRequest.start_date}. <button type="button" style={{...softBtn,marginLeft:6}} onClick={()=>{setEditingAbsenceRequest(null);setAbsenceReason('');setAbsenceClassIds([]);setProposedReplacementDate('');setProposedSubstituteByClass({});}}>Batal edit</button></div>}
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:9}}>
            <label><span style={labelStyle}>Tanggal mulai *</span><input required type="date" style={fieldStyle} value={absenceStartDate} onChange={e=>{setAbsenceStartDate(e.target.value);if(absenceEndDate<e.target.value)setAbsenceEndDate(e.target.value);}}/></label>
            <label><span style={labelStyle}>Tanggal selesai *</span><input required type="date" min={absenceStartDate} style={fieldStyle} value={absenceEndDate} onChange={e=>setAbsenceEndDate(e.target.value)}/></label>
          </div>
          <div style={{padding:12,borderRadius:10,background:'#f4f8f4',border:'1px solid #dfe9e0',fontSize:13}}>
            <b>Kategori pengajuan: </b>{!absenceStartDate||!absenceEndDate?'Pilih tanggal':Math.round((new Date(absenceEndDate+'T00:00:00').getTime()-new Date(absenceStartDate+'T00:00:00').getTime())/86400000)+1===1?'Izin 1 hari':Math.round((new Date(absenceEndDate+'T00:00:00').getTime()-new Date(absenceStartDate+'T00:00:00').getTime())/86400000)+1<=7?'Cuti pendek (2–7 hari)':'Cuti panjang (8–30 hari)'}
          </div>
          {Math.round((new Date(absenceEndDate+'T00:00:00').getTime()-new Date(absenceStartDate+'T00:00:00').getTime())/86400000)+1===1&&<div style={{...panel,margin:0}}>
            <b>Bagaimana kelas ditangani?</b>
            <label style={{display:'flex',gap:8,alignItems:'center',marginTop:9}}><input type="radio" name="singleDayAction" checked={singleDayAction==='reschedule'} onChange={()=>setSingleDayAction('reschedule')}/> A. Ajukan penggantian jadwal</label>
            {singleDayAction==='reschedule'&&<label style={{display:'block',marginTop:8}}><span style={labelStyle}>Tanggal penggantian yang diajukan *</span><input required type="date" min={absenceStartDate} style={fieldStyle} value={proposedReplacementDate} onChange={e=>setProposedReplacementDate(e.target.value)}/></label>}
            <label style={{display:'flex',gap:8,alignItems:'center',marginTop:9}}><input type="radio" name="singleDayAction" checked={singleDayAction==='holiday'} onChange={()=>setSingleDayAction('holiday')}/> B. Meliburkan kelas</label>
            <label style={{display:'flex',gap:8,alignItems:'center',marginTop:9}}><input type="radio" name="singleDayAction" checked={singleDayAction==='substitute'} onChange={()=>setSingleDayAction('substitute')}/> C. Ajukan guru pengganti</label>
            {singleDayAction==='substitute'&&(absenceClassIds.length?absenceClassIds:[]).map(id=><label key={id} style={{display:'block',marginTop:8}}><span style={labelStyle}>Calon pengganti · {classes.find(x=>x.id===id)?.name||'Kelas'}</span><MQSelect style={fieldStyle} value={proposedSubstituteByClass[id]||''} onChange={e=>setProposedSubstituteByClass(old=>({...old,[id]:e.target.value}))}><option value="">Pilih guru yang sudah bersedia</option>{activeSubstituteTeachers.map(t=><option key={t.authUserId} value={t.authUserId}>{t.full_name}</option>)}</MQSelect></label>)} 
          </div>}
          {Math.round((new Date(absenceEndDate+'T00:00:00').getTime()-new Date(absenceStartDate+'T00:00:00').getTime())/86400000)+1>=2&&<div style={{padding:12,borderRadius:10,background:'#fff8e8',border:'1px solid #ead9ad',fontSize:13}}>
            Untuk setiap kelas, ajukan guru pengganti yang sudah bersedia menggantikan. Admin akan mengonfirmasi kesediaannya dan memeriksa jadwal sebelum menyetujui cuti.
            {(absenceClassIds||[]).map(id=><label key={id} style={{display:'block',marginTop:8}}><span style={labelStyle}>Calon pengganti · {classes.find(x=>x.id===id)?.name||'Kelas'}</span><MQSelect style={fieldStyle} value={proposedSubstituteByClass[id]||''} onChange={e=>setProposedSubstituteByClass(old=>({...old,[id]:e.target.value}))}><option value="">Pilih guru yang sudah bersedia</option>{activeSubstituteTeachers.map(t=><option key={t.authUserId} value={t.authUserId}>{t.full_name}</option>)}</MQSelect></label>)} 
          </div>}
          <div><span style={labelStyle}>Kelas yang ditinggalkan *</span><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:7,marginTop:7}}>
            {classes.filter(x=>assignments.some(a=>a.class_id===x.id&&a.teacher_user_id===currentUserId)).map(x=><label key={x.id} style={{display:'flex',gap:7,alignItems:'center',fontSize:13}}><input type="checkbox" checked={absenceClassIds.includes(x.id)} onChange={e=>setAbsenceClassIds(old=>e.target.checked?[...old,x.id]:old.filter(id=>id!==x.id))}/>{x.name} · {x.level}</label>)}
          </div></div>
          <label><span style={labelStyle}>Alasan / catatan</span><textarea rows={3} style={fieldStyle} value={absenceReason} onChange={e=>setAbsenceReason(e.target.value)} placeholder="Tuliskan alasan izin/cuti"/></label>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="submit" style={btn} disabled={busy}>{busy?'Menyimpan...':editingAbsenceRequest?'Simpan Perubahan':'Kirim Pengajuan'}</button>{editingAbsenceRequest&&<button type="button" style={softBtn} disabled={busy} onClick={()=>setEditingAbsenceRequest(null)}>Batal Edit</button>}</div>
        </form>
      </div>
      <div style={panel}><h3 style={{marginTop:0}}>Riwayat Pengajuan Saya</h3>
        {absenceRequests.filter(r=>r.requested_by===currentUserId).length===0?<p style={{fontSize:13,color:'#718075'}}>Belum ada pengajuan.</p>:absenceRequests.filter(r=>r.requested_by===currentUserId).map(r=><div key={r.id} style={{padding:'10px 0',borderBottom:'1px solid #e5ece6'}}>
          <b>{r.request_type==='long_leave'?'Cuti panjang':r.request_type==='short_leave'?'Cuti pendek':r.request_type==='single_meeting'?'Izin 1 hari':'Pengajuan lama'} · {r.start_date}{r.end_date!==r.start_date?' s.d. '+r.end_date:''}</b>
          <div style={{fontSize:12,color:'#68796d',marginTop:4}}>{(r.class_ids||[]).map(id=>classes.find(c=>c.id===id)?.name||'Kelas').join(', ')}</div>
          <div style={{fontSize:13,marginTop:5}}><b>Tindakan: </b>{r.request_type!=='single_meeting'?(r.request_type==='short_leave'?'Cuti pendek':'Cuti panjang'):r.single_day_action==='holiday'?'Meliburkan kelas':r.single_day_action==='reschedule'?'Mengajukan penggantian jadwal':r.single_day_action==='substitute'?'Mengajukan guru pengganti':'Izin satu hari'}</div>
          {r.proposed_replacement_date&&<div style={{fontSize:12,marginTop:3}}>Tanggal pengganti yang diajukan: <b>{r.proposed_replacement_date}</b></div>}
          {r.proposed_substitutes&&Object.keys(r.proposed_substitutes).length>0&&<div style={{fontSize:12,marginTop:3}}>Calon guru pengganti: {(r.class_ids||[]).map(id=>`${classes.find(c=>c.id===id)?.name||'Kelas'}: ${activeSubstituteTeachers.find(x=>x.authUserId===r.proposed_substitutes[id])?.full_name||'Nama guru tidak ditemukan'}`).join(' · ')}</div>}
          <div style={{fontSize:12,color:'#68796d',marginTop:4}}>Catatan: {r.reason||'—'}</div>
          <small style={{color:r.status==='approved'?'#28734c':r.status==='rejected'||r.status==='cancelled'?'#a4473f':'#98752b'}}>Status: {r.status==='pending'?'Menunggu':r.status==='approved'?'Disetujui':r.status==='rejected'?'Ditolak':r.status==='cancelled'?'Dibatalkan':r.status}</small>
          {r.status==='pending'&&<div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}><button type="button" style={softBtn} disabled={busy} onClick={()=>editTeacherAbsence(r)}>Edit Pengajuan</button><button type="button" style={{...softBtn,color:'#a4473f',borderColor:'#e6c9c5'}} disabled={busy} onClick={()=>cancelTeacherAbsence(r)}>Batalkan Pengajuan</button></div>}
        </div>)}
      </div>
    </div>}
    {tab==='leaveAdmin' && <div style={{display:'grid',gap:14}}>
      <div style={panel}><h3 style={{marginTop:0}}>Pengajuan Izin & Cuti Guru</h3>
        {absenceRequests.filter(r=>r.status==='pending').length===0?<p style={{fontSize:13,color:'#718075'}}>Tidak ada pengajuan yang menunggu.</p>:absenceRequests.filter(r=>r.status==='pending').map(r=><div key={r.id} style={{padding:'12px 0',borderBottom:'1px solid #e5ece6'}}>
          <b>{teachers.find(t=>teacherAuthId(t)===r.requested_by)?.full_name||'Guru'} · {r.request_type==='long_leave'?'Cuti panjang':r.request_type==='short_leave'?'Cuti pendek':r.request_type==='single_meeting'?'Izin 1 hari':'Pengajuan lama'}</b>
          <div style={{fontSize:12,color:'#68796d',margin:'5px 0'}}>{r.start_date} s.d. {r.end_date} · {(r.class_ids||[]).map(id=>classes.find(c=>c.id===id)?.name||'Kelas').join(', ')}</div>
          <div style={{fontSize:13,marginBottom:5}}><b>Tindakan: </b>{r.request_type!=='single_meeting'?(r.request_type==='short_leave'?'Cuti pendek':'Cuti panjang'):r.single_day_action==='holiday'?'Meliburkan kelas':r.single_day_action==='reschedule'?'Mengajukan penggantian jadwal':r.single_day_action==='substitute'?'Mengajukan guru pengganti':'Izin satu hari'}</div>
          {r.proposed_replacement_date&&<div style={{fontSize:12,marginBottom:5}}>Tanggal pengganti yang diajukan: <b>{r.proposed_replacement_date}</b></div>}
          {r.proposed_substitutes&&Object.keys(r.proposed_substitutes).length>0&&<div style={{fontSize:12,marginBottom:5}}>Calon pengganti: {(r.class_ids||[]).map(id=>`${classes.find(c=>c.id===id)?.name||'Kelas'}: ${activeSubstituteTeachers.find(t=>t.authUserId===r.proposed_substitutes[id])?.full_name||'Nama guru tidak ditemukan'}`).join(' · ')}</div>}
          <div style={{fontSize:13,marginBottom:9}}>Catatan guru: {r.reason||'—'}</div>
          <button type="button" style={{...softBtn,color:'#a4473f'}} disabled={busy} onClick={()=>rejectTeacherAbsence(r)}>Tolak pengajuan</button>
          {(r.request_type==='short_leave'||r.request_type==='long_leave'||r.single_day_action==='substitute')&&<div style={{display:'grid',gap:9,marginTop:10}}>
            <b style={{fontSize:13}}>Tentukan guru pengganti untuk setiap kelas</b>
            {(r.class_ids||[]).map(classId=>{const cl=classes.find(x=>x.id===classId);const original=assignments.find(a=>a.class_id===classId)?.teacher_user_id||r.requested_by;const proposed=(r.proposed_substitutes||{})[classId];const chosen=(leaveSubstituteByRequest[r.id]||{})[classId]||proposed;const teacher=activeSubstituteTeachers.find(t=>t.authUserId===chosen);return <div key={classId} style={{padding:9,border:'1px solid #e3ebe4',borderRadius:9}}><div style={{fontSize:13,fontWeight:600}}>{cl?.name||'Kelas'} · {teacher?.full_name||'Calon belum ditentukan'}</div><MQSelect style={{...fieldStyle,marginTop:6}} value={chosen||''} onChange={e=>{setLeaveSubstituteByRequest(old=>({...old,[r.id]:{...(old[r.id]||{}),[classId]:e.target.value}}));setLeaveSubstituteConfirmed(old=>({...old,[r.id]:{...(old[r.id]||{}),[classId]:false}}));}}><option value="">Pilih guru pengganti</option>{activeSubstituteTeachers.filter(t=>t.authUserId!==r.requested_by&&t.authUserId!==original).map(t=><option key={t.authUserId} value={t.authUserId}>{t.full_name}</option>)}</MQSelect><label style={{display:'flex',gap:7,alignItems:'center',fontSize:12,marginTop:7}}><input type="checkbox" checked={!!leaveSubstituteConfirmed[r.id]?.[classId]} onChange={e=>setLeaveSubstituteConfirmed(old=>({...old,[r.id]:{...(old[r.id]||{}),[classId]:e.target.checked}}))}/> Saya sudah mengonfirmasi guru ini bersedia</label></div>})}
            <button type="button" style={btn} disabled={busy||(r.class_ids||[]).some(id=>!((leaveSubstituteByRequest[r.id]||{})[id]||(r.proposed_substitutes||{})[id])||!leaveSubstituteConfirmed[r.id]?.[id])} onClick={()=>approveLongLeave(r)}>Setujui & Tugaskan</button>
          </div>}
          {r.request_type==='single_meeting'&&r.single_day_action==='reschedule'&&<button type="button" style={{...btn,marginTop:10}} disabled={busy} onClick={()=>approveSingleDayAbsence(r)}>Setujui penggantian jadwal</button>}
          {r.request_type==='single_meeting'&&r.single_day_action==='holiday'&&<button type="button" style={{...btn,marginTop:10}} disabled={busy} onClick={()=>approveSingleDayAbsence(r)}>Setujui & catat kelas libur</button>}
          {r.request_type==='single_meeting'&&<small style={{display:'block',marginTop:7,color:'#718075'}}>Persetujuan akan memproses jadwal kelas sesuai tindakan yang diajukan guru.</small>}
        </div>)}
      </div>
        {absenceRequests.filter(r=>r.status==='approved'&&r.request_type==='single_meeting'&&r.single_day_action==='holiday').length>0&&<div style={{marginTop:16,paddingTop:12,borderTop:'1px solid #e5ece6'}}>
          <h4 style={{margin:'0 0 8px'}}>Izin libur yang sudah disetujui</h4>
          {absenceRequests.filter(r=>r.status==='approved'&&r.request_type==='single_meeting'&&r.single_day_action==='holiday').map(r=><div key={r.id} style={{padding:'10px 0',borderBottom:'1px solid #e5ece6'}}>
            <b>{teachers.find(t=>teacherAuthId(t)===r.requested_by)?.full_name||'Guru'} · {r.start_date}</b>
            <div style={{fontSize:12,color:'#68796d',margin:'4px 0'}}>{(r.class_ids||[]).map(id=>classes.find(c=>c.id===id)?.name||'Kelas').join(', ')}</div>
            <button type="button" style={softBtn} disabled={busy} onClick={()=>restoreApprovedHoliday(r)}>Pulihkan jadwal pembelajaran</button>
          </div>)}
        </div>}
    </div>}
    {tab==='teachingRecap' && <div style={{display:'grid',gap:10}}>
      <div style={{...panel,padding:12}}>
        <h3 style={{margin:'0 0 10px',fontSize:16}}>Kalender Rekap Mengajar</h3>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:8,alignItems:'end'}}>
          <label><span style={labelStyle}>Bulan</span><input type="month" style={{...fieldStyle,fontSize:13,padding:'7px 9px'}} value={recapMonth} onChange={e=>setRecapMonth(e.target.value)}/></label>
          <label><span style={labelStyle}>Pilih guru</span><MQSelect style={{...fieldStyle,fontSize:13,padding:'7px 9px'}} value={recapTeacherId} onChange={e=>{setRecapTeacherId(e.target.value);setRecapClassId('all');}}><option value="all">Semua guru</option>{teachers.map(t=><option key={t.user_id} value={t.user_id}>{t.full_name}</option>)}</MQSelect></label>
          <label><span style={labelStyle}>Pilih kelas</span><MQSelect style={{...fieldStyle,fontSize:13,padding:'7px 9px'}} value={recapClassId} onChange={e=>setRecapClassId(e.target.value)}><option value="all">Semua kelas</option>{classes.filter(cl=>recapTeacherId==='all'||recapRows.some(x=>x.class_id===cl.id&&((x.session_outcome==='held'||x.status==='completed')?(x.last_taught_by_user_id||x.substitute_teacher_user_id||x.teacher_user_id)===recapTeacherId:x.teacher_user_id===recapTeacherId))).map(cl=><option key={cl.id} value={cl.id}>{cl.name}</option>)}</MQSelect></label>
          <button type="button" style={{...btn,padding:'8px 12px',fontSize:12}} disabled={recapLoading} onClick={loadTeachingRecap}>{recapLoading?'Memuat...':'Tampilkan'}</button>
          <button type="button" style={{...softBtn,padding:'8px 12px',fontSize:12}} disabled={!recapRows.length} onClick={exportTeachingRecapCsv}>Unduh Excel</button>
        </div>
        {recapRows.length>0&&(()=>{
          const isHeld=x=>x.session_outcome==='held'||x.status==='completed';
          const actualTeacherId=x=>isHeld(x)?(x.last_taught_by_user_id||x.substitute_teacher_user_id||x.teacher_user_id):x.teacher_user_id;
          const rows=recapRows.filter(x=>(recapTeacherId==='all'||actualTeacherId(x)===recapTeacherId)&&(recapClassId==='all'||x.class_id===recapClassId));
          const [year,month]=recapMonth.split('-').map(Number);
          const firstDay=(new Date(year,month-1,1).getDay()+6)%7;
          const days=new Date(year,month,0).getDate();
          const byDay={};rows.forEach(x=>{const d=Number(x.meeting_date?.slice(8,10));if(d){(byDay[d]||(byDay[d]=[])).push(x);}});
          const wasSubstituted=x=>isHeld(x)&&!!actualTeacherId(x)&&actualTeacherId(x)!==x.teacher_user_id;
          const tone=x=>x.session_outcome==='cancelled_no_replacement'||x.session_outcome==='rescheduled'?'red':(x.session_outcome==='held'||x.status==='completed')?(wasSubstituted(x)?'yellow':'green'):'neutral';
          const colors={green:{bg:'#e6f4e9',border:'#9bcaa6',color:'#245d35'},yellow:{bg:'#fff4d6',border:'#e8c76e',color:'#795b12'},red:{bg:'#fde9e7',border:'#e5aaa4',color:'#963d35'},neutral:{bg:'#f2f4f2',border:'#d9dfda',color:'#66736a'}};
          const heldRows=rows.filter(x=>x.session_outcome==='held'||x.status==='completed');
          const substitutedRows=heldRows.filter(wasSubstituted);
          const redRows=rows.filter(x=>x.session_outcome==='cancelled_no_replacement'||x.session_outcome==='rescheduled');
          const classGroups=(recapClassId==='all'?classes.filter(cl=>rows.some(x=>x.class_id===cl.id)):classes.filter(cl=>cl.id===recapClassId)).map(cl=>{const items=rows.filter(x=>x.class_id===cl.id);const held=items.filter(x=>x.session_outcome==='held'||x.status==='completed');return {cl,completed:held.filter(x=>!wasSubstituted(x)).length,substituted:held.filter(wasSubstituted).length,red:items.filter(x=>x.session_outcome==='cancelled_no_replacement'||x.session_outcome==='rescheduled').length};});
          const teacherName=id=>teachers.find(t=>t.user_id===id)?.full_name||'Belum tercatat';
          return <div style={{marginTop:12}}>
            <div style={{fontSize:12,fontWeight:800,color:'#315b42',marginBottom:7}}>Ringkasan bulan {new Date(year,month-1,1).toLocaleDateString('id-ID',{month:'long',year:'numeric'})}</div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:6,marginBottom:13}}>
              <div style={{background:'#e6f4e9',borderRadius:8,padding:8,textAlign:'center'}}><b style={{display:'block',fontSize:19,color:'#245d35'}}>{heldRows.length}</b><span style={{fontSize:10,color:'#245d35'}}>Total terlaksana</span></div>
              <div style={{background:'#fff4d6',borderRadius:8,padding:8,textAlign:'center'}}><b style={{display:'block',fontSize:19,color:'#795b12'}}>{substitutedRows.length}</b><span style={{fontSize:10,color:'#795b12'}}>Guru pengganti</span></div>
              <div style={{background:'#fde9e7',borderRadius:8,padding:8,textAlign:'center'}}><b style={{display:'block',fontSize:19,color:'#963d35'}}>{redRows.length}</b><span style={{fontSize:10,color:'#963d35'}}>Libur / gagal</span></div>
            </div>
            <div style={{fontSize:12,fontWeight:800,color:'#315b42',marginBottom:7}}>Hitungan per kelas</div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:7,marginBottom:12}}>
              {classGroups.map(({cl,completed,substituted,red})=><div key={cl.id} style={{border:'1px solid #e0e8e1',borderRadius:9,padding:9,background:'#fff'}}>
                <div style={{fontSize:12,fontWeight:800,color:'#244b34',marginBottom:7}}>{cl.name}</div>
                <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:5}}>
                  <div style={{background:'#e6f4e9',borderRadius:6,padding:'6px 4px',textAlign:'center'}}><b style={{display:'block',fontSize:16,color:'#245d35'}}>{completed}</b><span style={{fontSize:9,color:'#245d35'}}>Terlaksana</span></div>
                  <div style={{background:'#fff4d6',borderRadius:6,padding:'6px 4px',textAlign:'center'}}><b style={{display:'block',fontSize:16,color:'#795b12'}}>{substituted}</b><span style={{fontSize:9,color:'#795b12'}}>Guru pengganti</span></div>
                  <div style={{background:'#fde9e7',borderRadius:6,padding:'6px 4px',textAlign:'center'}}><b style={{display:'block',fontSize:16,color:'#963d35'}}>{red}</b><span style={{fontSize:9,color:'#963d35'}}>Libur / gagal</span></div>
                </div>
              </div>)}
            </div>
            <div style={{fontSize:10,color:'#718075',marginBottom:10}}>Pembelajaran yang dilaksanakan guru pengganti atau guru yang menerima pengalihan sementara ditandai kuning.</div>
            <div style={{display:'flex',gap:10,flexWrap:'wrap',fontSize:11,marginBottom:10,color:'#53665a'}}>
              <span><b style={{color:'#287343'}}>■</b> Terlaksana oleh guru kelas</span><span><b style={{color:'#b88918'}}>■</b> Terlaksana oleh guru pengganti</span><span><b style={{color:'#bd5148'}}>■</b> Libur / pengalihan tidak terlaksana</span>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:4}}>
              {['Sen','Sel','Rab','Kam','Jum','Sab','Ahd'].map(d=><div key={d} style={{textAlign:'center',fontSize:10,fontWeight:800,color:'#718075',padding:'4px 0'}}>{d}</div>)}
              {Array.from({length:firstDay},(_,i)=><div key={'blank'+i} style={{minHeight:52}}/>)}
              {Array.from({length:days},(_,i)=>{
                const day=i+1,items=byDay[day]||[];
                return <div key={day} style={{minHeight:58,border:'1px solid #e3e9e4',borderRadius:7,padding:4,background:items.length?'#fff':'#fafbfa'}}>
                  <div style={{fontSize:10,fontWeight:800,color:'#68796d',marginBottom:3}}>{day}</div>
                  {items.map(x=>{const t=colors[tone(x)];return <details key={x.id} style={{marginTop:3,padding:'3px 2px',borderRadius:4,background:t.bg,border:'1px solid '+t.border,color:t.color,fontSize:9,lineHeight:1.25,overflowWrap:'anywhere'}}><summary style={{cursor:'pointer'}}>{classes.find(cl=>cl.id===x.class_id)?.name||'Kelas'}<div style={{fontWeight:700}}>{tone(x)==='green'?'Selesai':tone(x)==='yellow'?'Guru pengganti':tone(x)==='red'?'Libur / gagal':'Terjadwal'}</div><div>{teacherName(actualTeacherId(x))}</div></summary><div style={{paddingTop:4,borderTop:'1px solid '+t.border,marginTop:3}}>Guru utama: {teacherName(x.teacher_user_id)}<br/>Guru aktual: {teacherName(x.last_taught_by_user_id||x.substitute_teacher_user_id||x.teacher_user_id)}{x.outcome_reason?<><br/>Catatan: {x.outcome_reason}</>:null}</div></details>;})}
                </div>;
              })}
            </div>
            <div style={{fontSize:11,color:'#718075',marginTop:9}}>{rows.length} catatan pertemuan ditampilkan · pilih guru dan kelas untuk mempersempit kalender.</div>
          </div>;
        })()}
        {recapRows.length===0&&!recapLoading&&<p style={{fontSize:12,color:'#718075',margin:'12px 0 0'}}>Pilih bulan, guru, dan kelas lalu tekan Tampilkan.</p>}
      </div>
    </div>}
    {tab==='history' && <div style={{display:'grid',gap:14}}>
      <div style={{...panel,borderBottom:'3px solid #d5e2d8'}}>
        <h3 style={{marginTop:0}}>Riwayat Pembelajaran Harian</h3>
        <p style={{fontSize:13,color:'#718075'}}>Pilih kelas dan tanggal untuk melihat catatan pertemuan lengkap: absensi seluruh santri, evaluasi bacaan, nilai, koreksian, dan materi yang diajarkan.</p>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
          <label><span style={labelStyle}>Kelompok kelas *</span><MQSelect style={fieldStyle} value={historyClassId} onChange={e=>{setHistoryClassId(e.target.value);setHistoryMeeting(null);setHistoryRows([]);}}><option value="">Pilih kelompok</option>{classes.map(x=><option key={x.id} value={x.id}>{x.name} · {x.level}</option>)}</MQSelect></label>
          <label><span style={labelStyle}>Tanggal acuan *</span><input type="date" style={fieldStyle} value={historyDate} onChange={e=>{setHistoryDate(e.target.value);setHistoryMeeting(null);}}/></label>
          <label><span style={labelStyle}>Rentang riwayat</span><select style={fieldStyle} value={historyRange} onChange={e=>setHistoryRange(e.target.value)}><option value="week">1 Pekan (Senin–Ahad)</option><option value="month">1 Bulan (kalender)</option></select></label>
          <button style={{...btn,alignSelf:'end'}} disabled={historyLoading} onClick={loadLearningHistory}>{historyLoading?'Memuat...':'Tampilkan Riwayat'}</button>
        </div>
      </div>
      {historyRows.length>0&&!historyMeeting&&<div style={{...panel,borderBottom:'3px solid #d5e2d8'}}>
        <h3 style={{marginTop:0}}>Rekap Riwayat {historyRange==='week'?'Pekan':'Bulanan'}</h3>
        <p style={{fontSize:12,color:'#718075'}}>Pilih salah satu tanggal untuk membuka absensi dan catatan pembelajaran secara lengkap.</p>
        <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr)',gap:12}}>
          {historyRows.map(m=><article key={m.id} style={{border:'1px solid #dfe9e1',borderRadius:12,padding:13,background:historyMeeting?.id===m.id?'#f1f8f2':'#fff',minWidth:0,width:'100%'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:8,flexWrap:'wrap'}}>
              <b style={{fontSize:14,color:'#244b34'}}>{new Date(m.meeting_date+'T12:00:00').toLocaleDateString('id-ID',{weekday:'long',day:'2-digit',month:'long',year:'numeric'})}</b>
              <span style={{padding:'4px 8px',borderRadius:20,fontSize:11,fontWeight:800,background:m.status==='completed'?'#e8f5eb':'#fff5df',color:m.status==='completed'?'#27613c':'#8a641d'}}>{m.status==='completed'?'Selesai':'Draft'}</span>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:6,margin:'12px 0'}}>
              {['Hadir','Izin','Sakit','Alpa'].map((label,i)=><div key={label} style={{textAlign:'center',padding:'8px 3px',borderRadius:8,background:['#edf6ef','#fff8e9','#fff8e9','#fff0ed'][i]}}><div style={{fontSize:10,color:'#68796d'}}>{label}</div><b style={{fontSize:18,color:['#27613c','#8a641d','#8a641d','#a13f32'][i]}}>{[m.present,m.excused,m.sick,m.absent][i]}</b></div>)}
            </div>
            <div style={{display:'flex',gap:8,flexWrap:'wrap',fontSize:11,color:'#607267',margin:'2px 0 12px'}}>
              <span>{m.readings.length} evaluasi bacaan</span><span>·</span><span>{m.materials.length} materi tercatat</span>
            </div>
            <button type="button" style={{...softBtn,width:'100%'}} onClick={()=>selectHistoryMeeting(m)}>Lihat detail pertemuan</button>
          </article>)}
        </div>
      </div>}
      {historyMeeting&&<>
        <div style={{...panel,borderBottom:'3px solid #d5e2d8'}}>
          <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><div><h3 style={{margin:'0 0 5px'}}>Detail Pertemuan</h3><b>{historyMeeting.classInfo?.name||'Kelompok kelas'}</b><div style={{fontSize:13,color:'#718075'}}>{historyMeeting.classInfo?.level||''} · {historyMeeting.meeting_date} · Pengajar: {historyMeeting.classInfo?.teacher_name||'Tidak tercatat'}</div></div><div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}><span style={{...softBtn,alignSelf:'start',cursor:'default'}}>{historyMeeting.status==='completed'?'Pertemuan selesai':'Draft / belum selesai'}</span><button type='button' style={softBtn} onClick={()=>{setHistoryMeeting(null);setHistoryAttendance([]);setHistoryReadings([]);setHistoryMaterials([]);setHistoryStudentFilter('');}}>Kembali ke daftar pertemuan</button></div></div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(110px,1fr))',gap:8,marginTop:14}}>
            {['present','excused','sick','absent'].map((k,i)=><div key={k} style={{padding:10,border:'1px solid #e2eae3',borderRadius:10}}><div style={{fontSize:11,color:'#718075'}}>{['Hadir','Izin','Sakit','Alpa'][i]}</div><b style={{fontSize:20}}>{historyAttendance.filter(x=>x.status===k).length}</b></div>)}
          </div>
        </div>
        <div style={{...panel,borderBottom:'3px solid #d5e2d8'}}>
          <h3 style={{marginTop:0,display:'flex',alignItems:'center',gap:9}}><UsersRound size={21}/> Absensi seluruh santri</h3>
          <label style={{display:'block',marginBottom:12}}><span style={labelStyle}>Cari santri pada detail riwayat</span><input style={fieldStyle} value={historyStudentFilter} onChange={e=>setHistoryStudentFilter(e.target.value)} placeholder="Ketik nama santri..."/></label>
          {historyAttendance.filter(x=>(x.student?.full_name||'').toLocaleLowerCase('id').includes(historyStudentFilter.trim().toLocaleLowerCase('id'))).length?<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:8}}>{historyAttendance.filter(x=>(x.student?.full_name||'').toLocaleLowerCase('id').includes(historyStudentFilter.trim().toLocaleLowerCase('id'))).map(x=>{const status=({present:'Hadir',excused:'Izin',sick:'Sakit',absent:'Alpa'})[x.status]||x.status;const color=x.status==='present'?'#27613c':x.status==='absent'?'#a13f32':'#8a641d';const bg=x.status==='present'?'#edf6ef':x.status==='absent'?'#fff0ed':'#fff8e9';return <div key={x.id} style={{padding:11,border:'1px solid #e2eae3',borderRadius:10,background:'#fff'}}><div style={{fontWeight:800,fontSize:14}}>{x.student?.full_name||'Santri'}</div><span style={{display:'inline-block',marginTop:7,padding:'4px 9px',borderRadius:20,background:bg,color,fontSize:12,fontWeight:800}}>{status}</span>{x.note&&<div style={{fontSize:12,color:'#718075',marginTop:6}}>Catatan: {x.note}</div>}</div>})}</div>:<p style={{color:'#718075'}}>Tidak ada data santri yang cocok dengan pencarian ini.</p>}
        </div>
        <div style={{...panel,borderBottom:'3px solid #d5e2d8'}}>
          <h3 style={{marginTop:0,display:'flex',alignItems:'center',gap:9}}><ClipboardCheck size={21}/> Evaluasi bacaan</h3>
          {historyReadings.filter(x=>(x.student?.full_name||'').toLocaleLowerCase('id').includes(historyStudentFilter.trim().toLocaleLowerCase('id'))).length?<div style={{display:'grid',gap:10}}>
            {isHistorySharedQuran&&<div style={{padding:12,borderRadius:11,background:'#f1f7f2',border:'1px solid #dce8de'}}><div style={{fontSize:12,fontWeight:800,color:'#315b42',marginBottom:4}}>Posisi bacaan kelas</div><div style={{fontSize:14,fontWeight:700,color:'#244b34'}}>{historyReadings.find(x=>x.current_position)?.current_position||'Tidak ada posisi bacaan tercatat.'}</div><div style={{fontSize:11,color:'#718075',marginTop:4}}>Posisi ini berlaku untuk seluruh santri pada pertemuan tersebut.</div></div>}
            {historyReadings.filter(x=>(x.student?.full_name||'').toLocaleLowerCase('id').includes(historyStudentFilter.trim().toLocaleLowerCase('id'))).map(x=><article key={x.id} style={{padding:12,border:'1px solid #e2eae3',borderRadius:11,background:'#fff',minWidth:0}}>
              <div style={{fontWeight:800,color:'#244b34',fontSize:14,marginBottom:9}}>{x.student?.full_name||'Santri'} <span style={{fontWeight:500,color:'#718075'}}>· {x.subject}</span></div>
              {!isHistorySharedQuran&&<div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:9,marginBottom:9}}><div style={{minWidth:0}}><span style={labelStyle}>Posisi sebelumnya</span><div style={{fontSize:13,overflowWrap:'anywhere'}}>{x.previous_position||'-'}</div></div><div style={{minWidth:0}}><span style={labelStyle}>Posisi hari ini</span><div style={{fontSize:13,fontWeight:700,overflowWrap:'anywhere'}}>{x.current_position||'-'}</div></div></div>}
              <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr)',gap:9}}><div><span style={labelStyle}>Nilai akhir</span><div style={{fontSize:13,fontWeight:700}}>{x.score===null||x.score===undefined?'-':String(x.score)+' · '+academicGradeFor(x.score)}</div></div><div style={{minWidth:0}}><span style={labelStyle}>Catatan pengajar</span><div style={{fontSize:13,overflowWrap:'anywhere'}}>{x.teacher_note||'-'}</div></div></div>
            </article>)}
          </div>:<p style={{color:'#718075'}}>Belum ada evaluasi bacaan yang tersimpan.</p>}
        </div>
        <div style={{...panel,borderBottom:'3px solid #d5e2d8'}}>
          <h3 style={{marginTop:0,display:'flex',alignItems:'center',gap:9}}><BookOpen size={21}/> Materi pembelajaran tambahan</h3>
          {historyMaterials.length?<div style={{display:'grid',gap:8}}>{historyMaterials.map(x=><article key={x.id} style={{padding:12,border:'1px solid #e2eae3',borderRadius:10,background:'#fff'}}><div style={{fontSize:12,fontWeight:800,color:'#36704d',marginBottom:3}}>{x.curriculum?.subject||'Materi'}</div><div style={{fontWeight:700,color:'#244b34',overflowWrap:'anywhere'}}>{x.curriculum?.item_title||'Materi tidak ditemukan'}</div>{x.curriculum?.description&&<small style={{display:'block',color:'#718075',marginTop:4}}>{x.curriculum.description}</small>}<div style={{fontSize:11,color:'#28734c',fontWeight:700,marginTop:7}}>✓ Sudah diajarkan</div></article>)}</div>:<p style={{color:'#718075'}}>Belum ada materi tambahan yang ditandai selesai pada pertemuan ini.</p>}
        </div>
        <div style={{...panel,borderBottom:'3px solid #d5e2d8'}}><h3 style={{marginTop:0,display:'flex',alignItems:'center',gap:9}}><FileText size={21}/> Catatan umum pengajar</h3><p style={{whiteSpace:'pre-wrap',fontSize:13}}>{historyMeeting.teacher_note||'Tidak ada catatan umum untuk pertemuan ini.'}</p></div>
      </>}
    </div>}

    {tab==='attendance' && <form style={panel} onSubmit={async e=>{e.preventDefault();const total=Number(attendanceForm.meetings_total),sum=Number(attendanceForm.meetings_present)+Number(attendanceForm.meetings_excused)+Number(attendanceForm.meetings_sick)+Number(attendanceForm.meetings_absent);if(sum>total){setError('Jumlah hadir, izin, sakit, dan alfa tidak boleh melebihi total pertemuan.');return;}setBusy(true);setError('');const st=students.find(x=>x.id===attendanceForm.student_id);const {error:err}=await supabase.from('academic_attendance_summaries').upsert({...attendanceForm,meetings_total:total,meetings_present:Number(attendanceForm.meetings_present),meetings_excused:Number(attendanceForm.meetings_excused),meetings_sick:Number(attendanceForm.meetings_sick),meetings_absent:Number(attendanceForm.meetings_absent),class_id:st?.class_id||null,institution_id:institutionId,updated_at:new Date().toISOString()},{onConflict:'student_id,period_id'});if(err)setError(err.message);else setNotice('Rekap absensi berhasil disimpan.');setBusy(false);}}>
      <h3 style={{marginTop:0}}>Rekap absensi santri</h3>
      <p style={{fontSize:13,color:'#718075'}}>Absensi dicatat terpisah dari penilaian materi dan akan menjadi bagian pendukung rapor.</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
        <label><span style={labelStyle}>Santri *</span><MQSelect required style={fieldStyle} value={attendanceForm.student_id} onChange={e=>setAttendanceForm({...attendanceForm,student_id:e.target.value})}><option value="">Pilih santri</option>{students.map(x=><option key={x.id} value={x.id}>{x.full_name}</option>)}</MQSelect></label>
        <label><span style={labelStyle}>Periode aktif</span><div style={{...fieldStyle,background:"#f1f6f2",display:"flex",alignItems:"center",minHeight:40,fontWeight:700}}>{activePeriod?.name||"Belum ada periode aktif"}</div></label>
        {['meetings_total','meetings_present','meetings_excused','meetings_sick','meetings_absent'].map((key,i)=><label key={key}><span style={labelStyle}>{['Total pertemuan','Hadir','Izin','Sakit','Alfa'][i]}</span><input type="number" min="0" required style={fieldStyle} value={attendanceForm[key]} onChange={e=>setAttendanceForm({...attendanceForm,[key]:e.target.value})}/></label>)}
      </div>
      <div style={{marginTop:12,padding:12,background:'#f0f6f1',borderRadius:10,fontSize:13}}>Persentase hadir: <b>{pct(attendanceForm.meetings_present,attendanceForm.meetings_total)}% · {gradeFor(pct(attendanceForm.meetings_present,attendanceForm.meetings_total))}</b></div>
      <button style={{...btn,marginTop:12}} disabled={busy}>Simpan absensi</button>
    </form>}
    
{tab==='assessment' && <div style={panel}>
      <h3 style={{marginTop:0}}>Penilaian Ujian Semester</h3>
      <p style={{fontSize:13,color:'#607267',marginTop:-4}}>Guru mengisi satu nilai untuk setiap item materi. Pembagian materi Hari 1–3 ditetapkan Admin dan berlaku seragam untuk seluruh santri.</p>
      <details style={{margin:'12px 0 14px',border:'1px solid #dce8df',borderRadius:10,background:'#fbfdfb',overflow:'hidden'}}>
        <summary style={{padding:'11px 13px',cursor:'pointer',fontWeight:700,fontSize:13,color:'#246b48'}}>Panduan Rubrik Penilaian · buka sebagai acuan guru</summary>
        <div style={{padding:'0 12px 12px'}}>
          <p style={{fontSize:12,color:'#607267',margin:'2px 0 9px'}}>Gunakan rentang nilai berikut sebagai dasar. Nilai diberikan satu kali untuk setiap item materi; indikator di bawah bukan kolom input tambahan.</p>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:7}}>
            {[{range:'90–100',grade:'A · Sangat baik',desc:'Lancar, tepat, mandiri, dan hampir tanpa kesalahan.'},{range:'80–89',grade:'B · Baik',desc:'Menguasai materi dengan sedikit kesalahan atau keraguan.'},{range:'76–79',grade:'C · Cukup',desc:'Cukup menguasai, masih ada beberapa kesalahan dan perlu sedikit bantuan.'},{range:'70–75',grade:'C- · Kurang',desc:'Belum stabil, sering keliru, dan perlu arahan atau koreksi.'},{range:'0–69',grade:'D · Belum menguasai',desc:'Banyak kesalahan atau masih memerlukan bimbingan intensif.'}].map(x=><div key={x.range} style={{padding:9,border:'1px solid #e3ebe4',borderRadius:8,background:'#fff'}}>
              <div style={{fontSize:14,fontWeight:800,color:'#246b48'}}>{x.range}</div><div style={{fontSize:12,fontWeight:700,marginTop:2}}>{x.grade}</div><div style={{fontSize:11,color:'#607267',lineHeight:1.45,marginTop:4}}>{x.desc}</div>
            </div>)}
          </div>
          <div style={{marginTop:10,fontSize:12,fontWeight:700,color:'#344d3b'}}>Hal yang diperhatikan sesuai materi</div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:6,marginTop:6}}>
            {[['Hafalan Surah Pendek','Kelancaran hafalan, ketepatan ayat dan lafaz, serta bacaan.'],['Doa Harian','Kelancaran hafalan, ketepatan lafaz, dan kemampuan mengingat doa.'],['Tauhid','Ketepatan jawaban atau hafalan serta pemahaman makna.'],['Kisah Islami','Pemahaman isi, ketepatan alur cerita, dan hikmah yang dipahami.'],['Fiqih','Ketepatan bacaan, pemahaman tata cara, dan praktik ibadah.']].map(([name,desc])=><div key={name} style={{padding:'7px 9px',borderRadius:7,background:'#f1f6f2',fontSize:11,lineHeight:1.45}}><b>{name}:</b> {desc}</div>)}
          </div>
        </div>
      </details>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
        <label><span style={labelStyle}>Kelas *</span><MQSelect style={fieldStyle} value={examClassId} onChange={e=>{setExamClassId(e.target.value);setExamLoaded(false);setExamScores({});setExamStatuses({});setExamSubjects([]);}}><option value="">Pilih kelas</option>{classes.map(c=><option key={c.id} value={c.id}>{c.name} · {c.level}</option>)}</MQSelect></label>
        <label><span style={labelStyle}>Periode aktif</span><div style={{...fieldStyle,background:"#f1f6f2",display:"flex",alignItems:"center",minHeight:40,fontWeight:700}}>{activePeriod?.name||"Belum ada periode aktif"}</div></label>
        <label><span style={labelStyle}>Hari ujian *</span><MQSelect style={fieldStyle} value={examDay} onChange={e=>{setExamDay(e.target.value);setExamSubjects(examSubjectPlans[e.target.value]||[]);}}>{[1,2,3].map(d=><option key={d} value={d}>Hari {d}</option>)}</MQSelect></label>
      </div>
      {examClassId&&examPeriodId&&<div style={{marginTop:14,padding:12,background:'#f7f8f6',border:'1px solid #e1e9e2',borderRadius:10}}>
        <b style={{fontSize:13}}>Jadwal ujian semester · diatur admin</b>
        <div style={{fontSize:12,color:'#607267',margin:'4px 0 10px'}}>Admin menetapkan tanggal dan maksimal 2 kelompok materi untuk masing-masing hari. Guru hanya melihat dan menilai sesuai ketetapan ini.</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:8}}>
          {[1,2,3].map(d=><label key={d}><span style={labelStyle}>Tanggal Hari {d}</span><input type="date" style={fieldStyle} value={examDates[String(d)]||''} disabled={isTeacher} onChange={e=>setExamDates(old=>({...old,[String(d)]:e.target.value}))}/></label>)}
        </div>
        {!isTeacher&&<div style={{marginTop:12,padding:10,border:'1px solid #dce8df',borderRadius:9}}><b style={{fontSize:12}}>Terapkan tanggal yang sama ke kelas lain dengan jadwal pembelajaran sama</b><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7,marginTop:8}}>{classes.filter(c=>c.id!==examClassId).map(c=><label key={c.id} style={{display:'flex',gap:7,alignItems:'center',fontSize:12}}><input type="checkbox" checked={examScheduleClassIds.includes(c.id)} onChange={e=>setExamScheduleClassIds(old=>e.target.checked?[...old,c.id]:old.filter(id=>id!==c.id))}/>{c.name}</label>)}</div></div>}
        {!isTeacher&&<button type="button" style={{...softBtn,marginTop:10}} disabled={busy} onClick={saveSemesterExamSchedule}>Simpan jadwal & materi ujian 3 hari</button>}
        {isTeacher&&<div style={{fontSize:12,color:'#64766a',marginTop:8}}>Tanggal ujian ditetapkan oleh admin.</div>}
      </div>}
      {examClassId&&examPeriodId&&<div style={{marginTop:14,padding:12,background:'#f0f6f1',borderRadius:10}}>
        <b style={{fontSize:13}}>Bank Materi ujian · {examLevel||'Pilih jenjang'} · Siklus {examCycle}</b>
        <div style={{fontSize:12,color:'#607267',marginTop:4}}>Materi ditarik dari Bank Materi aktif sesuai jenjang dan siklus periode. Bank Materi boleh dilengkapi bertahap; ujian hanya menampilkan materi yang sudah tersedia.</div>
        {examMissingSubjects.length>0&&<div style={{marginTop:8,padding:9,background:'#fff4e5',borderRadius:8,color:'#805a20',fontSize:12}}><b>Bank Materi belum lengkap:</b> {examMissingSubjects.join(', ')}. Kelompok ini belum bisa dijadwalkan sampai materinya ditambahkan.</div>}
        <b style={{fontSize:13,display:'block',marginTop:12}}>{isTeacher?'Materi ujian yang ditetapkan admin':'Tetapkan materi untuk Hari '+examDay}</b>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:8,marginTop:8}}>
          {examSubjectNames.map(name=>{
            const available=examAvailableSubjects.includes(name);
            const usedOnOtherDay=[1,2,3].some(d=>String(d)!==String(examDay)&&(examSubjectPlans[String(d)]||[]).includes(name));
            const locked=usedOnOtherDay;
            const atLimit=examSubjects.length>=2&&!examSubjects.includes(name);
            const checked=examSubjects.includes(name);
            return <label key={name} title={locked?'Sudah ditetapkan pada hari ujian lain.':atLimit?'Maksimal 2 kelompok materi per hari.':undefined} style={{display:'flex',alignItems:'center',gap:8,fontSize:13,opacity:available&&(!locked||checked)&&(!atLimit||checked)?1:.45}}>
              <input type="checkbox" disabled={isTeacher||!available||locked||atLimit} checked={checked} onChange={e=>setExamSubjects(old=>{const next=e.target.checked?(old.length<2?[...old,name]:old):old.filter(x=>x!==name);setExamSubjectPlans(p=>({...p,[String(examDay)]:next}));return next;})}/>{name}{locked?' · sudah ditetapkan di hari lain':atLimit?' · batas 2 materi':''}
            </label>;
          })}
        </div>
        <div style={{fontSize:12,color:'#6b7b70',marginTop:7}}>{isTeacher?'Guru mengikuti materi yang ditetapkan admin. Pilihan materi tidak dapat diubah.':'Materi hari ini: '+examSubjects.length+'/2 kelompok. Pilih maksimal 2 kelompok, lalu simpan seluruh jadwal 3 hari.'}</div>
      </div>}
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:12}}>
        <button type="button" style={btn} disabled={busy||!examClassId||!activePeriod?.id} onClick={loadSemesterExamRows}>{busy?'Memuat...':'Muat daftar santri & nilai'}</button>
      </div>
      {examLoaded&&<div style={{marginTop:16}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap',alignItems:'center'}}>
          <h4 style={{margin:'4px 0',color:'#246b48'}}>Daftar santri · {examClassStudents.length} santri</h4>
          <span style={{fontSize:12,color:'#718075'}}>Hari {examDay} · {examDayItems.length} materi</span>
        </div>
        {!examClassStudents.length?<p>Belum ada santri pada kelas ini.</p>:!examDayItems.length?<p style={{fontSize:13,color:'#a16a31'}}>Pilih kelompok materi untuk menampilkan cabang materi yang akan dinilai.</p>:<div style={{overflowX:'auto'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:12,minWidth:Math.max(650,260+examDayItems.length*150)}}>
            <thead><tr><th style={{padding:9,textAlign:'left',background:'#eaf2eb',position:'sticky',left:0}}>Nama santri</th>{examDayItems.map(item=><th key={item.id} style={{padding:9,textAlign:'left',background:'#eaf2eb',minWidth:140}}>{item.item_title}<small style={{display:'block',fontWeight:400}}>{item.subject==='Doa & Adab'?'Doa Harian':item.subject}</small></th>)}</tr></thead>
            <tbody>{examClassStudents.map(student=><tr key={student.id}>
              <td style={{padding:9,borderBottom:'1px solid #e5ece6',fontWeight:700,position:'sticky',left:0,background:'#fff',minWidth:150}}>{student.full_name}</td>
              {examDayItems.map(item=>{
                const key=student.id+':'+item.id,status=examStatuses[key]||'pending',isMakeup=!!examMakeups[key];
                return <td key={item.id} style={{padding:7,borderBottom:'1px solid #e5ece6',verticalAlign:'top'}}>
                  <input type="number" min="0" max="100" step="1" placeholder="Nilai" style={{...fieldStyle,minWidth:85,padding:7}} value={examScores[key]??''} onChange={e=>{const value=e.target.value;setExamScores(old=>({...old,[key]:value}));setExamStatuses(old=>({...old,[key]:value===''?'pending':'present'}));}}/><div style={{fontSize:11,color:"#607267",marginTop:4}}>Predikat: <b>{examScores[key]===''||examScores[key]===undefined?'-' : academicGradeFor(examScores[key])}</b></div>
                  <label style={{display:'flex',alignItems:'center',gap:5,fontSize:11,marginTop:5,color:isMakeup?'#9a5b18':'#607267'}}><input type="checkbox" checked={isMakeup} disabled={examScores[key]===''||examScores[key]===undefined} onChange={e=>setExamMakeups(old=>({...old,[key]:e.target.checked}))}/>Ujian susulan</label><input aria-label="Catatan penguji" placeholder="Catatan" style={{...fieldStyle,minWidth:110,padding:6,marginTop:5}} value={examNotes[key]||''} onChange={e=>setExamNotes(old=>({...old,[key]:e.target.value}))}/>
                </td>;
              })}
            </tr>)}</tbody>
          </table>
        </div>}
        <div style={{marginTop:12,padding:10,background:'#fff8e9',borderRadius:9,fontSize:12,color:'#735d32'}}>Jika santri mengerjakan materi pada hari berbeda dari jadwalnya, isi nilainya lalu centang “Ujian susulan”. Sistem tetap mencatat materi pada hari ujian asal dan menyimpan tanggal pelaksanaan sebenarnya. Admin dapat memantau riwayat susulan melalui status penilaian.</div><div style={{marginTop:7,fontSize:12,color:'#607267'}}>Riwayat ujian susulan tersimpan: {(examSavedRows||[]).filter(r=>r.attendance_status==='makeup_completed').length} materi.</div>
        <button type="button" style={{...btn,marginTop:12}} disabled={busy||!examDayItems.length||!examClassStudents.length} onClick={saveSemesterExamDay}>{busy?'Menyimpan...':'Simpan penilaian Hari '+examDay}</button>
      </div>}
    </div>}
    
    {tab==='promotions' && !isTeacher && (()=> {
      const examRows=[
        ...(iqroExams||[]).filter(x=>x.passed).map(exam=>({exam,type:'Iqro’ → Pra Quran',next:'Pra Qur’an'})),
        ...(praQuranExams||[]).filter(x=>x.passed).map(exam=>({exam,type:'Pra Quran → Qiroatul Quran',next:'Qiroatul Qur’an'})),
        ...(qiroatulPraTahfizhExams||[]).filter(x=>x.passed).map(exam=>({exam,type:'Qiroatul Quran → Pra Tahfizh',next:'Pra Tahfizh'}))
      ].map(row=>({...row,student:students.find(s=>s.id===row.exam.student_id)}))
       .filter(row=>row.student&&row.student.active!==false&&row.student.class_id)
       .filter(row=>!students.some(s=>s.id===row.student.id&&String(s.level||classes.find(k=>k.id===s.class_id)?.level||'').toLowerCase().replace(/[^a-z]/g,'')===String(row.next).toLowerCase().replace(/[^a-z]/g,'')))
       .sort((a,b)=>String(b.exam.exam_date).localeCompare(String(a.exam.exam_date)));
      const latest=[];const seen=new Set();for(const row of examRows){if(!seen.has(row.student.id)){seen.add(row.student.id);latest.push(row);}}
      const nextLevel={iqro:['praquran','praalquran'],iqra:['praquran','praalquran'],praquran:['qiroatulquran','qiraatulquran'],praalquran:['qiroatulquran','qiraatulquran'],qiroatulquran:['pratahfizh'],qiraatulquran:['pratahfizh'],pratahfizh:['tahfizh']};
      const rows=latest.filter(row=>{const from=String(row.student.level||classes.find(k=>k.id===row.student.class_id)?.level||'').toLowerCase().replace(/[^a-z]/g,'');const dest=String(row.next).toLowerCase().replace(/[^a-z]/g,'');return (nextLevel[from]||[]).includes(dest);});
      return <div style={panel}>
        <h3 style={{marginTop:0}}>Pengesahan Kenaikan Level Santri</h3>
        <p style={{fontSize:13,color:'#68796d'}}>Daftar ini hanya menampilkan santri aktif dengan hasil ujian LULUS yang tercatat. Admin memilih kelas tujuan dan mengesahkan kenaikan.</p>
        <div style={{display:'grid',gap:10}}>
          {rows.map(row=>{const current=String(row.student.level||classes.find(k=>k.id===row.student.class_id)?.level||'');const options=classes.filter(k=>k.active!==false&&k.gender===row.student.gender&&String(k.level||'').toLowerCase().replace(/[^a-z]/g,'')===String(row.next).toLowerCase().replace(/[^a-z]/g,''));return <div key={row.exam.id} style={{...panel,background:'#fbfdfb',borderColor:'#d8e6dc'}}>
            <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><div><b style={{fontSize:15}}>{row.student.full_name}</b><div style={{fontSize:12,color:'#68796d',marginTop:3}}>No. {row.student.student_number||row.student.student_code||'-'} · {row.type}</div></div><span style={{fontSize:11,fontWeight:800,color:'#176b45',background:'#e7f4ec',padding:'5px 9px',borderRadius:20,alignSelf:'start'}}>LULUS</span></div>
            <div style={{fontSize:12,color:'#52675a',marginTop:8}}>Jenjang sekarang: <b>{current}</b> · Tanggal ujian: <b>{row.exam.exam_date}</b> · Nilai akhir: <b>{row.exam.average_score??'-'}</b></div>
            <label style={{display:'block',marginTop:10}}><span style={labelStyle}>Pilih kelas tujuan · {row.next}</span><MQSelect style={fieldStyle} value={promotionTargets[row.student.id]||''} onChange={e=>setPromotionTargets(old=>({...old,[row.student.id]:e.target.value}))}><option value="">Pilih kelas yang tersedia</option>{options.map(k=><option key={k.id} value={k.id}>{k.name} · {k.level}</option>)}</MQSelect></label>
            {!options.length&&<div style={{fontSize:12,color:'#9a641e',marginTop:7}}>Belum ada kelompok kelas aktif untuk jenjang tujuan dan gender santri ini. Buat kelas tujuan terlebih dahulu.</div>}
            <button type="button" style={{...btn,marginTop:10,width:'100%'}} disabled={busy||!options.length} onClick={()=>approveLevelPromotion(row)}>{busy?'Memproses...':'Sahkan Kenaikan Level'}</button>
          </div>;})}
          {!rows.length&&<div style={{padding:18,textAlign:'center',color:'#718075',background:'#f7faf7',borderRadius:12}}>Belum ada santri yang memenuhi syarat pengesahan. Pastikan hasil ujian sudah tersimpan dengan status LULUS.</div>}
        </div>
      </div>;
    })()}

    {tab==='nominateExam' && isTeacher && <div style={{display:'grid',gap:14}}>
      <div style={panel}>
        <h3 style={{marginTop:0}}>Pengajuan Peserta Ujian Kenaikan Level</h3>
        <p style={{fontSize:13,color:'#718075'}}>Guru hanya dapat mengajukan santri dari kelas yang ditugaskan kepadanya. Hanya santri yang diajukan yang akan muncul pada daftar peserta ujian.</p>
        <form onSubmit={submitLevelExamNominations} style={{display:'grid',gap:12}}>
          <label><span style={labelStyle}>Jenis ujian *</span><MQSelect style={fieldStyle} value={nominationScope} onChange={e=>{setNominationScope(e.target.value);setNominationClassId('');setNominationStudentIds([]);}}>{levelExamOptions.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</MQSelect></label>
          <label><span style={labelStyle}>Kelas yang diampu *</span><MQSelect required style={fieldStyle} value={nominationClassId} onChange={e=>{setNominationClassId(e.target.value);setNominationStudentIds([]);}}><option value="">Pilih kelas</option>{classes.filter(c=>assignments.some(a=>a.class_id===c.id&&a.teacher_user_id===currentUserId)).map(c=><option key={c.id} value={c.id}>{c.name} · {c.level}</option>)}</MQSelect></label>
          <div><span style={labelStyle}>Pilih santri yang diajukan *</span>
            <div style={{border:'1px solid #dce8df',borderRadius:10,padding:10,maxHeight:300,overflowY:'auto'}}>
              {students.filter(st=>st.class_id===nominationClassId&&st.active!==false&&!levelExamNominations.some(n=>n.student_id===st.id&&n.exam_scope===nominationScope&&n.status!=='cancelled')).map(st=><label key={st.id} style={{display:'flex',gap:9,alignItems:'center',padding:'9px 4px',borderBottom:'1px solid #edf2ed',fontSize:14}}><input type="checkbox" checked={nominationStudentIds.includes(st.id)} onChange={e=>setNominationStudentIds(old=>e.target.checked?[...old,st.id]:old.filter(id=>id!==st.id))}/><span>{st.full_name}</span></label>)}
              {!nominationClassId&&<div style={{color:'#718075',fontSize:13,padding:8}}>Pilih kelas terlebih dahulu.</div>}
              {nominationClassId&&!students.some(st=>st.class_id===nominationClassId&&st.active!==false&&!levelExamNominations.some(n=>n.student_id===st.id&&n.exam_scope===nominationScope&&n.status!=='cancelled'))&&<div style={{color:'#718075',fontSize:13,padding:8}}>Semua santri aktif di kelas ini sudah pernah diajukan untuk jenis ujian ini, atau belum ada santri yang dapat diajukan.</div>}
            </div>
            <div style={{fontSize:12,color:'#607267',marginTop:5}}>{nominationStudentIds.length} santri dipilih</div>
          </div>
          <label><span style={labelStyle}>Catatan guru (opsional)</span><textarea rows={2} style={fieldStyle} value={nominationNote} onChange={e=>setNominationNote(e.target.value)} placeholder="Catatan kesiapan santri"/></label>
          <button type="submit" style={btn} disabled={busy||!nominationClassId||!nominationStudentIds.length}>{busy?'Mengirim...':'Ajukan Santri untuk Ujian'}</button>
        </form>
      </div>
    </div>}

    {tab==='iqroExam' && <div style={{display:'grid',gap:14}}>
      {isTeacher && !canExamineSelectedLevel ? <div style={{...panel,textAlign:'center',padding:'26px 18px'}}>
        <div style={{width:54,height:54,borderRadius:18,background:'#fff4e5',color:'#9a641e',display:'flex',alignItems:'center',justifyContent:'center',fontSize:27,fontWeight:800,margin:'0 auto 14px'}}>!</div>
        <h3 style={{margin:'0 0 9px',color:'#28583d'}}>Amanah Penguji Belum Diberikan</h3>
        <p style={{fontSize:14,lineHeight:1.65,color:'#64766a',margin:'0 auto 18px',maxWidth:420}}>Anda belum mendapatkan amanah sebagai penguji untuk level <b>{levelExamSelected.label}</b>. Silakan hubungi Admin Akademik apabila penugasan ini diperlukan.</p>
        <button type="button" style={{...btn,minWidth:150}} onClick={()=>{if(firstAssignedLevelExam)setLevelExamType(firstAssignedLevelExam.value);setIqroExamStudentId('');}}>Kembali</button>
      </div> : <>

      <div style={panel}>
        <h3 style={{marginTop:0}}>Pilih Jenis Ujian Kenaikan Level</h3>
        <p style={{fontSize:13,color:'#718075'}}>Pilih jenjang ujian terlebih dahulu. Daftar santri mengikuti level asal ujian yang dipilih.</p>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:9}}>
          {levelExamOptions.map(option=><button key={option.value} type="button" onClick={()=>{setLevelExamType(option.value);setExamEntryMode('first');setIqroExamStudentId('');setIqroExamScores({fluency:'',accuracy:'',length:'',tajwid:''});setIqroExamNote('');}} style={{...softBtn,textAlign:'left',padding:13,border:levelExamType===option.value?'2px solid #246b48':'1px solid #d5e4d8',background:levelExamType===option.value?'#edf4ee':'#fff'}}>
            <span style={{display:'block',fontWeight:800}}>{option.label}</span>
            <span style={{display:'block',fontSize:11,fontWeight:500,color:'#718075',marginTop:5}}>{levelExamType===option.value?'Jenis ujian dipilih':'Pilih jenis ujian ini'}</span>
          </button>)}
        </div>
        <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:14}}><button type="button" style={{...(examEntryMode==='first'?btn:softBtn),flex:1}} onClick={()=>{setExamEntryMode('first');setIqroExamStudentId('');}}>Ujian Pertama</button><button type="button" style={{...(examEntryMode==='remedial'?btn:softBtn),flex:1}} onClick={()=>{setExamEntryMode('remedial');setIqroExamStudentId('');}}>Daftar Remedial</button></div>
        <div style={{marginTop:12,padding:11,background:'#f0f6f1',borderRadius:10,fontSize:13}}>
          <b>{levelExamEligibleStudents.length} santri diajukan dan tersedia untuk {examEntryMode==='first'?'ujian pertama':'remedial'}</b>
          <div style={{fontSize:12,color:'#607267',marginTop:4}}>Pilihan hanya menampilkan santri yang sudah diajukan guru kelas, berada pada jenjang {levelExamSelected.label.split(' → ')[0]}, dan {examEntryMode==='first'?'belum pernah ujian pada jenjang ini':'memiliki hasil ujian terakhir yang belum lulus'}. Santri dengan hasil lulus tidak dapat dipilih lagi.</div>
          {levelExamType!=='iqro_to_pra_quran'&&<label style={{display:'block',marginTop:10}}><span style={labelStyle}>Pilih santri</span><MQSelect style={fieldStyle} value={iqroExamStudentId} onChange={e=>setIqroExamStudentId(e.target.value)}><option value="">Pilih santri</option>{levelExamEligibleStudents.map(x=><option key={x.id} value={x.id}>{x.full_name} · {classes.find(cl=>cl.id===x.class_id)?.name||x.level||'-'}{examEntryMode==='remedial'?' · Remedial':''}</option>)}</MQSelect></label>}
        </div>
        {levelExamType==='pra_quran_to_qiroatul_quran'&&<div style={panel}>
          <h3 style={{marginTop:0}}>Ujian Pra Quran → Qiroatul Quran</h3>
          <p style={{fontSize:13,color:'#718075'}}>Isi tiga komponen penilaian. Hasil ujian tersimpan terpisah dari ujian Iqro’ dan nilai harian.</p>
          <div style={{padding:12,background:'#f0f6f1',borderRadius:10,fontSize:13,marginBottom:12}}><b>Ketentuan lulus:</b> Kelancaran dan Ketepatan 1/2 Harokat minimal 80, Konsistensi Tajwid & Mad 4/6 Harokat minimal 78, Hamzah Washol & Iltiqoussakinain minimal 70, serta rata-rata akhir minimal 76. Seluruh ketentuan wajib terpenuhi.</div>
          <div style={{padding:12,background:'#f0f6f1',border:'1px solid #dce8df',borderRadius:10,fontSize:12,lineHeight:1.6,marginBottom:12}}>
            <b style={{fontSize:13,color:'#28583d'}}>Pedoman sistem penilaian dan predikat</b>
            <div style={{marginTop:5}}>Guru memberikan nilai <b>0–100 pada setiap komponen</b> sesuai kemampuan santri saat ujian. Nilai akhir dihitung dari jumlah ketiga nilai dibagi 3 (rata-rata sederhana, tanpa bobot).</div>
            <div style={{marginTop:9}}><b>Arti predikat nilai:</b></div>
            <div style={{marginTop:6}}><b>A · 90–100 — Sangat Baik.</b> Bacaan sangat lancar dan stabil, penerapan kaidah sangat tepat, serta mampu membaca dengan mandiri tanpa banyak koreksi.</div>
            <div style={{marginTop:7}}><b>B · 80–89 — Baik.</b> Bacaan lancar dan sebagian besar tepat. Ada sedikit kekeliruan, tetapi tidak berulang dan dapat memperbaiki setelah diingatkan.</div>
            <div style={{marginTop:7}}><b>C · 76–79 — Cukup.</b> Kemampuan dasar sudah terlihat, tetapi kelancaran atau ketepatan belum konsisten dan masih memerlukan arahan penguji.</div>
            <div style={{marginTop:7}}><b>C- · 70–75 — Belum Stabil.</b> Masih terdapat beberapa kesalahan atau keraguan dalam bacaan sehingga membutuhkan bimbingan dan latihan berulang.</div>
            <div style={{marginTop:7}}><b>D · 0–69 — Belum Menguasai.</b> Belum mampu menunjukkan penguasaan yang memadai dan perlu pembelajaran serta penguatan kembali.</div>
            <div style={{marginTop:8,color:'#607267'}}>Predikat setiap komponen mengikuti rentang di atas. Kelulusan tetap mengikuti batas minimum masing-masing komponen dan rata-rata akhir; predikat saja tidak otomatis menentukan kelulusan.</div>
          </div>
          <form onSubmit={savePraQuranLevelExam}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
              <label><span style={labelStyle}>Tanggal ujian *</span><input required type="date" style={fieldStyle} value={iqroExamDate} onChange={e=>setIqroExamDate(e.target.value)}/></label>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:10,marginTop:12}}>
              {praQuranExamComponents.map(c=><label key={c.key} style={{...panel,padding:12}}><span style={labelStyle}>{c.label}</span><input type="number" min="0" max="100" step="1" required style={fieldStyle} value={praQuranExamScores[c.key]} onChange={e=>setPraQuranExamScores(old=>({...old,[c.key]:e.target.value}))}/><div style={{fontSize:12,color:'#718075',marginTop:5}}>Minimal {c.minimum} · Predikat: {praQuranExamScores[c.key]===''?'-':iqroGradeFor(praQuranExamScores[c.key])}</div></label>)}
            </div>
            <label style={{display:'block',marginTop:10}}><span style={labelStyle}>Catatan / rekomendasi pembinaan</span><textarea style={{...fieldStyle,minHeight:75}} value={iqroExamNote} onChange={e=>setIqroExamNote(e.target.value)} placeholder="Catatan penguji"/></label>
            <div style={{marginTop:12,padding:12,background:'#edf4ee',borderRadius:10,fontSize:13}}><b>Rata-rata sementara: </b>{praQuranExamComponents.every(c=>praQuranExamScores[c.key]!=='')?(praQuranExamComponents.reduce((n,c)=>n+Number(praQuranExamScores[c.key]),0)/3).toFixed(2):'Lengkapi seluruh nilai'} · <b>Status: </b>{praQuranExamComponents.every(c=>praQuranExamScores[c.key]!=='')?(praQuranExamComponents.every(c=>Number(praQuranExamScores[c.key])>=c.minimum)&&(praQuranExamComponents.reduce((n,c)=>n+Number(praQuranExamScores[c.key]),0)/3>=76)?'LULUS':'TIDAK LULUS'):'-'}</div>
            <button style={{...btn,marginTop:12}} disabled={busy||!levelExamEligibleStudents.length}>{busy?'Menyimpan...':'Simpan Hasil Ujian'}</button>
          </form>
          <div style={{marginTop:18}}><h4>Riwayat Ujian Pra Quran → Qiroatul Quran</h4>{praQuranExams.length?praQuranExams.map(x=><div key={x.id} style={{padding:'12px 0',borderBottom:'1px solid #e5ece6'}}><div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><div><b>{students.find(s=>s.id===x.student_id)?.full_name||'Santri'}</b><div style={{fontSize:12,color:'#718075'}}>Ujian ke-{x.attempt_number} · {new Date(x.exam_date+'T00:00:00').toLocaleDateString('id-ID')}</div></div><div style={{textAlign:'right'}}><b>{Number(x.average_score||0).toFixed(2)}</b><div style={{fontSize:12,fontWeight:800,color:x.passed?'#247447':'#a4473f'}}>{x.passed?'LULUS':'TIDAK LULUS'}</div></div></div><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:6,marginTop:8,fontSize:12}}>{praQuranExamComponents.map(c=>{const v=x.component_scores?.[c.key]||{};return <div key={c.key} style={{padding:8,background:'#f5f8f5',borderRadius:8}}>{c.label}<br/><b>{v.score??'-'} · minimal {c.minimum}</b></div>;})}</div>{x.teacher_note&&<p style={{fontSize:12,color:'#718075'}}>Catatan: {x.teacher_note}</p>}{x.passed&&<div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}><button type="button" style={btn} onClick={()=>downloadPraQuranToQiroatulCertificate(x)}>Unduh Sertifikat PDF</button><button type="button" style={{...btn,background:'#247447'}} onClick={()=>sharePraQuranToQiroatulCertificate(x)}>Bagikan Sertifikat</button></div>}</div>):<p style={{fontSize:13,color:'#718075'}}>Belum ada hasil ujian tersimpan.</p>}</div>
        </div>}
        {levelExamType==='qiroatul_quran_to_pra_tahfizh'&&<div style={panel}>
          <h3 style={{marginTop:0}}>Ujian Qiroatul Quran → Pra Tahfizh</h3>
          <p style={{fontSize:13,color:'#718075'}}>Isi lima komponen penilaian. Hasil ujian tersimpan terpisah dari ujian kenaikan level lainnya dan nilai harian.</p>
          <div style={{padding:12,background:'#f0f6f1',borderRadius:10,fontSize:13,marginBottom:12}}><b>Ketentuan lulus:</b> Kelancaran dan Ketepatan 1/2 Harokat minimal 82, Konsistensi Tajwid & Mad 4/6 Harokat minimal 82, Makhorijul Huruf minimal 76, Itmamul Harokat minimal 65, Gharib / Malhsusoh Al Kalimah minimal 65, serta rata-rata akhir minimal 76. Seluruh ketentuan wajib terpenuhi.</div>
          <div style={{padding:12,background:'#f0f6f1',border:'1px solid #dce8df',borderRadius:10,fontSize:12,lineHeight:1.6,marginBottom:12}}><b style={{fontSize:13,color:'#28583d'}}>Pedoman sistem penilaian dan predikat</b><div style={{marginTop:5}}>Guru memberikan nilai <b>0–100 pada setiap komponen</b>. Nilai akhir dihitung dari jumlah kelima nilai dibagi 5 (rata-rata sederhana, tanpa bobot).</div><div style={{marginTop:9}}><b>Arti predikat nilai:</b></div>
            <div style={{marginTop:6}}><b>A · 90–100 — Sangat Baik.</b> Penguasaan sangat kuat, bacaan tepat dan stabil, serta mampu menerapkan kaidah secara mandiri.</div>
            <div style={{marginTop:7}}><b>B · 80–89 — Baik.</b> Penguasaan baik dan sebagian besar tepat; hanya terdapat kekeliruan kecil yang dapat diperbaiki dengan sedikit arahan.</div>
            <div style={{marginTop:7}}><b>C · 76–79 — Cukup.</b> Kemampuan dasar telah tercapai, tetapi ketepatan dan kestabilan masih perlu ditingkatkan.</div>
            <div style={{marginTop:7}}><b>C- · 70–75 — Belum Stabil.</b> Penguasaan belum konsisten dan masih memerlukan bimbingan serta latihan berulang.</div>
            <div style={{marginTop:7}}><b>D · 0–69 — Belum Menguasai.</b> Penguasaan belum memadai dan memerlukan pembelajaran serta penguatan kembali.</div>
            <div style={{marginTop:8,color:'#607267'}}>Predikat setiap komponen mengikuti rentang di atas. Kelulusan tetap mengikuti batas minimum masing-masing komponen dan rata-rata akhir; predikat saja tidak otomatis menentukan kelulusan.</div>
          </div>
          <form onSubmit={saveQiroatulPraTahfizhExam}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}><label><span style={labelStyle}>Tanggal ujian *</span><input required type="date" style={fieldStyle} value={iqroExamDate} onChange={e=>setIqroExamDate(e.target.value)}/></label></div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:10,marginTop:12}}>{qiroatulPraTahfizhComponents.map(c=><label key={c.key} style={{...panel,padding:12}}><span style={labelStyle}>{c.label}</span><input type="number" min="0" max="100" step="1" required style={fieldStyle} value={qiroatulPraTahfizhScores[c.key]} onChange={e=>setQiroatulPraTahfizhScores(old=>({...old,[c.key]:e.target.value}))}/><div style={{fontSize:12,color:'#718075',marginTop:5}}>Minimal {c.minimum} · Predikat: {qiroatulPraTahfizhScores[c.key]===''?'-':iqroGradeFor(qiroatulPraTahfizhScores[c.key])}</div></label>)}</div>
            <label style={{display:'block',marginTop:10}}><span style={labelStyle}>Catatan / rekomendasi pembinaan</span><textarea style={{...fieldStyle,minHeight:75}} value={iqroExamNote} onChange={e=>setIqroExamNote(e.target.value)} placeholder="Catatan penguji"/></label>
            <div style={{marginTop:12,padding:12,background:'#edf4ee',borderRadius:10,fontSize:13}}><b>Rata-rata sementara: </b>{qiroatulPraTahfizhComponents.every(c=>qiroatulPraTahfizhScores[c.key]!=='')?(qiroatulPraTahfizhComponents.reduce((n,c)=>n+Number(qiroatulPraTahfizhScores[c.key]),0)/5).toFixed(2):'Lengkapi seluruh nilai'} · <b>Status: </b>{qiroatulPraTahfizhComponents.every(c=>qiroatulPraTahfizhScores[c.key]!=='')?(qiroatulPraTahfizhComponents.every(c=>Number(qiroatulPraTahfizhScores[c.key])>=c.minimum)&&(qiroatulPraTahfizhComponents.reduce((n,c)=>n+Number(qiroatulPraTahfizhScores[c.key]),0)/5>=76)?'LULUS':'TIDAK LULUS'):'-'}</div>
            <button style={{...btn,marginTop:12}} disabled={busy||!levelExamEligibleStudents.length}>{busy?'Menyimpan...':'Simpan Hasil Ujian'}</button>
          </form>
          <div style={{marginTop:18}}><h4>Riwayat Ujian Qiroatul Quran → Pra Tahfizh</h4>{qiroatulPraTahfizhExams.length?qiroatulPraTahfizhExams.map(x=><div key={x.id} style={{padding:'12px 0',borderBottom:'1px solid #e5ece6'}}><div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><div><b>{students.find(st=>st.id===x.student_id)?.full_name||'Santri'}</b><div style={{fontSize:12,color:'#718075'}}>Ujian ke-{x.attempt_number} · {new Date(x.exam_date+'T00:00:00').toLocaleDateString('id-ID')}</div></div><div style={{textAlign:'right'}}><b>{Number(x.average_score||0).toFixed(2)}</b><div style={{fontSize:12,fontWeight:800,color:x.passed?'#247447':'#a4473f'}}>{x.passed?'LULUS':'TIDAK LULUS'}</div></div></div><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:6,marginTop:8,fontSize:12}}>{qiroatulPraTahfizhComponents.map(c=>{const v=x.component_scores?.[c.key]||{};return <div key={c.key} style={{padding:8,background:'#f5f8f5',borderRadius:8}}>{c.label}<br/><b>{v.score??'-'} · minimal {c.minimum}</b></div>;})}</div>{x.teacher_note&&<p style={{fontSize:12,color:'#718075'}}>Catatan: {x.teacher_note}</p>}{x.passed&&<div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}><button type="button" style={btn} onClick={()=>downloadQiroatulPraTahfizhCertificate(x)}>Unduh Sertifikat PDF</button><button type="button" style={{...btn,background:'#247447'}} onClick={()=>shareQiroatulPraTahfizhCertificate(x)}>Bagikan Sertifikat</button></div>}</div>):<p style={{fontSize:13,color:'#718075'}}>Belum ada hasil ujian tersimpan.</p>}</div>
        </div>}
      </div>
      {levelExamType==='iqro_to_pra_quran'&&<div style={panel}>
        <h3 style={{marginTop:0}}>Ujian Iqro’ Jilid 6 → Pra Quran</h3>
        <p style={{fontSize:13,color:'#718075'}}>Ujian ini terpisah dari nilai harian dan tidak masuk ke rapor. Sertifikat PDF hanya tersedia jika santri lulus.</p>
        <div style={{padding:12,background:'#f0f6f1',borderRadius:10,fontSize:13,marginBottom:12}}><b>Ketentuan lulus:</b> rata-rata akhir minimal 76 (predikat C). Nilai setiap komponen tetap dicatat sebagai bahan evaluasi, tanpa batas minimum per komponen. Predikat: A (90–100), B (80–89), C (76–79), C- (70–75), D (di bawah 70).</div>
        <form onSubmit={saveIqroLevelExam}>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10}}>
            <label><span style={labelStyle}>Santri Iqro’ *</span><MQSelect required style={fieldStyle} value={iqroExamStudentId} onChange={e=>setIqroExamStudentId(e.target.value)}><option value="">Pilih santri</option>{levelExamEligibleStudents.map(x=><option key={x.id} value={x.id}>{x.full_name} · {classes.find(c=>c.id===x.class_id)?.name||x.level||'Iqro'}{examEntryMode==='remedial'?' · Remedial':''}</option>)}</MQSelect></label>
            <label><span style={labelStyle}>Tanggal ujian *</span><input required type="date" style={fieldStyle} value={iqroExamDate} onChange={e=>setIqroExamDate(e.target.value)}/></label>
          </div>
          <div style={{marginTop:12,padding:12,background:"#f0f6f1",border:"1px solid #dce8df",borderRadius:10,fontSize:12,lineHeight:1.6}}><b style={{fontSize:13,color:"#28583d"}}>Pedoman pemberian nilai materi</b><div style={{marginTop:5}}>Guru mengisi <b>satu nilai 0–100 untuk setiap materi</b>. Pertimbangkan pemahaman, hafalan/kelancaran, ketepatan, praktik atau penerapan secara keseluruhan. Tidak perlu mengisi aspek-aspek tersebut secara terpisah.</div><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:6,marginTop:9}}><div><b>A · 90–100</b><br/>Sangat menguasai, tepat, lancar, mandiri.</div><div><b>B · 80–89</b><br/>Menguasai dengan baik; kekurangan kecil atau sesekali diingatkan.</div><div><b>C · 76–79</b><br/>Cukup menguasai; masih ada kesalahan dan perlu beberapa arahan.</div><div><b>C- · 70–75</b><br/>Belum stabil; perlu bimbingan dan pengulangan.</div><div><b>D · 0–69</b><br/>Belum menguasai; perlu pembelajaran ulang.</div></div><div style={{marginTop:8,color:"#607267"}}>Contoh: An-Nas = 85 (B), Al-Falaq = 80 (B). Nilai diberikan berdasarkan capaian santri pada materi tersebut, bukan sekadar kehadiran.</div></div><h4 style={{color:'#246b48',marginBottom:8}}>Nilai setiap komponen</h4>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:10}}>
            {iqroExamComponents.map(c=><label key={c.key} style={{...panel,padding:12}}><span style={labelStyle}>{c.label}</span><input type="number" min="0" max="100" step="1" required style={fieldStyle} value={iqroExamScores[c.key]} onChange={e=>setIqroExamScores(old=>({...old,[c.key]:e.target.value}))}/><div style={{fontSize:12,color:'#718075',marginTop:5}}>Predikat: {iqroExamScores[c.key]===''?'-':iqroGradeFor(iqroExamScores[c.key])} · Minimal 76</div></label>)}
          </div>
          <label style={{display:'block',marginTop:10}}><span style={labelStyle}>Catatan / rekomendasi pembinaan</span><textarea style={{...fieldStyle,minHeight:75}} value={iqroExamNote} onChange={e=>setIqroExamNote(e.target.value)} placeholder="Catatan penguji"/></label>
          <div style={{marginTop:12,padding:12,background:'#edf4ee',borderRadius:10,fontSize:13}}><b>Nilai rata-rata sementara: </b>{iqroExamComponents.every(c=>iqroExamScores[c.key]!=='')?(iqroExamComponents.reduce((n,c)=>n+Number(iqroExamScores[c.key]),0)/4).toFixed(2):'Lengkapi seluruh nilai'} · <b>Status: </b>{iqroExamComponents.every(c=>iqroExamScores[c.key]!=='')?((iqroExamComponents.reduce((n,c)=>n+Number(iqroExamScores[c.key]),0)/4>=76)?'LULUS':'TIDAK LULUS'):'-'}</div>
          <button style={{...btn,marginTop:12}} disabled={busy||!iqroExamEligibleStudents.length}>{busy?'Menyimpan...':'Simpan Hasil Ujian'}</button>
        </form>
      </div>}
      {levelExamType==='iqro_to_pra_quran'&&<div style={panel}>
        <h3 style={{marginTop:0}}>Riwayat Ujian Kenaikan Level · Iqro’ → Pra Quran</h3>
        {iqroExams.length?iqroExams.map(x=><div key={x.id} style={{padding:'12px 0',borderBottom:'1px solid #e5ece6'}}>
          <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><div><b>{students.find(s=>s.id===x.student_id)?.full_name||'Santri'}</b><div style={{fontSize:12,color:'#718075'}}>Ujian ke-{x.attempt_number} · {new Date(x.exam_date+'T00:00:00').toLocaleDateString('id-ID')}</div></div><div style={{textAlign:'right'}}><b>{Number(x.average_score||0).toFixed(2)}</b><div style={{fontSize:12,fontWeight:800,color:x.passed?'#247447':'#a4473f'}}>{x.passed?'LULUS':'TIDAK LULUS'}</div></div></div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:6,marginTop:8,fontSize:12}}>{iqroExamComponents.map(c=>{const v=x.component_scores?.[c.key]||{};return <div key={c.key} style={{padding:8,background:'#f5f8f5',borderRadius:8}}>{c.label}<br/><b>{v.score??'-'} · {v.grade||'-'}</b></div>;})}</div>
          {x.teacher_note&&<p style={{fontSize:12,color:'#718075'}}>Catatan: {x.teacher_note}</p>}
          {x.passed&&<div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}><button type="button" style={softBtn} onClick={()=>downloadIqroExamCertificate(x)}>Unduh PDF</button><button type="button" style={softBtn} onClick={()=>shareIqroExamCertificate(x)}>Bagikan PDF / WhatsApp</button></div>}
        </div>):<p style={{fontSize:13,color:'#718075'}}>Belum ada hasil ujian kenaikan yang tersimpan.</p>}
      </div>}
      </>}
    </div>}
    {tab==='evaluations' && <div style={panel}>
      <h3 style={{marginTop:0}}>Rekap evaluasi dan rapor</h3>
      <div style={{padding:13,marginBottom:14,border:'1px solid #dce9df',borderRadius:13,background:'#f6faf6'}}>
        <h4 style={{margin:'0 0 5px',color:'#28583d'}}>Rapor Semester · Semua Jenjang</h4>
        <p style={{fontSize:12,color:'#68796d',margin:'0 0 10px'}}>Pilih santri dari Iqro’, Pra Quran, Qiroatul Quran, Pra Tahfizh, atau Tahfizh. Rapor menampilkan penilaian yang tercatat sesuai jenjang, presensi, dan rincian ujian semester.</p>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:9}}>
          <label><span style={labelStyle}>Santri</span><MQSelect style={fieldStyle} value={iqroReportStudentId} onChange={e=>setIqroReportStudentId(e.target.value)}><option value="">Pilih santri</option>{students.filter(s=>{const lv=String(classes.find(c=>c.id===s.class_id)?.level||s.level||'').toLowerCase().replace(/[^a-z]/g,'');return ['iqro','iqra','praquran','praalquran','qiroatulquran','qiraatulquran','pratahfizh','tahfizh'].some(k=>lv.includes(k));}).sort((a,b)=>String(a.full_name||'').localeCompare(String(b.full_name||''),'id')).map(s=><option key={s.id} value={s.id}>{s.full_name}</option>)}</MQSelect></label>
          <label><span style={labelStyle}>Periode aktif</span><div style={{...fieldStyle,background:"#f1f6f2",display:"flex",alignItems:"center",minHeight:40,fontWeight:700}}>{activePeriod?.name||"Belum ada periode aktif"}</div></label>
          <div style={{gridColumn:'1 / -1',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:8}}>
            <button type="button" style={{...softBtn,width:'100%'}} disabled={!iqroReportStudentId||!activePeriod||busy} onClick={()=>printIqroSemesterReport({student_id:iqroReportStudentId,period_id:activePeriod.id})}>Cetak Rapor</button>
            <button type="button" style={{...btn,width:'100%'}} disabled={!iqroReportStudentId||!activePeriod||busy} onClick={()=>printIqroSemesterReport({student_id:iqroReportStudentId,period_id:activePeriod.id},'download')}>Unduh PDF</button>
            <button type="button" style={{...btn,width:'100%',background:'#18794e'}} disabled={!iqroReportStudentId||!activePeriod||busy} onClick={()=>printIqroSemesterReport({student_id:iqroReportStudentId,period_id:activePeriod.id},'share')}>Bagikan via WhatsApp</button>
          </div>
        </div>
      </div>
      {!evaluations.length && <p style={{color:'#6d7d71'}}>Belum ada evaluasi yang tersimpan.</p>}
      {!iqroReportStudentId && <p style={{color:'#6d7d71'}}>Pilih nama santri terlebih dahulu untuk menampilkan riwayat evaluasi dan rapornya.</p>}
      {iqroReportStudentId && !evaluations.some(x=>x.student_id===iqroReportStudentId&&(!activePeriod||x.period_id===activePeriod.id)) && <p style={{color:'#6d7d71'}}>Belum ada evaluasi untuk santri dan periode yang dipilih.</p>}
      {evaluations.filter(item=>item.student_id===iqroReportStudentId&&(!activePeriod||item.period_id===activePeriod.id)).map(item=><div key={item.id} style={{padding:'13px 0',borderBottom:'1px solid #e6ede7'}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><div><b>{item.academic_students?.full_name || students.find(s=>s.id===item.student_id)?.full_name || 'Santri'}</b><div style={{fontSize:12,color:'#718075'}}>{rubrics.find(r=>r.id===item.rubric_id)?.title || 'Materi'} · {item.academic_periods?.name || periods.find(p=>p.id===item.period_id)?.name || '-'} · {item.assessment_date}</div></div><div style={{display:'flex',gap:6,flexWrap:'wrap'}}><button style={softBtn} onClick={()=>editEvaluation(item)}>Edit</button></div></div>
        <div style={{fontSize:13,marginTop:6}}>Materi: {rubrics.find(r=>r.id===item.rubric_id)?.title || '-'} {(item.iqra_jilid_start||item.iqra_jilid) ? `· Iqra jilid ${item.iqra_jilid_start||item.iqra_jilid} hlm ${item.iqra_page_start} → jilid ${item.iqra_jilid_end||item.iqra_jilid} hlm ${item.iqra_page_end}` : item.memorization_target ? `· ${item.memorization_target}` : ''}</div>
        {rubrics.find(r=>r.id===item.rubric_id)?.title==='Bacaan Iqra' && (()=>{const j=iqraJourney(item);return <div style={{marginTop:9,padding:11,background:'#f0f6f1',borderRadius:10,fontSize:12}}><b>Perkembangan Iqra semester</b><div>Pertemuan perdana: {j.first?`${j.first.assessment_date} · Jilid ${j.first.iqra_jilid||'-'} halaman ${j.first.iqra_page_start||'-'}–${j.first.iqra_page_end||'-'}`:'Belum dicatat'}</div><div>Pertemuan terakhir: {j.last?`${j.last.assessment_date} · Jilid ${j.last.iqra_jilid||'-'} halaman ${j.last.iqra_page_start||'-'}–${j.last.iqra_page_end||'-'}`:'Belum dicatat'}</div><div style={{marginTop:4}}><b>Status: {j.status}</b> · Predikat: {j.grade}</div></div>})()}
        {item.teacher_note&&<div style={{fontSize:12,marginTop:7,color:'#52685a'}}>Catatan pengajar: {item.teacher_note}</div>}
      </div>)}
    </div>}
    {deleteDialog && <div role="presentation" onClick={()=>{if(!busy){setDeleteDialog(null);setDeleteConfirmation('');}}} style={{position:'fixed',inset:0,zIndex:9999,background:'rgba(10,32,23,.62)',display:'flex',alignItems:'center',justifyContent:'center',padding:18}}>
      <div role="dialog" aria-modal="true" aria-labelledby="delete-dialog-title" onClick={e=>e.stopPropagation()} style={{width:'100%',maxWidth:440,background:'#fff',border:'1px solid #dce8df',borderRadius:22,padding:22,boxShadow:'0 22px 70px rgba(0,0,0,.24)',color:'#234b38'}}>
        <div style={{width:46,height:46,borderRadius:15,background:'#fff1ef',color:'#a4473f',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,marginBottom:14}}>!</div>
        <div id="delete-dialog-title" style={{fontSize:21,fontWeight:800,marginBottom:8}}>{deleteDialog.type==='student'?'Hapus data santri?':'Hapus kelompok kelas?'}</div>
        <div style={{fontSize:14,lineHeight:1.65,color:'#596b60',marginBottom:16}}>
          {deleteDialog.type==='student'?<>Data <b style={{color:'#234b38'}}>{deleteDialog.item.full_name}</b> beserta seluruh riwayat akademik, presensi, penilaian, dan histori status/kelas akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.</>:<>Kelas <b style={{color:'#234b38'}}>{deleteDialog.item.name}</b> akan dihapus. {students.filter(x=>x.class_id===deleteDialog.item.id).length} santri yang terhubung akan dilepaskan dari kelas. Jadwal, penugasan, pertemuan, progres materi, dan histori khusus kelas akan dihapus. Riwayat evaluasi santri tetap dipertahankan.</>}
        </div>
        <label style={{display:'block',fontSize:13,fontWeight:700,color:'#365b46',marginBottom:7}}>Ketik nama {deleteDialog.type==='student'?'santri':'kelas'} untuk konfirmasi</label>
        <input autoFocus value={deleteConfirmation} onChange={e=>setDeleteConfirmation(e.target.value)} placeholder={deleteDialog.type==='student'?deleteDialog.item.full_name:deleteDialog.item.name} style={{...fieldStyle,width:'100%',boxSizing:'border-box',borderRadius:12,padding:'13px 14px',fontSize:15,border:'1px solid #cbdccf',background:'#fbfdfb'}}/>
        <div style={{display:'flex',gap:10,marginTop:20}}>
          <button type="button" disabled={busy} onClick={()=>{setDeleteDialog(null);setDeleteConfirmation('');}} style={{...softBtn,flex:1,padding:'12px 10px',borderRadius:12}}>Batal</button>
          <button type="button" disabled={busy||deleteConfirmation.trim().replace(/\s+/g,' ').toLocaleLowerCase('id-ID')!== (deleteDialog.type==='student'?deleteDialog.item.full_name:deleteDialog.item.name).trim().replace(/\s+/g,' ').toLocaleLowerCase('id-ID')} onClick={confirmPermanentDelete} style={{...btn,flex:1,padding:'12px 10px',borderRadius:12,background:'#a4473f',opacity:busy?0.6:1}}>{busy?'Menghapus...':'Hapus permanen'}</button>
        </div>
      </div>
    </div>}
  </section>;
}
