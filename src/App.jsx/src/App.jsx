
import React, { useEffect, useState } from 'react';
import { supabase } from '../../supabase.js/src/supabase.js';
const mqkuLogoData = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCABgAGADASIAAhEBAxEB/8QAGwAAAgMBAQEAAAAAAAAAAAAABAUAAwYCBwH/xAA1EAACAQMDAgQFAwIGAwAAAAABAgMABBEFEiExQRMiUWEGFDJxgUJSkRWCI0Sh0eHwYrHB/8QAGQEBAQEBAQEAAAAAAAAAAAAAAAEEBQID/8QAIxEAAgIBAwQDAQAAAAAAAAAAAAECAxEEEkETIVHhBTGhgf/aAAwDAQACEQMRAD8A9OqVKlASqbi6htwPFcBiCVQcs2Bk4A5PA7ULe3pe2uk05xLc25UOiDcy5POB0JxnA9aR2UV5qV9NPCrph1HzM0WzxAp8rAdQ48wIwAQecdKAZS/EdsLFbuGJ3jE6xvnqAV3bhjOeOcdarttXuZdcFmzQNAzuI3jGd6hAwBOeDzn3B9jRVvoOn277zEXYEkbzwBknGBxxuIHtxXfz+nWSKE8KGHON+FjQfYnAP4zQCkfEFyJL8b4G8AsIE2+aY79i4w3rweM8imNrrccgiW4jKPPO0MQXJL7cgsQQCoyCOa6t77SNSOFNvJy23cFOdpAJ/ll9+RXE+gWu5ZbIm1njJMbKNwU4I+k9vMTgY55oBnBcQ3KF4JUkUMVJU5wQcEferKyLW11pV9HPKCscSCKARMArnJCoWPrksxI7DB450Ol3c1zaK9wiq2cB14WXj6lB5x16+melAG1KlSgJS/VNQS3xbLcRwXEqEpJIAUjPYtz0PIHrg0ezBVLMQABkk9qx1x4up6msTSWU3jODFLC6yNEAScgrhlwvruGf4oAvRbWa/uUvXWO3jiJDfLscSsGJ/ABLZwSDuPvWnriCGOCFIYlCogwoA6Cu6AT65LdSBbWw4lyHZvE2cdNu7BwTnAOD/wDazunXumvqCW9vBNHdKzxTIITI8A4AZ2OcgMMZDY+wzTvXnCXOLi8McDqqmCJR4s3m+lT165zjnpyOtKvkjLbtJLFHiCM+AqSL4yKP0qVCgfSQMZ5J56ggW3RY2Xj3JQr4dwWzyXCSLyT6kLn2xgU60e8mnmnhkDsqlnVnOCMyOAhHsAKQW6TRwSxTTQXKoJvDBQ+Iy7iMkAhSecDbjJI9Ka6Isj6lLM5JypbKqVUljnoenWgHskaSoUkRXU9VYZBrO/EAaG5NzezFbdcGBkzmIgc4GNobrhienAGeukqi9tUvLSS3kJAccEEgg9iCKAF0XU01K03Exi4TiWNH3eGT0BPrimNZTSH1CLVPPEvy8RMBVXWKNOeSFIyxyP47mtXQAOs3EltpsjwFxKSFQpCZec/tHUUp+GE8e6ubtoIoGUBDGi7QGPJOMnGQF9PtT+a4igx4jYJ6ADJNU30ct5pk6WE6xSzIQkuMgZ4zUJuWcZ7i6yvXu7281FpWFhb5hgUHiRh9T+/PlH5q6K+uXiEjlVLnKqB0X/mksly1nZW2lX1uNP8ACAVGLZhmx0w/Y+xx1o03SkhbhGicAcqMgj7f7Vg17u2NVdmZ+vGvULrPEcdvDfoMu5FvLcxyExSDmOZBkoexwev270N8lfzQbnu4HCdVtINkjrnJG52O3v0x7EVAGcFomWUD9h5H461zFctFIHU8jqPX2rm0/I6imSjqFlfvs6aqhZHdW8nM+lPcwldRAit5GJ+XWUhYwec+X62z68A4wOOT4bhLWARQmSQ9TJK2WY+poGW4eWQu55P+lfSpQAzMsQPTd1P460u+R1F8nGhYX76DqrqjuteAyS/uFiMiFWKHLKR1X/iqby9ezvrTUVlY2FziGdSeI2P0P7c+U/ihxcKMrbo0smD5mGAB3OP96DS5a+sbjSrG3F+JQVd87YYfu/c98LXS0Lu2KNvdnM68bNQ+j3jj+J+y3XbWJNbWVrSO4Mqqyo6sw3BgGYqiktgBTye3FaPT5pLiwhlmQpKyDeChXB78HkVXaCSx0yBL2bxpY0VGdVPnPTpV8Fws24BWV1+pWGCK35WT77lnbycTwSNMs0LqrhSvmGQRXdtCIIQm7cckk+pNdTGQQuYQpk2nYG6E9s0k0PUtQvbpnuox8tICsTRRnYCvXknd3I5AHl4phZyFBKW4dzwxXELRTxpJGwwyuMg/is9c/D9xZKW0aRXg6myuGJT+xuqf+q0lCare/wBP02a6CqzIvlDMFGe2Sego0n9llFSWGZaGeOS58ACS1vF/y0/lf+09GH2o9XF1mOUbLkcK2Mbz6H396yerX9/dW6Xd/ItxG7YSNogsTDvs5D8fuH80Z8P65cG9giRPnMkKIp+ZUHcq/wCoD0PNZrNLCaxwZK9K6LFZRLHlcD9nFsfChG+5PBcDO0+i+/vQEs6Jc/LgSXV6f8vB5n/vboo+/NL9e1yf5yeKRflOSDBAcSuP/N/0g+g5oTSb++tbZryxmFvGjYeNYQ0K+m/BLDP7j/NK9LCCxwLNK77HZqJZ8Lg1lt8Pz3gDazIqw9RZW5IT+9urn/StDDDFBEsUMaxxqMKqjAH4ofSr3+oabBdbQpkXJAYMAe+COooutKSX0a4xUVhFc8KzoFYkYIII6giuYLfwmZ2kMjvjLEDtSrU7TU5b55rRFHlVIpFuWQp3JZcFWGT068U7GccnJphZyTYs7uSUkv11gapFb2EypbyeYsYVKxKMZGe5PYcdevFO6pvLcXVrJAZJIt4wHjYqy+4Iqno6inim3iKRXMblH2nO1h2PvWR+IvjCCNpbCxtkupA2xmlXKbh2A/Uc0bFatocRijzLdXZKRQQeREQHJbJzyAxO5ieSBV3w1o2kWtql1ZKZ5Gz/AI8o83vj0/HX1NQGbsfhfVtcuPndZmeFG/cPOR6Beij/ALitrpej2GkxbLKBUJ+pzyzfc0dUqgB1TR7DVovDvYFcj6XHDL9jWJv/AIX1bQ7j53R5nmRe6DzgehXow/7ivRKlAY74b+L4Jnh0+8tltpC2xGiXCE+hH6ea1F9f21givdSFFY4yFJwPU46AZGSeBSn4j0PT72CS4NrKbtF3K1tgSMe3sfzQtmsHxDEPGDi6iXMd3GuNoDcA5J574Yc9wCKgDNK0pYtRe7ivJLi15MRNwz4Y5BBGSDjsevPtT2q7eCK2gSGBFREGAFAAqyqCVKlSgKLuztr1Al1CkqqcgMKWXmmX9zqXjx3aW0cKBLfw1JwCQWJGRzwAOoxninVSgFVrrcV3rJsYE3RCNmE2eGZSAQB3A3dfUGrLfWYJ7prYQXKSL13RcdCR9sgZGaNNvCZ1nMSGVQQH2jcAevNVwWUME9xNFvD3BDSEuTkgYHXpxQAlprdvfJI1nFPLsQuAFxn25PB9jiqdK1xdRvvl/CMO63EyI/1kE4PtjkYIz17YxRNho9pp7BoPEyFKjc5PBOTRVtawWsax28SxoucADpnk0AmtdEuYNce6W4YRK25XZtzurDzRtxyM4IJORjAp5FDHCGESKgZizbRjJPU/eu6lASpUqUB//9k=";

import {
  Wallet, Lock, Mail, LogOut, Building2,
  PlusCircle, ArrowDownCircle, ArrowUpCircle,
  RefreshCw, Receipt, X, Save, LayoutDashboard, ArrowLeftRight, BarChart3, FileText
} from 'lucide-react';

const formatRupiahInput = value => String(value ?? '').replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const rupiahDigits = value => String(value ?? '').replace(/\D/g, '');

const classVisual = (level = '', type = 'regular') => {
 const name = String(level).toLocaleLowerCase('id');
 if (name.includes('tahfizh') || name.includes('tahfiz')) return {icon:'🕌',label:'Tahfizh'};
 if (name.includes('iqro') || name.includes('iqra')) return {icon:'📘',label:'Iqra’'};
 if (name.includes('quran') || name.includes('qur’an') || name.includes('tilawah') || ['tahsini','itqon','tamhidi','tawasuthi','asasi','idadi','takmili'].some(x=>name.includes(x))) return {icon:'📗',label:'Al-Qur’an'};
 if (type === 'semi_private') return {icon:'👥',label:'Semi privat'};
 if (type === 'non_regular') return {icon:'✨',label:'Nonreguler'};
 return {icon:'📚',label:'Kelas'};
};

const formatDateId = value => {
 const p = String(value || '').slice(0,10).split('-');
 const names = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
 return p.length === 3 ? Number(p[2]) + ' ' + (names[Number(p[1])-1] || p[1]) + ' ' + p[0] : (value || '-');
};

const formatPeriodMonth = value => {
 const parts = String(value || '').slice(0,7).split('-');
 const names = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
 return parts[0] && parts[1] ? names[Number(parts[1])-1] + ' ' + parts[0] : (value || '-');
};

const money = value =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function SoftSelect({ value, onChange, placeholder, options = [], groups = [], required = false }) {
  const [open, setOpen] = useState(false);
  const flat = groups.length ? groups.flatMap(g => g.options) : options;
  const selected = flat.find(x => x.value === value);
  return <div className="soft-select">
    <button type="button" className="soft-select-trigger" aria-expanded={open} onClick={() => setOpen(v => !v)}>
      <span className={selected ? '' : 'soft-select-placeholder'}>{selected?.label || placeholder}</span>
      <span className="soft-select-chevron">{open ? '⌃' : '⌄'}</span>
    </button>
    {open && <div className="soft-select-menu">
      {groups.length ? groups.map(group => <div className="soft-select-group" key={group.label}>
        <div className="soft-select-group-label">{group.label}</div>
        {group.options.map(option => <button type="button" key={option.value} className={'soft-select-option' + (option.value === value ? ' selected' : '')} onClick={() => { onChange(option.value); setOpen(false); }}>{option.label}</button>)}
      </div>) : options.map(option => <button type="button" key={option.value} className={'soft-select-option' + (option.value === value ? ' selected' : '')} onClick={() => { onChange(option.value); setOpen(false); }}>{option.label}</button>)}
      {required && !selected && <span className="soft-select-hint">Pilihan wajib diisi</span>}
    </div>}
  </div>;
}

function SoftMonthPicker({ value, onChange }) {
  const [yearText, monthText] = (value || today().slice(0,7)).split('-');
  const monthNames = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const years = Array.from({length:13},(_,i)=>String(new Date().getFullYear()-5+i));
  const change = (month,year) => onChange(year+'-'+month);
  return <div className="soft-month-picker">
    <SoftSelect value={monthText || '01'} onChange={m => change(m,yearText || String(new Date().getFullYear()))} options={monthNames.map((name,i)=>({value:String(i+1).padStart(2,'0'),label:name}))}/>
    <SoftSelect value={yearText || String(new Date().getFullYear())} onChange={y => change(monthText || '01',y)} options={years.map(y=>({value:y,label:y}))}/>
  </div>;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [institutions, setInstitutions] = useState([]);
  const [selected, setSelected] = useState('');
  const [workspaceConfirmed, setWorkspaceConfirmed] = useState(false);
  const [institutionsLoading, setInstitutionsLoading] = useState(false);
  const [showSwitchDialog, setShowSwitchDialog] = useState(false);
  const [switchTarget, setSwitchTarget] = useState('');
  const [switchPhrase, setSwitchPhrase] = useState('');
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [openingBalanceInput, setOpeningBalanceInput] = useState('');
  const [openingBalanceBusy, setOpeningBalanceBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTransactionId, setEditingTransactionId] = useState('');
  const [activePage, setActivePage] = useState('dashboard');
  const [restoredFinanceKey, setRestoredFinanceKey] = useState('');
  const financePageKey = session?.user?.id && selected ? 'mqku-finance-page:' + session.user.id + ':' + selected : '';
  useEffect(() => {
    if (!financePageKey || !workspaceConfirmed) return;
    try {
      const saved = window.localStorage.getItem(financePageKey);
      const allowed = ['dashboard','transactions','analysis','reports','mukafaah'];
      if (saved && allowed.includes(saved)) setActivePage(saved);
    } catch (_) {}
    setRestoredFinanceKey(financePageKey);
  }, [financePageKey, workspaceConfirmed]);
  useEffect(() => {
    if (!financePageKey || restoredFinanceKey !== financePageKey || !workspaceConfirmed) return;
    try { window.localStorage.setItem(financePageKey, activePage); } catch (_) {}
  }, [financePageKey, restoredFinanceKey, workspaceConfirmed, activePage]);

  const [dashboardRange, setDashboardRange] = useState('6');
  const [expenseCompareRange, setExpenseCompareRange] = useState('6');
  const [showOtherExpenseCategories, setShowOtherExpenseCategories] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(today().slice(0, 7));
  const [transactionListMonth, setTransactionListMonth] = useState(today().slice(0, 7));
  const [reportStart, setReportStart] = useState(today().slice(0, 7) + '-01');
  const [reportEnd, setReportEnd] = useState(today());
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryType, setNewCategoryType] = useState('expense');
  const [categoryBusy, setCategoryBusy] = useState(false);
  const [recurringExpenses, setRecurringExpenses] = useState([]);
  const [recurringName, setRecurringName] = useState('');
  const [recurringAmount, setRecurringAmount] = useState('');
  const [recurringCategory, setRecurringCategory] = useState('');
  const [recurringDueDay, setRecurringDueDay] = useState('1');
  const [recurringFrequency, setRecurringFrequency] = useState('monthly');
  const [recurringNote, setRecurringNote] = useState('');
  const [recurringPaymentMethod, setRecurringPaymentMethod] = useState('Tunai');
  const [recurringPaymentPeriod, setRecurringPaymentPeriod] = useState(today().slice(0,7));
  const [editingRecurringId, setEditingRecurringId] = useState('');
  const [recurringBusy, setRecurringBusy] = useState(false);

  const [teachers, setTeachers] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [teacherSessions, setTeacherSessions] = useState([]);
  const [teacherSubstitutions, setTeacherSubstitutions] = useState([]);
  const [subOriginalAssignment, setSubOriginalAssignment] = useState('');
  const [subTeacher, setSubTeacher] = useState('');
  const [subMonth, setSubMonth] = useState(today().slice(0,7));
  const [subCount, setSubCount] = useState('1');
  const [subDates, setSubDates] = useState([today()]);
  const [subReason, setSubReason] = useState('Sakit');
  const [teacherName, setTeacherName] = useState('');
  const [teacherPhone, setTeacherPhone] = useState('');
  const [assignmentTeacher, setAssignmentTeacher] = useState('');
  const [assignmentLevel, setAssignmentLevel] = useState('');
  const [assignmentType, setAssignmentType] = useState('regular');
  const [assignmentDuration, setAssignmentDuration] = useState('60');
  const [assignmentRate, setAssignmentRate] = useState('');
  const [assignmentScheduleType, setAssignmentScheduleType] = useState('');
  const [editingAssignmentId, setEditingAssignmentId] = useState('');
  const [expandedAssignmentTeacher, setExpandedAssignmentTeacher] = useState('');
  const [sessionAssignment, setSessionAssignment] = useState('');
  const [sessionDate, setSessionDate] = useState(today());
  const [sessionDates, setSessionDates] = useState([today()]);
  const [sessionMonth, setSessionMonth] = useState(today().slice(0, 7));
  const [sessionCount, setSessionCount] = useState('1');
  const [mukafaahMonth, setMukafaahMonth] = useState(today().slice(0, 7));
  const [mukafaahBusy, setMukafaahBusy] = useState(false);
  const [teacherPayments, setTeacherPayments] = useState([]);
  const [mukafaahPaymentMethod, setMukafaahPaymentMethod] = useState('Tunai');

  const [salesCategoryGroup, setSalesCategoryGroup] = useState('');

  const [form, setForm] = useState({
    transaction_date: today(),
    transaction_type: 'income',
    category_id: '',
    amount: '',
    payment_method: 'Tunai',
    source_or_recipient: '',
    note: ''
  });

  const institution = institutions.find(x => x.id === selected);
  const isAlHaqq = institution?.code === 'L002';
  const mqLevels = ['Iqro', 'Pra Quran', 'Qiroatul Quran', 'Pra Tahfizh', 'Tahfizh'];
  const haqLevels = ['Asasi 1', 'Asasi 2', 'Tilawah Asasi', 'Tamhidi', 'Tawasuthi', 'Tilawah Tawasuthi', 'Idadi', 'Takmili', 'Tahsini', 'Itqon'];
  const levelOptions = isAlHaqq ? haqLevels : mqLevels;
  const activeAssignments = assignments.filter(x => x.active);
  const monthSessionCounts = teacherSessions.filter(x => x.status === 'completed' && (x.session_date || '').slice(0, 7) === mukafaahMonth).reduce((acc, x) => {
    acc[x.assignment_id] = (acc[x.assignment_id] || 0) + 1;
    return acc;
  }, {});
  const teacherMukafaah = teachers.map(t => {
    // Keep current-month earned mukafaah visible even if the teacher or assignment is now inactive.
    const own = assignments.filter(a => a.teacher_id === t.id && (a.active || (monthSessionCounts[a.id] || 0) > 0));
    const details = own.map(a => ({ assignment: a, count: monthSessionCounts[a.id] || 0, subtotal: (monthSessionCounts[a.id] || 0) * Number(a.rate_amount || 0) }));
    return { ...t, details, total: details.reduce((sum, d) => sum + d.subtotal, 0), sessions: details.reduce((sum, d) => sum + d.count, 0) };
  });

  const availableCategories = categories.filter(
    x => x.transaction_type === form.transaction_type
  );
  const isAlHaqqSalesForm = form.transaction_type === 'income' && isAlHaqq;
  const ordinaryIncomeCategories = availableCategories.filter(x => !x.name.startsWith('Modul - ') && !x.name.startsWith('Mushaf - '));
  const salesDetailCategories = salesCategoryGroup === 'module'
    ? availableCategories.filter(x => x.name.startsWith('Modul - '))
    : salesCategoryGroup === 'mushaf'
      ? availableCategories.filter(x => x.name.startsWith('Mushaf - '))
      : [];
  const salesGroupOptions = [
    ...ordinaryIncomeCategories.map(x => ({value:x.id,label:x.name})),
    {value:'sales-group:module',label:'Penjualan Modul'},
    {value:'sales-group:mushaf',label:'Penjualan Mushaf'}
  ];

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setError(error.message);
      setSession(data?.session || null);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        if (!session) { setEmail(''); setPassword(''); }
      }
    );

    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) loadInstitutions();
    else {
      setInstitutions([]);
      setSelected('');
      setWorkspaceConfirmed(false);
      setShowSwitchDialog(false);
      try { window.sessionStorage.removeItem('finance_active_institution'); } catch (_) {}
      setCategories([]); setTransactions([]); setRecurringExpenses([]);
      setTeachers([]); setAssignments([]); setTeacherSessions([]); setTeacherPayments([]);
    }
  }, [session]);

  useEffect(() => {
    if (selected && workspaceConfirmed) { loadData(); loadMukafaah(); }
    else {
      setCategories([]); setTransactions([]); setRecurringExpenses([]);
      setTeachers([]); setAssignments([]); setTeacherSessions([]); setTeacherPayments([]);
    }
  }, [selected]);

  useEffect(() => {
    if (institution) setOpeningBalanceInput(String(institution.opening_balance || 0));
  }, [selected, institutions]);

  async function loadInstitutions() {
    setError('');
    setInstitutionsLoading(true);

    const { data, error } = await supabase
      .from('finance_institutions')
      .select('id, code, name, opening_balance')
      .eq('active', true)
      .order('code');

    if (error) {
      setError('Gagal memuat lembaga: ' + error.message);
      setInstitutionsLoading(false);
      return;
    }

    const rows = data || [];
    setInstitutions(rows);
    let savedId = '';
    try { savedId = window.sessionStorage.getItem('finance_active_institution') || ''; } catch (_) {}
    if (savedId && rows.some(x => x.id === savedId)) {
      setSelected(savedId);
      setWorkspaceConfirmed(true);
    } else {
      setSelected('');
      setWorkspaceConfirmed(false);
      try { window.sessionStorage.removeItem('finance_active_institution'); } catch (_) {}
    }
    setInstitutionsLoading(false);
  }

  function chooseWorkspace(id) {
    if (!id || !institutions.some(x => x.id === id)) return;
    setError(''); setSuccess('');
    setCategories([]); setTransactions([]); setRecurringExpenses([]);
    setTeachers([]); setAssignments([]); setTeacherSessions([]); setTeacherPayments([]);
    setActivePage('dashboard');
    setSelected(id);
    setWorkspaceConfirmed(true);
    try { window.sessionStorage.setItem('finance_active_institution', id); } catch (_) {}
  }

  function openWorkspaceSwitch() {
    setSwitchTarget('');
    setSwitchPhrase('');
    setShowSwitchDialog(true);
  }

  function confirmWorkspaceSwitch() {
    if (!switchTarget || switchTarget === selected || switchPhrase.trim().toUpperCase() !== 'PINDAH') return;
    chooseWorkspace(switchTarget);
    setShowSwitchDialog(false);
    setSwitchTarget('');
    setSwitchPhrase('');
  }

  async function refreshAll() {
    if (!selected || refreshing) return;
    setRefreshing(true);
    setError('');
    setSuccess('');
    await Promise.all([loadData(), loadMukafaah()]);
    setRefreshing(false);
    setSuccess('Data lembaga berhasil dimuat ulang.');
  }

  async function saveOpeningBalance(e) {
    e.preventDefault();
    if (!institution) return;
    const amount = Number(openingBalanceInput);
    if (!Number.isFinite(amount) || amount < 0) {
      setError('Saldo awal harus berupa angka nol atau lebih.');
      return;
    }
    setOpeningBalanceBusy(true);
    setError(''); setSuccess('');
    const { error } = await supabase.from('finance_institutions')
      .update({ opening_balance: amount })
      .eq('id', selected);
    if (error) {
      setError('Gagal menyimpan saldo awal: ' + error.message);
    } else {
      setInstitutions(old => old.map(x => x.id === selected ? {...x, opening_balance: amount} : x));
      setOpeningBalanceInput(String(amount));
      setSuccess('Saldo awal ' + money(amount) + ' berhasil disimpan untuk lembaga ini.');
    }
    setOpeningBalanceBusy(false);
  }

  async function loadData() {
    setError('');

    const categoriesPromise = supabase
      .from('finance_categories')
      .select('id, name, transaction_type, is_recurring')
      .eq('institution_id', selected)
      .eq('active', true)
      .order('name');

    async function fetchAllTransactions() {
      const pageSize = 1000;
      let from = 0;
      const allRows = [];

      while (true) {
        const { data, error } = await supabase
          .from('finance_transactions')
          .select('*')
          .eq('institution_id', selected)
          .order('transaction_date', { ascending: false })
          .order('created_at', { ascending: false })
          .range(from, from + pageSize - 1);

        if (error) return { data: null, error };
        const rows = data || [];
        allRows.push(...rows);
        if (rows.length < pageSize) break;
        from += pageSize;
      }
      return { data: allRows, error: null };
    }

    const [cat, trx] = await Promise.all([categoriesPromise, fetchAllTransactions()]);
    if (cat.error) setError('Kategori: ' + cat.error.message);
    else {
      let loadedCategories = cat.data || [];
      const alHaqqSalesCategories = isAlHaqq ? [
        ...['Asasi 1','Asasi 2','Tilawah Asasi','Tamhidi','Tawasuthi','Idadi','Makhroj','Tahsini','Buku Prestasi'].map(name => ({name:'Modul - ' + name, transaction_type:'income'})),
        ...['A5 Non Terjemah','A4 Non Terjemah','A5 Ash Shahib','A4 Ash Shahib'].map(name => ({name:'Mushaf - ' + name, transaction_type:'income'}))
      ] : [];
      const defaultCategories = [
        ...['SPP','Pendaftaran','Penjualan Buku','Donasi/ Infaq','Pemasukan Lainnya'].map(name => ({name, transaction_type:'income'})),
        ...alHaqqSalesCategories,
        ...['Mukafaah Guru','Mukafaah Pengurus','Listrik','Air','Internet','Operasional','Transportasi','Perlengkapan','Pengeluaran Lainnya','Iuran Sampah','Keamanan','Iuran Taman'].map(name => ({name, transaction_type:'expense'}))
      ];
      const missingDefaults = defaultCategories.filter(item => !loadedCategories.some(x =>
        x.transaction_type === item.transaction_type && x.name.trim().toLocaleLowerCase('id') === item.name.toLocaleLowerCase('id')
      ));
      if (missingDefaults.length) {
        const { error: seedError } = await supabase.from('finance_categories').insert(missingDefaults.map(item => ({
          institution_id: selected, name: item.name, transaction_type: item.transaction_type, is_recurring: false, active: true
        })));
        if (!seedError) {
          const refreshed = await supabase.from('finance_categories').select('id, name, transaction_type, is_recurring').eq('institution_id', selected).eq('active', true).order('name');
          if (!refreshed.error) loadedCategories = refreshed.data || loadedCategories;
        } else setError('Kategori transaksi: ' + seedError.message);
      }
      setCategories(loadedCategories);
    }
    if (trx.error) setError('Transaksi: ' + trx.error.message);
    else setTransactions(trx.data || []);
  }


  async function loadRecurringExpenses() {
    if (!selected) return;
    const { data, error } = await supabase.from('finance_recurring_expenses')
      .select('*').eq('institution_id', selected).order('name');
    if (error) setError('Pengeluaran rutin: ' + error.message);
    else setRecurringExpenses(data || []);
  }

  async function saveRecurringExpense(e) {
    e.preventDefault();
    const amount = Number(recurringAmount);
    if (!recurringName.trim() || !Number.isFinite(amount) || amount <= 0 || !recurringCategory) {
      setError('Lengkapi nama, kategori, dan nominal pengeluaran rutin.');
      return;
    }
    setRecurringBusy(true); setError(''); setSuccess('');
    const payload = {
      institution_id: selected, name: recurringName.trim(), category_id: recurringCategory,
      expected_amount: amount, due_day: Number(recurringDueDay) || null,
      frequency: recurringFrequency, active: true, note: recurringNote.trim() || null
    };
    const result = editingRecurringId
      ? await supabase.from('finance_recurring_expenses').update(payload).eq('id', editingRecurringId).eq('institution_id', selected)
      : await supabase.from('finance_recurring_expenses').insert(payload);
    const error = result.error;
    if (error) setError('Gagal menyimpan pengeluaran rutin: ' + error.message);
    else {
      setRecurringName(''); setRecurringAmount(''); setRecurringCategory('');
      setRecurringDueDay('1'); setRecurringFrequency('monthly'); setRecurringNote(''); setEditingRecurringId('');
      setSuccess(editingRecurringId ? 'Pengeluaran rutin berhasil diperbarui.' : 'Pengeluaran rutin berhasil ditambahkan.');
      await loadRecurringExpenses();
    }
    setRecurringBusy(false);
  }

  function startEditRecurring(item) {
    setEditingRecurringId(item.id); setRecurringName(item.name);
    setRecurringAmount(String(item.expected_amount)); setRecurringCategory(item.category_id || '');
    setRecurringDueDay(String(item.due_day || 1)); setRecurringFrequency(item.frequency || 'monthly');
    setRecurringNote(item.note || '');
    document.querySelector('.recurring-panel')?.scrollIntoView({behavior:'smooth'});
  }

  async function deleteRecurringExpense(item) {
    if (!window.confirm('Hapus pengeluaran rutin ' + item.name + '? Riwayat transaksi yang sudah tercatat tidak akan dihapus.')) return;
    setRecurringBusy(true); setError(''); setSuccess('');
    const { error } = await supabase.from('finance_recurring_expenses').delete().eq('id',item.id).eq('institution_id',selected);
    if (error) setError('Gagal menghapus pengeluaran rutin: ' + error.message);
    else { setSuccess('Pengeluaran rutin dihapus. Riwayat transaksi tetap tersimpan.'); await loadRecurringExpenses(); }
    setRecurringBusy(false);
  }

  async function toggleRecurringExpense(item) {
    setRecurringBusy(true); setError(''); setSuccess('');
    const { error } = await supabase.from('finance_recurring_expenses')
      .update({active: !item.active}).eq('id', item.id).eq('institution_id', selected);
    if (error) setError('Gagal mengubah status: ' + error.message);
    else { setSuccess(item.active ? 'Pengeluaran rutin dinonaktifkan.' : 'Pengeluaran rutin diaktifkan.'); await loadRecurringExpenses(); }
    setRecurringBusy(false);
  }

  async function recordRecurringPayment(item) {
    const period = recurringPaymentPeriod || today().slice(0,7);
    const periodKey = item.frequency === 'yearly' ? period.slice(0,4) : period;
    const already = transactions.some(t => {
      if (t.recurring_expense_id !== item.id) return false;
      const note = t.note || '';
      if (note.includes('Periode:')) {
        const saved = note.split('Periode:')[1].trim().slice(0,7);
        return item.frequency === 'yearly' ? saved.slice(0,4) === periodKey : saved === periodKey;
      }
      const date = t.transaction_date || '';
      return item.frequency === 'yearly' ? date.slice(0,4) === periodKey : date.slice(0,7) === periodKey;
    });
    if (already) { setError('Pembayaran rutin ini sudah tercatat untuk periode ' + periodKey + '.'); return; }
    if (!window.confirm('Catat pembayaran ' + item.name + ' sebesar ' + money(item.expected_amount) + ' untuk periode ' + periodKey + '? Tanggal transaksi tetap hari ini.')) return;
    setRecurringBusy(true); setError(''); setSuccess('');
    const category = categories.find(x => x.id === item.category_id);
    if (!category) { setError('Kategori pengeluaran rutin tidak aktif atau tidak ditemukan.'); setRecurringBusy(false); return; }
    const { error } = await supabase.from('finance_transactions').insert({
      institution_id: selected, transaction_date: today(), transaction_type: 'expense',
      category_id: category.id, category_name: category.name, amount: Number(item.expected_amount),
      payment_method: recurringPaymentMethod, source_or_recipient: item.name,
      note: 'Pembayaran pengeluaran rutin · Periode: ' + periodKey + (item.note ? ' · ' + item.note : ''),
      recurring_expense_id: item.id, created_by: session.user.id
    });
    if (error) setError('Gagal mencatat pembayaran: ' + error.message);
    else { setSuccess('Pembayaran ' + item.name + ' untuk periode ' + periodKey + ' berhasil dicatat.'); await Promise.all([loadData(),loadRecurringExpenses()]); }
    setRecurringBusy(false);
  }

  function recurringPaidThisMonth(item) {
    const period = recurringPaymentPeriod || today().slice(0,7);
    const periodKey = item.frequency === 'yearly' ? period.slice(0,4) : period;
    return transactions.some(t => {
      if (t.recurring_expense_id !== item.id) return false;
      const note = t.note || '';
      if (note.includes('Periode:')) {
        const saved = note.split('Periode:')[1].trim().slice(0,7);
        return item.frequency === 'yearly' ? saved.slice(0,4) === periodKey : saved === periodKey;
      }
      const date = t.transaction_date || '';
      return item.frequency === 'yearly' ? date.slice(0,4) === periodKey : date.slice(0,7) === periodKey;
    });
  }

  async function loadMukafaah() {
    if (!selected) return;
    const [t, a, ss, subs] = await Promise.all([
      supabase.from('finance_teachers').select('*').eq('institution_id', selected).order('name'),
      supabase.from('finance_teacher_assignments').select('*').eq('institution_id', selected).order('created_at'),
      supabase.from('finance_teacher_sessions').select('*').eq('institution_id', selected).order('session_date', { ascending: false }),
      supabase.from('finance_teacher_substitutions').select('*').eq('institution_id', selected).order('created_at', { ascending: false })
    ]);
    const err = t.error || a.error || ss.error || subs.error;
    if (err) { setError('Data mukafaah: ' + err.message); return; }
    setTeachers(t.data || []);
    setAssignments(a.data || []);
    setTeacherSessions(ss.data || []);
    setTeacherSubstitutions(subs.data || []);
    const p = await supabase.from('finance_teacher_payments').select('*').eq('institution_id', selected).order('period_month', { ascending: false });
    if (p.error) { setError('Riwayat pembayaran: ' + p.error.message); return; }
    setTeacherPayments(p.data || []);
  }

  async function saveTeacher(e) {
    e.preventDefault();
    if (!teacherName.trim()) return;
    setMukafaahBusy(true); setError(''); setSuccess('');
    const { error } = await supabase.from('finance_teachers').insert({
      institution_id: selected, name: teacherName.trim(),
      phone: teacherPhone.trim() || null, active: true
    });
    if (error) setError('Gagal menyimpan guru: ' + error.message);
    else { setTeacherName(''); setTeacherPhone(''); setSuccess('Data guru berhasil ditambahkan.'); await loadMukafaah(); }
    setMukafaahBusy(false);
  }

  async function editTeacherName(teacher) {
    const name = window.prompt('Perbaiki nama guru:', teacher.name);
    if (name === null || !name.trim() || name.trim() === teacher.name) return;
    setMukafaahBusy(true); setError(''); setSuccess('');
    const { error } = await supabase.from('finance_teachers').update({ name: name.trim() }).eq('id', teacher.id).eq('institution_id', selected);
    if (error) setError('Gagal mengubah nama guru: ' + error.message);
    else { setSuccess('Nama guru berhasil diperbarui.'); await loadMukafaah(); }
    setMukafaahBusy(false);
  }

  async function editTeacherPhone(teacher) {
    const phone = window.prompt('Nomor WhatsApp guru (gunakan 08...):', teacher.phone || '');
    if (phone === null) return;
    const { error } = await supabase.from('finance_teachers').update({ phone: phone.trim() || null }).eq('id', teacher.id).eq('institution_id', selected);
    if (error) setError('Gagal menyimpan nomor WhatsApp: ' + error.message);
    else { setSuccess('Nomor WhatsApp guru berhasil diperbarui.'); await loadMukafaah(); }
  }

  async function setTeacherStatus(teacher, active) {
    const note = window.prompt(active ? 'Keterangan guru (opsional, kosongkan untuk menghapus status cuti):' : 'Keterangan nonaktif, misalnya Cuti atau Off:', active ? '' : 'Cuti');
    if (note === null) return;
    setMukafaahBusy(true); setError(''); setSuccess('');
    const { error } = await supabase.from('finance_teachers').update({ active, note: note.trim() || null }).eq('id', teacher.id).eq('institution_id', selected);
    if (error) setError('Gagal memperbarui status guru: ' + error.message);
    else { setSuccess(active ? 'Guru diaktifkan kembali.' : 'Guru ditandai nonaktif. Riwayat tetap tersimpan.'); await loadMukafaah(); }
    setMukafaahBusy(false);
  }

  function suggestedMukafaahRate(level, type, duration) {
    if (type !== 'regular') return '';
    const minutes = Number(duration);
    if (isAlHaqq) return ({30:25000,60:50000,90:75000,120:100000})[minutes] || '';
    if (level === 'Tahfizh') return minutes === 90 ? 70000 : minutes === 120 ? 93000 : '';
    if (['Iqro','Pra Quran','Qiroatul Quran','Pra Tahfizh'].includes(level)) {
      if (minutes === 90) return 50000;
      if (minutes === 120) return 67000;
      return minutes === 60 ? 50000 : '';
    }
    return '';
  }

  function updateAssignmentRate(level, type, duration) {
    setAssignmentRate(String(suggestedMukafaahRate(level, type, duration) || ''));
  }

  function startEditAssignment(assignment) {
    const hasHistory = teacherSessions.some(x => x.assignment_id === assignment.id);
    if (hasHistory) {
      setError('Penugasan ini sudah memiliki riwayat pertemuan. Agar rekap lama tidak berubah, nonaktifkan penugasan lama lalu buat penugasan baru dengan level terbaru.');
      return;
    }
    setEditingAssignmentId(assignment.id);
    setAssignmentTeacher(assignment.teacher_id);
    setAssignmentType(assignment.class_type);
    setAssignmentLevel(assignment.class_level);
    setAssignmentDuration(String(assignment.duration_minutes || 60));
    setAssignmentRate(String(assignment.rate_amount));
    setAssignmentScheduleType(assignment.schedule_type || '');
    document.querySelectorAll('.category-form')[1]?.scrollIntoView({behavior:'smooth'});
  }

  async function saveAssignmentSchedule(assignment, scheduleType) {
    setMukafaahBusy(true); setError(''); setSuccess('');
    const {error} = await supabase.from('finance_teacher_assignments')
      .update({schedule_type:scheduleType || null})
      .eq('id',assignment.id).eq('institution_id',selected);
    if (error) setError('Gagal memperbarui waktu kelas: '+error.message);
    else { setSuccess('Waktu kelas '+assignment.class_level+' berhasil diperbarui.'); await loadMukafaah(); }
    setMukafaahBusy(false);
  }

  async function removeAssignment(assignment) {
    if (!window.confirm('Hapus/nonaktifkan penugasan ' + assignment.class_level + '?')) return;
    setMukafaahBusy(true); setError(''); setSuccess('');
    const hasHistory = teacherSessions.some(x => x.assignment_id === assignment.id);
    const result = hasHistory
      ? await supabase.from('finance_teacher_assignments').update({active:false}).eq('id',assignment.id).eq('institution_id',selected)
      : await supabase.from('finance_teacher_assignments').delete().eq('id',assignment.id).eq('institution_id',selected);
    if (result.error) setError('Gagal menghapus penugasan: ' + result.error.message);
    else { setSuccess(hasHistory ? 'Penugasan dinonaktifkan agar riwayat lama tetap aman.' : 'Penugasan berhasil dihapus.'); await loadMukafaah(); }
    setMukafaahBusy(false);
  }

  async function saveAssignment(e) {
    e.preventDefault();
    const rate = Number(assignmentRate);
    if (!assignmentTeacher || !assignmentLevel || !rate || rate <= 0 || (!isAlHaqq && !assignmentScheduleType)) {
      setError(isAlHaqq ? 'Lengkapi guru, level kelas, dan nominal mukafaah.' : 'Lengkapi guru, level kelas, waktu Weekday/Weekend, dan nominal mukafaah.'); return;
    }
    if (assignmentType !== 'regular' && (rate < 50000 || rate > 150000)) {
      setError('Tarif nonreguler/semi privat harus Rp50.000–Rp150.000 per pertemuan.'); return;
    }
    setMukafaahBusy(true); setError(''); setSuccess('');
    const duration = Number(assignmentDuration);
    const payload = {
      institution_id: selected, teacher_id: assignmentTeacher,
      class_level: assignmentLevel, class_type: assignmentType,
      duration_minutes: duration, rate_amount: rate, active: true,
      schedule_type: isAlHaqq ? null : (assignmentScheduleType || null)
    };
    const result = editingAssignmentId
      ? await supabase.from('finance_teacher_assignments').update(payload).eq('id',editingAssignmentId).eq('institution_id',selected)
      : await supabase.from('finance_teacher_assignments').insert(payload);
    if (result.error) setError('Gagal menyimpan penugasan: ' + result.error.message);
    else { setAssignmentRate(''); setEditingAssignmentId(''); setSuccess(editingAssignmentId ? 'Penugasan berhasil diperbarui.' : 'Penugasan kelas berhasil ditambahkan.'); await loadMukafaah(); }
    setMukafaahBusy(false);
  }

  async function saveTeacherSession(e) {
    e.preventDefault();
    if (!sessionAssignment) { setError('Pilih penugasan guru terlebih dahulu.'); return; }
    setMukafaahBusy(true); setError(''); setSuccess('');
    if (!isAlHaqq) {
      const count = Number(sessionCount);
      if (!sessionMonth || !Number.isInteger(count) || count < 1 || count > 100) {
        setError('Masukkan bulan dan jumlah pertemuan antara 1 sampai 100.');
        setMukafaahBusy(false); return;
      }
      const start = sessionMonth + '-01';
      const [year, month] = sessionMonth.split('-').map(Number);
      const end = new Date(year, month, 0).toISOString().slice(0, 10);
      const { error: deleteError } = await supabase.from('finance_teacher_sessions')
        .delete().eq('institution_id', selected).eq('assignment_id', sessionAssignment)
        .gte('session_date', start).lte('session_date', end);
      if (deleteError) { setError('Gagal memperbarui rekap bulan: ' + deleteError.message); setMukafaahBusy(false); return; }
      const rows = Array.from({ length: count }, () => ({ institution_id: selected, assignment_id: sessionAssignment, session_date: start, status: 'completed' }));
      const { error } = await supabase.from('finance_teacher_sessions').insert(rows);
      if (error) setError('Gagal menyimpan jumlah pertemuan: ' + error.message);
      else { setSuccess(count + ' pertemuan untuk ' + sessionMonth + ' berhasil dicatat.'); await loadMukafaah(); }
    } else {
      const dates = [...new Set(sessionDates.filter(Boolean))].sort();
      if (!dates.length) { setError('Masukkan minimal satu tanggal pertemuan.'); setMukafaahBusy(false); return; }
      const rows = dates.map(date => ({ institution_id: selected, assignment_id: sessionAssignment, session_date: date, status: 'completed' }));
      const { error } = await supabase.from('finance_teacher_sessions').insert(rows);
      if (error) setError('Gagal mencatat tanggal pertemuan: ' + error.message);
      else { setSuccess(dates.length + ' tanggal pertemuan berhasil dicatat.'); setSessionDates([today()]); await loadMukafaah(); }
    }
    setMukafaahBusy(false);
  }

  async function saveTeacherSubstitution(e) {
    e.preventDefault();
    const original = assignments.find(a => a.id === subOriginalAssignment);
    const substitute = teachers.find(t => t.id === subTeacher && t.active);
    if (!original || !substitute) { setError('Pilih kelas asal dan guru pengganti yang aktif.'); return; }
    if (original.teacher_id === substitute.id) { setError('Guru pengganti harus berbeda dari guru utama.'); return; }
    if (!subReason.trim()) { setError('Masukkan alasan pergantian.'); return; }
    setMukafaahBusy(true); setError(''); setSuccess('');
    const period = (isAlHaqq ? (subDates.filter(Boolean).sort()[0] || today()).slice(0,7) : subMonth);
    const start = period + '-01';
    const [yy, mm] = period.split('-').map(Number);
    const end = new Date(yy, mm, 0).toISOString().slice(0,10);
    let sessions = [];
    const query = supabase.from('finance_teacher_sessions').select('*').eq('institution_id',selected).eq('assignment_id',original.id).eq('status','completed').gte('session_date',start).lte('session_date',end).order('session_date');
    const found = await query;
    if (found.error) { setError('Gagal memeriksa pertemuan: '+found.error.message); setMukafaahBusy(false); return; }
    if (isAlHaqq) {
      const dates = [...new Set(subDates.filter(Boolean))].sort();
      if (!dates.length) { setError('Pilih minimal satu tanggal pengganti.'); setMukafaahBusy(false); return; }
      for (const date of dates) {
        const row = (found.data || []).find(x => x.session_date === date && !sessions.some(y => y.id === x.id));
        if (!row) { setError('Tidak ditemukan pertemuan guru utama pada tanggal '+date+'. Catat dahulu pertemuan regulernya, lalu alihkan.'); setMukafaahBusy(false); return; }
        sessions.push(row);
      }
    } else {
      const count = Number(subCount);
      if (!Number.isInteger(count) || count < 1 || count > 100) { setError('Jumlah pertemuan harus antara 1 sampai 100.'); setMukafaahBusy(false); return; }
      sessions = (found.data || []).slice(0,count);
      if (sessions.length !== count) { setError('Pertemuan tercatat untuk kelas ini pada '+period+' hanya '+sessions.length+'. Jumlah pengalihan tidak boleh melebihi pertemuan yang tercatat.'); setMukafaahBusy(false); return; }
    }
    let replacement = assignments.find(a => a.teacher_id === substitute.id && a.class_level === original.class_level && a.class_type === original.class_type && Number(a.duration_minutes) === Number(original.duration_minutes) && Number(a.rate_amount) === Number(original.rate_amount));
    let createdAssignment = false;
    if (!replacement) {
      const {data,error} = await supabase.from('finance_teacher_assignments').insert({
        institution_id:selected, teacher_id:substitute.id, class_level:original.class_level,
        class_type:original.class_type, duration_minutes:original.duration_minutes,
        rate_amount:original.rate_amount, schedule_type:original.schedule_type || null, active:true
      }).select().single();
      if (error) { setError('Gagal menyiapkan penugasan guru pengganti: '+error.message); setMukafaahBusy(false); return; }
      replacement=data; createdAssignment=true;
    }
    const dates = sessions.map(x=>x.session_date);
    const {data:subRow,error:subError} = await supabase.from('finance_teacher_substitutions').insert({
      institution_id:selected, original_assignment_id:original.id, substitute_assignment_id:replacement.id,
      period_month:start, sessions_count:sessions.length, session_dates:dates, reason:subReason.trim()
    }).select().single();
    if (subError) {
      if (createdAssignment) await supabase.from('finance_teacher_assignments').delete().eq('id',replacement.id).eq('institution_id',selected);
      setError('Gagal menyimpan riwayat penggantian: '+subError.message); setMukafaahBusy(false); return;
    }
    const {error:updateError} = await supabase.from('finance_teacher_sessions').update({assignment_id:replacement.id}).in('id',sessions.map(x=>x.id)).eq('institution_id',selected);
    if (updateError) {
      await supabase.from('finance_teacher_substitutions').delete().eq('id',subRow.id).eq('institution_id',selected);
      setError('Riwayat tersimpan tetapi pemindahan pertemuan gagal: '+updateError.message+'. Silakan ulangi setelah memeriksa data.'); setMukafaahBusy(false); return;
    }
    setSuccess('Berhasil mengalihkan '+sessions.length+' pertemuan. Honor 100% masuk ke '+substitute.name+'; guru utama tidak menerima honor untuk pertemuan tersebut.');
    setSubTeacher(''); setSubReason('Sakit'); setSubCount('1'); setSubDates([today()]);
    await loadMukafaah(); setMukafaahBusy(false);
  }

  async function updateTeacherSessionDate(id, date) {
    if (!date) return;
    setMukafaahBusy(true); setError(''); setSuccess('');
    const { error } = await supabase.from('finance_teacher_sessions').update({ session_date: date }).eq('id', id).eq('institution_id', selected);
    if (error) setError('Gagal mengubah tanggal pertemuan: ' + error.message);
    else { setSuccess('Tanggal pertemuan berhasil diperbarui.'); await loadMukafaah(); }
    setMukafaahBusy(false);
  }

  async function deleteTeacherSession(id) {
    if (!window.confirm('Hapus catatan pertemuan ini?')) return;
    setMukafaahBusy(true); setError(''); setSuccess('');
    const { error } = await supabase.from('finance_teacher_sessions').delete().eq('id', id).eq('institution_id', selected);
    if (error) setError('Gagal menghapus pertemuan: ' + error.message);
    else { setSuccess('Catatan pertemuan berhasil dihapus.'); await loadMukafaah(); }
    setMukafaahBusy(false);
  }

  async function deleteMqkuMonthSessions(assignmentId, month) {
    if (!window.confirm('Hapus seluruh rekap pertemuan kelas ini untuk bulan ' + month + '?')) return;
    const [year, m] = month.split('-').map(Number);
    const start = month + '-01';
    const end = new Date(year, m, 0).toISOString().slice(0, 10);
    setMukafaahBusy(true); setError(''); setSuccess('');
    const { error } = await supabase.from('finance_teacher_sessions').delete()
      .eq('institution_id', selected).eq('assignment_id', assignmentId)
      .gte('session_date', start).lte('session_date', end);
    if (error) setError('Gagal menghapus rekap: ' + error.message);
    else { setSuccess('Rekap pertemuan bulan ' + month + ' berhasil dihapus.'); await loadMukafaah(); }
    setMukafaahBusy(false);
  }

  function escapeReceiptText(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }

  function institutionLogoUrl() {
    return institution?.code === 'L002' ? window.location.origin + '/logo-alhaqq.jpg' : mqkuLogoData;
  }

  async function downloadMukafaahArchive(group) {
    const paymentIds = group.payments.map(p => p.id);
    const {data:items,error} = await supabase.from('finance_teacher_payment_items').select('*').in('payment_id',paymentIds);
    if (error) { setError('Rincian arsip mukafaah gagal dimuat: ' + error.message); return; }
    const rows = group.payments.flatMap(p => {
      const teacher = teachers.find(t => t.id === p.teacher_id);
      const details = (items || []).filter(item => item.payment_id === p.id);
      return details.length ? details.map(item => [teacher?.name || 'Guru', teacher?.phone || '', formatPeriodMonth(group.period_month), group.payment_date || '', group.payment_method || '', item.class_level || '', item.duration_minutes || '', item.sessions_count || 0, item.rate_amount || 0, item.subtotal || 0, p.status || '', p.transaction_id || group.transaction_id || '']) : [[teacher?.name || 'Guru', teacher?.phone || '', formatPeriodMonth(group.period_month), group.payment_date || '', group.payment_method || '', '', '', '', '', p.total_amount || 0, p.status || '', p.transaction_id || group.transaction_id || '']];
    });
    const header = ['Nama Guru','Nomor HP','Periode Mengajar','Tanggal Pembayaran','Metode','Kelas','Durasi Menit','Jumlah Pertemuan','Tarif','Jumlah Mukafaah','Status','ID Transaksi'];
    const csv = [header,...rows].map(row => row.map(v => '"' + String(v ?? '').replace(/"/g,'""') + '"').join(';')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], {type:'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Arsip-Mukafaah-' + (institution?.code || 'Lembaga') + '-' + group.period_month + '-' + (group.payment_date || 'tanpa-tanggal') + '.csv';
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  }

  async function downloadTeacherMukafaahExcel(payment) {
    const teacher = teachers.find(t => t.id === payment.teacher_id);
    const {data:items,error} = await supabase.from('finance_teacher_payment_items').select('*').eq('payment_id',payment.id);
    if (error) { setError('Rincian Excel gagal dimuat: ' + error.message); return; }
    const rows = [['Nama Guru','Periode Mengajar','Tanggal Pembayaran','Kelas','Durasi Menit','Jumlah Pertemuan','Tarif','Jumlah Mukafaah','Status']];
    (items || []).forEach(item => rows.push([teacher?.name || '',formatPeriodMonth(payment.period_month),payment.payment_date || '',item.class_level || '',item.duration_minutes || '',item.sessions_count || 0,item.rate_amount || 0,item.subtotal || 0,payment.status || '']));
    if (!(items || []).length) rows.push([teacher?.name || '',formatPeriodMonth(payment.period_month),payment.payment_date || '','','','', '',payment.total_amount || 0,payment.status || '']);
    const csv = rows.map(row => row.map(v => '"' + String(v ?? '').replace(/"/g,'""') + '"').join(';')).join('\\n');
    const blob = new Blob(['\\uFEFF'+csv],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='Mukafaah-'+String(teacher?.name||'Guru').replace(/[^a-z0-9]+/gi,'-')+'-'+payment.period_month+'.csv';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }

  async function downloadMukafaahSummaryPdf(group) {
    const paymentIds=group.payments.map(p=>p.id);
    const {data:items,error}=await supabase.from('finance_teacher_payment_items').select('*').in('payment_id',paymentIds);
    if(error){setError('Rincian PDF rekap gagal dimuat: '+error.message);return;}
    try {
      const {jsPDF}=await import('jspdf');const pdf=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});const w=pdf.internal.pageSize.getWidth();
      let logo=mqkuLogoData;
      if(institution?.code==='L002'){const response=await fetch('/logo-alhaqq.jpg');if(response.ok){const b=await response.blob();logo=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(b);});}}
      let y=12;if(logo){try{pdf.addImage(logo,logo.startsWith('data:image/png')?'PNG':'JPEG',(w-25)/2,y,25,19);y+=23;}catch(_){}}
      pdf.setFont('helvetica','bold');pdf.setFontSize(14);pdf.text(institution?.name||'',w/2,y,{align:'center'});y+=8;pdf.text('REKAP MUKAFAAH SELURUH GURU',w/2,y,{align:'center'});y+=10;
      pdf.setFont('helvetica','normal');pdf.setFontSize(9);pdf.text('Periode mengajar: '+formatPeriodMonth(group.period_month),14,y);y+=6;pdf.text('Tanggal pembayaran: '+(group.payment_date||'-'),14,y);y+=8;
      pdf.setFont('helvetica','bold');pdf.text('Nama Guru',14,y);pdf.text('Rincian Kelas',65,y);pdf.text('Pert.',153,y);pdf.text('Jumlah',w-14,y,{align:'right'});y+=5;pdf.line(14,y-3,w-14,y-3);
      let total=0;
      for(const p of group.payments){const t=teachers.find(x=>x.id===p.teacher_id);const det=(items||[]).filter(x=>x.payment_id===p.id);total+=Number(p.total_amount||0);
        const lines=det.map(x=>(x.class_level||'Kelas')+' ('+(x.duration_minutes||'-')+' mnt) '+(x.sessions_count||0)+' x '+money(x.rate_amount)).join('; ')||'-';
        const wrapped=pdf.splitTextToSize(lines,82);if(y+Math.max(8,wrapped.length*4.5)>275){pdf.addPage();y=15;}
        pdf.setFont('helvetica','normal');pdf.text(pdf.splitTextToSize(t?.name||'Guru',45),14,y);pdf.text(wrapped,65,y);pdf.text(String(det.reduce((n,x)=>n+Number(x.sessions_count||0),0)),153,y);pdf.text(money(p.total_amount),w-14,y,{align:'right'});y+=Math.max(9,wrapped.length*4.5)+3;
      }
      y+=5;pdf.setFont('helvetica','bold');pdf.text('TOTAL KESELURUHAN: '+money(total),w-14,y,{align:'right'});
      const filename='Rekap-Mukafaah-'+(institution?.code||'Lembaga')+'-'+group.period_month+'.pdf';pdf.save(filename);setSuccess('Rekap PDF berhasil diunduh.');
    }catch(e){setError('Gagal membuat PDF: '+(e?.message||'Coba kembali.'));}
  }

  async function printIndividualMukafaah(payment) {
    const teacher = teachers.find(t => t.id === payment.teacher_id);
    const {data:items,error} = await supabase.from('finance_teacher_payment_items').select('*').eq('payment_id',payment.id);
    if (error) { setError('Rincian pembayaran guru gagal dimuat: ' + error.message); return; }
    const rows = (items || []).map(item => '<tr><td>' + escapeReceiptText(item.class_level || 'Kelas') + '</td><td>' + (item.duration_minutes || '-') + ' menit</td><td>' + (item.sessions_count || 0) + '</td><td>' + money(item.rate_amount) + '</td><td>' + money(item.subtotal) + '</td></tr>').join('');
    const html = '<!doctype html><html><head><meta charset="utf-8"><title>Bukti Mukafaah Guru</title><style>@page{size:A5 portrait;margin:10mm}body{font-family:Arial,sans-serif;padding:12px;color:#18352a;max-width:148mm;min-height:190mm;margin:10px auto;box-sizing:border-box;background:#fff}.brand{text-align:center;margin-bottom:14px}.brand img{max-width:110px;max-height:75px;object-fit:contain}.brand h2{font-size:19px;margin:8px 0 3px}.brand h3{font-size:13px;color:#98772f;margin:0}.meta{display:grid;grid-template-columns:1fr 1fr;gap:9px}.meta div{padding:10px;border:1px solid #dce7df;border-radius:7px}.meta small{display:block;color:#65756b;margin-bottom:4px}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #cbd8cf;padding:9px;text-align:left;font-size:12px}th{background:#edf5ef}.total{text-align:right;font-size:18px;font-weight:bold;margin-top:20px}.foot{font-size:11px;color:#65756b;margin-top:28px}@media print{button{display:none}}</style></head><body><div class="brand"><img src="' + institutionLogoUrl() + '"><h2>' + escapeReceiptText(institution?.name || '') + '</h2><h3>BUKTI MUKAFAAH GURU</h3></div><h3>' + escapeReceiptText(teacher?.name || 'Guru') + '</h3><div class="meta"><div><small>Periode mengajar</small><strong>' + escapeReceiptText(formatPeriodMonth(payment.period_month)) + '</strong></div><div><small>Tanggal pembayaran</small><strong>' + escapeReceiptText(payment.payment_date || '-') + '</strong></div><div><small>Metode pembayaran</small><strong>' + escapeReceiptText(payment.payment_method || '-') + '</strong></div><div><small>Status</small><strong>' + (payment.status === 'paid' ? 'Lunas' : 'Belum dibayar') + '</strong></div></div><table><thead><tr><th>Kelas</th><th>Durasi</th><th>Pertemuan</th><th>Tarif</th><th>Jumlah</th></tr></thead><tbody>' + rows + '</tbody></table><p class="total">Total Mukafaah: ' + money(payment.total_amount) + '</p><p class="foot">Dicetak: ' + formatDateId(today()) + ' · No. transaksi: ' + escapeReceiptText(payment.transaction_id || '-') + '</p><script>window.onload=()=>window.print()<\\/script></body></html>';
    const w = window.open('', '_blank');
    if (!w) { setError('Izinkan pop-up browser untuk mencetak bukti guru.'); return; }
    w.document.write(html); w.document.close();
  }

  async function shareMukafaahJpgToWhatsApp(payment) {
    const teacher = teachers.find(t => t.id === payment.teacher_id);
    if (!teacher) { setError('Data guru tidak ditemukan.'); return; }
    try {
      setError(''); setSuccess('');
      const {data:items,error} = await supabase.from('finance_teacher_payment_items').select('*').eq('payment_id',payment.id);
      if (error) throw error;
      const W=1240,H=1754,canvas=document.createElement('canvas');
      canvas.width=W;canvas.height=H;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fffdf8';ctx.fillRect(0,0,W,H);
      ctx.strokeStyle='#1d6848';ctx.lineWidth=8;ctx.strokeRect(42,42,W-84,H-84);
      ctx.strokeStyle='#c5a45a';ctx.lineWidth=2;ctx.strokeRect(57,57,W-114,H-114);
      const loadImage=(src)=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});
      let logo=mqkuLogoData;
      if(institution?.code==='L002'){const response=await fetch('/logo-alhaqq.jpg');if(response.ok){const blob=await response.blob();logo=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});}}
      if(logo){try{const img=await loadImage(logo);const ratio=Math.min(180/img.width,150/img.height);const iw=img.width*ratio,ih=img.height*ratio;ctx.drawImage(img,(W-iw)/2,95,iw,ih);}catch(_){}}
      const center=(txt,y,font,color='#183d2d')=>{ctx.textAlign='center';ctx.fillStyle=color;ctx.font=font;ctx.fillText(txt,W/2,y);};
      center(institution?.name||'',290,'bold 38px Georgia');
      center('BUKTI MUKAFAAH GURU',350,'bold 30px Georgia','#9b7837');
      ctx.strokeStyle='#c5a45a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(250,390);ctx.lineTo(W-250,390);ctx.stroke();
      ctx.textAlign='left';ctx.fillStyle='#173e2d';
      ctx.font='bold 34px Georgia';ctx.fillText(teacher.name||'Nama Guru',110,475);
      ctx.fillStyle='#52675b';ctx.font='24px Arial';ctx.fillText('RINCIAN PEMBAYARAN MUKAFAAH',110,525);
      const info=[['PERIODE MENGAJAR',formatPeriodMonth(payment.period_month)],['TANGGAL PEMBAYARAN',payment.payment_date||'-'],['METODE PEMBAYARAN',payment.payment_method||'-'],['STATUS',payment.status==='paid'?'LUNAS':'BELUM DIBAYAR']];
      const boxY=565,boxH=112,gap=18,boxW=(W-220-gap)/2;
      info.forEach(([label,value],i)=>{const col=i%2,row=Math.floor(i/2),x=110+col*(boxW+gap),y=boxY+row*(boxH+gap);ctx.fillStyle='#f0f5ef';ctx.fillRect(x,y,boxW,boxH);ctx.strokeStyle='#d3e0d5';ctx.lineWidth=2;ctx.strokeRect(x,y,boxW,boxH);ctx.fillStyle='#6b796f';ctx.font='bold 19px Arial';ctx.fillText(label,x+24,y+38);ctx.fillStyle='#183d2d';ctx.font='bold 27px Arial';ctx.fillText(String(value),x+24,y+82);});
      let y=865;
      ctx.fillStyle='#1d6848';ctx.fillRect(110,y,W-220,62);
      ctx.fillStyle='#fff';ctx.font='bold 23px Arial';ctx.fillText('KELAS / DURASI',135,y+40);ctx.textAlign='center';ctx.fillText('PERT.',875,y+40);ctx.textAlign='right';ctx.fillText('JUMLAH',1105,y+40);
      y+=62;ctx.textAlign='left';
      (items||[]).forEach((item,index)=>{const rowH=88;ctx.fillStyle=index%2?'#fffdf8':'#f7faf6';ctx.fillRect(110,y,W-220,rowH);ctx.strokeStyle='#dce5dc';ctx.lineWidth=1;ctx.strokeRect(110,y,W-220,rowH);ctx.fillStyle='#233f32';ctx.font='25px Arial';const label=String(item.class_level||'Kelas')+' · '+String(item.duration_minutes||'-')+' menit × '+String(item.sessions_count||0);ctx.fillText(label,135,y+54);ctx.textAlign='center';ctx.fillText(String(item.sessions_count||0),875,y+54);ctx.textAlign='right';ctx.font='bold 24px Arial';ctx.fillText(money(item.subtotal),1105,y+54);ctx.textAlign='left';y+=rowH;});
      y+=42;ctx.fillStyle='#edf4ed';ctx.fillRect(110,y,W-220,125);ctx.strokeStyle='#1d6848';ctx.lineWidth=3;ctx.strokeRect(110,y,W-220,125);
      ctx.fillStyle='#183d2d';ctx.font='bold 30px Georgia';ctx.fillText('TOTAL MUKAFAAH',145,y+77);ctx.textAlign='right';ctx.font='bold 38px Georgia';ctx.fillText(money(payment.total_amount),W-145,y+77);ctx.textAlign='left';
      const footerY=H-185;ctx.strokeStyle='#c5a45a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(180,footerY);ctx.lineTo(W-180,footerY);ctx.stroke();
      ctx.textAlign='center';ctx.fillStyle='#6b796f';ctx.font='20px Arial';ctx.fillText('No. transaksi: '+String(payment.transaction_id||'-'),W/2,footerY+48);ctx.fillText('Dicetak: '+formatDateId(today()),W/2,footerY+82);
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Gagal membuat gambar JPG.')),'image/jpeg',0.94));
      const file=new File([blob],'Bukti-Mukafaah-'+String(teacher.name||'Guru').replace(/[^a-z0-9]+/gi,'-')+'-'+payment.period_month+'.jpg',{type:'image/jpeg'});
      const message='Assalaamu’alaykum '+(teacher.name||'')+', berikut bukti Mukafaah Anda dari '+(institution?.name||'')+'. Periode mengajar: '+formatPeriodMonth(payment.period_month)+'. Jumlah: '+money(payment.total_amount)+'.';
      if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
        await navigator.share({files:[file],title:'Bukti Mukafaah Guru',text:message});
        setSuccess('Gambar bukti Mukafaah JPG siap dibagikan. Pilih WhatsApp dan pilih chat guru.');
      }else{
        const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=file.name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
        setSuccess('Gambar JPG berhasil diunduh. Silakan lampirkan gambar tersebut di WhatsApp guru.');
      }
    }catch(error){if(error?.name==='AbortError')return;setError('Gagal menyiapkan gambar Mukafaah: '+(error?.message||'Silakan coba lagi.'));}
  }


  function sendMukafaahWhatsApp(payment) {
    const teacher = teachers.find(t => t.id === payment.teacher_id);
    const phone = String(teacher?.phone || '').replace(/\D/g,'').replace(/^0/,'62');
    if (!phone) { setError('Nomor WhatsApp ' + (teacher?.name || 'guru') + ' belum diisi. Silakan lengkapi nomor HP pada data guru.'); return; }
    const message = 'Assalaamu’alaykum ' + (teacher?.name || '') + ', berikut informasi mukafaah Anda.\nLembaga: ' + (institution?.name || '') + '\nPeriode mengajar: ' + formatPeriodMonth(payment.period_month) + '\nTanggal pembayaran: ' + (payment.payment_date || '-') + '\nJumlah: ' + money(payment.total_amount) + '\nStatus: ' + (payment.status === 'paid' ? 'Lunas' : 'Belum dibayar') + '\n\nSilakan lampirkan file bukti Mukafaah PDF A5 yang sudah diunduh sebelumnya.';
    window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(message), '_blank');
  }

  async function printHistoricalMukafaahSummary(group) {
    const paymentIds = group.payments.map(p => p.id);
    const {data:items,error} = await supabase.from('finance_teacher_payment_items').select('*').in('payment_id',paymentIds);
    if (error) { setError('Arsip rincian rekap gagal dimuat: ' + error.message); return; }
    const rows = group.payments.map(p => {
      const teacher = teachers.find(t => t.id === p.teacher_id);
      const details = (items || []).filter(item => item.payment_id === p.id);
      const detailText = details.map(item => escapeReceiptText(item.class_level || 'Kelas') + ' (' + (item.duration_minutes || '-') + ' menit): ' + (item.sessions_count || 0) + ' × ' + money(item.rate_amount) + ' = ' + money(item.subtotal)).join('<br>');
      const sessions = details.reduce((n,item) => n + Number(item.sessions_count || 0),0);
      return '<tr><td>' + escapeReceiptText(teacher?.name || 'Guru') + '</td><td>' + (detailText || '-') + '</td><td>' + sessions + '</td><td>' + money(p.total_amount) + '</td><td>' + (p.status === 'paid' ? 'Lunas' : 'Belum dibayar') + '</td></tr>';
    }).join('');
    const total = group.payments.reduce((n,p) => n + Number(p.total_amount || 0),0);
    const html = '<!doctype html><html><head><meta charset="utf-8"><title>Arsip Rekap Mukafaah</title><style>@page{size:A4 portrait;margin:14mm}body{font-family:Arial,sans-serif;color:#18352a;padding:18px} .brand{text-align:center;margin-bottom:10px}.brand img{max-width:90px;max-height:65px;object-fit:contain}h2{text-align:center;font-size:18px;margin:5px 0}h3{text-align:center;font-size:13px;margin:0 0 14px;color:#98772f} .meta{padding:10px;border:1px solid #dce7df;border-radius:7px;margin:12px 0;font-size:12px;line-height:1.7}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{border:1px solid #aab8ae;padding:7px;text-align:left;vertical-align:top;font-size:10px}th{background:#edf3ee}.total{text-align:right;font-size:15px;font-weight:bold;margin-top:18px}.foot{text-align:right;font-size:10px;color:#65756b;margin-top:20px}@media screen{body{max-width:190mm;margin:12px auto;background:#fff;box-shadow:0 1px 8px #bbb;min-height:260mm;padding:16mm}}@media print{body{padding:0;box-shadow:none;margin:0}}</style></head><body><div class="brand"><img src="' + institutionLogoUrl() + '"></div><h2>REKAP MUKAFAAH SELURUH GURU</h2><h3>' + escapeReceiptText(institution?.name || '') + '</h3><div class="meta"><strong>Periode mengajar:</strong> ' + escapeReceiptText(formatPeriodMonth(group.period_month)) + '<br><strong>Tanggal pembayaran:</strong> ' + escapeReceiptText(formatDateId(group.payment_date || '')) + '<br><strong>Metode pembayaran:</strong> ' + escapeReceiptText(group.payment_method || '-') + '<br><strong>Jumlah guru:</strong> ' + group.payments.length + '</div><table><thead><tr><th>Nama Guru</th><th>Rincian Kelas</th><th>Total Pertemuan</th><th>Total Mukafaah</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table><p class="total">Total keseluruhan: ' + money(total) + '</p><p class="foot">Dicetak: ' + formatDateId(today()) + '</p></body></html>';
    const w = window.open('', '_blank');
    if (!w) { setError('Izinkan pop-up browser untuk membuka arsip rekap.'); return; }
    w.document.write(html); w.document.close();
  }

  function printMukafaahPaymentReceipt(group) {
    const rows = group.payments.map(payment => {
      const teacher = teachers.find(t => t.id === payment.teacher_id);
      return '<tr><td>' + escapeReceiptText(teacher?.name || 'Guru') + '</td><td>' + money(payment.total_amount) + '</td><td>' + (payment.status === 'paid' ? 'Lunas' : 'Belum dibayar') + '</td></tr>';
    }).join('');
    const html = '<!doctype html><html><head><meta charset="utf-8"><title>Bukti Pembayaran Mukafaah</title><style>@page{size:A5 portrait;margin:10mm}body{font-family:Arial,sans-serif;padding:12px;color:#18352a;max-width:148mm;min-height:190mm;margin:10px auto;box-sizing:border-box;background:#fff}h2{text-align:center;margin-bottom:4px;color:#174b36}h3{text-align:center;margin:0;color:#98772f;font-size:14px;letter-spacing:1.5px}p.meta{text-align:center;color:#65756b;font-size:13px;margin:8px 0 22px}.summary{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:18px 0}.summary div{padding:12px;border:1px solid #dce7df;border-radius:8px}.summary small{display:block;color:#6b7b71;margin-bottom:5px}.summary strong{font-size:15px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{padding:10px;border:1px solid #cbd8cf;text-align:left;font-size:13px}th{background:#edf5ef}.total{text-align:right;font-size:18px;font-weight:bold;margin-top:18px}.foot{margin-top:30px;display:flex;justify-content:space-between;color:#65756b;font-size:12px}@media print{button{display:none}}</style></head><body><div style="text-align:center;margin-bottom:14px"><img src="' + institutionLogoUrl() + '" style="max-width:100px;max-height:70px;object-fit:contain"></div><h2>' + escapeReceiptText(institution?.name || '') + '</h2><h3>BUKTI PEMBAYARAN MUKAFAAH GURU</h3><p class="meta">Pembayaran kolektif</p><div class="summary"><div><small>Periode mengajar</small><strong>' + escapeReceiptText(formatPeriodMonth(group.period_month)) + '</strong></div><div><small>Tanggal pembayaran</small><strong>' + escapeReceiptText(formatDateId(group.payment_date || '')) + '</strong></div><div><small>Metode pembayaran</small><strong>' + escapeReceiptText(group.payment_method || '-') + '</strong></div><div><small>Jumlah guru</small><strong>' + group.payments.length + ' guru</strong></div></div><table><thead><tr><th>Nama Guru</th><th>Jumlah Mukafaah</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table><p class="total">Total dibayarkan: ' + money(group.total) + '</p><div class="foot"><span>No. transaksi: ' + escapeReceiptText(group.transaction_id || '-') + '</span><span>Dicetak: ' + formatDateId(today()) + '</span></div><script>window.onload=()=>window.print()<\\/script></body></html>';
    const w = window.open('', '_blank');
    if (!w) { setError('Izinkan pop-up browser untuk mencetak bukti pembayaran.'); return; }
    w.document.write(html);
    w.document.close();
  }

  function printMukafaahSummary() {
    const rows = teacherMukafaah.map(t => '<tr><td>' + t.name + '</td><td>' + t.details.filter(d => d.count).map(d => d.assignment.class_level + ' (' + d.assignment.duration_minutes + ' menit): ' + d.count + ' x ' + money(d.assignment.rate_amount)).join('<br>') + '</td><td>' + t.sessions + '</td><td>' + money(t.total) + '</td></tr>').join('');
    const html = '<!doctype html><html><head><meta charset="utf-8"><title>Rekap Mukafaah</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#18352a}h2{text-align:center}p{text-align:center}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{border:1px solid #aab8ae;padding:10px;text-align:left;vertical-align:top}th{background:#edf3ee}.total{font-weight:bold;text-align:right;margin-top:20px}@media print{button{display:none}}</style></head><body><div style="text-align:center;margin-bottom:14px"><img src="' + institutionLogoUrl() + '" style="max-width:100px;max-height:70px;object-fit:contain"></div><h2>REKAP MUKAFAAH GURU</h2><p>' + institution.name + '</p><div style="margin:18px auto 8px;padding:14px;max-width:680px;background:#f0f7f2;border:1px solid #dce9df;border-radius:8px"><p style="margin:4px 0;text-align:left"><strong>Periode mengajar:</strong> ' + formatPeriodMonth(mukafaahMonth) + '</p><p style="margin:4px 0;text-align:left"><strong>Tanggal pembayaran:</strong> ' + formatDateId(teacherPayments.find(p => p.period_month === mukafaahMonth + '-01' && p.status === 'paid')?.payment_date || '') + '</p></div><table><thead><tr><th>Nama Guru</th><th>Rincian Kelas</th><th>Total Pertemuan</th><th>Total Mukafaah</th></tr></thead><tbody>' + rows + '</tbody></table><p class="total">Total keseluruhan: ' + money(teacherMukafaah.reduce((n,t)=>n+t.total,0)) + '</p><p>Dicetak: ' + formatDateId(today()) + '</p><script>window.onload=()=>window.print()<\/script></body></html>';
    const w = window.open('', '_blank');
    if (!w) { setError('Izinkan pop-up browser untuk mencetak lembar rekap.'); return; }
    w.document.write(html); w.document.close();
  }

  async function payAllTeacherMukafaah() {
    const periodDate = mukafaahMonth + '-01';
    const payable = teacherMukafaah
      .map(teacher => ({...teacher, details:teacher.details.filter(d => d.count > 0)}))
      .filter(teacher => teacher.details.length && teacher.total > 0 &&
        !teacherPayments.some(p => p.teacher_id === teacher.id && p.period_month === periodDate && p.status === 'paid'));
    const total = payable.reduce((sum, teacher) => sum + teacher.total, 0);
    if (!payable.length || !total) { setError('Tidak ada mukafaah guru yang belum dibayar pada periode ini.'); return; }
    const alreadyPaid = teacherMukafaah.filter(t => t.total > 0 && teacherPayments.some(p => p.teacher_id === t.id && p.period_month === periodDate && p.status === 'paid')).length;
    const confirmText = 'Catat pembayaran kolektif ' + payable.length + ' guru sebesar ' + money(total) + ' untuk periode mengajar ' + formatPeriodMonth(mukafaahMonth) + '? Tanggal pembayaran: ' + today() + '. Pembayaran ini untuk kegiatan mengajar selama ' + formatPeriodMonth(mukafaahMonth) + '.'; + (alreadyPaid ? ' ' + alreadyPaid + ' guru yang sudah lunas akan dilewati.' : '');
    if (!window.confirm(confirmText)) return;
    setMukafaahBusy(true); setError(''); setSuccess('');
    let category = categories.find(x => x.transaction_type === 'expense' && x.name.toLocaleLowerCase('id') === 'mukafaah guru');
    if (!category) {
      const created = await supabase.from('finance_categories').insert({
        institution_id: selected, name: 'Mukafaah Guru', transaction_type: 'expense', is_recurring: false, active: true
      }).select('id, name, transaction_type, is_recurring').single();
      if (created.error) { setError('Gagal menyiapkan kategori Mukafaah Guru: ' + created.error.message); setMukafaahBusy(false); return; }
      category = created.data; setCategories(old => [...old, category]);
    }
    const { data: trx, error: trxError } = await supabase.from('finance_transactions').insert({
      institution_id: selected, transaction_date: today(), transaction_type: 'expense',
      category_id: category.id, category_name: category.name, amount: total,
      payment_method: mukafaahPaymentMethod, source_or_recipient: 'Seluruh Guru',
      note: 'Pembayaran awal bulan untuk kegiatan mengajar periode ' + formatPeriodMonth(mukafaahMonth) + ' (' + payable.length + ' guru).',
      created_by: session.user.id
    }).select('id').single();
    if (trxError) { setError('Gagal mencatat pengeluaran mukafaah: ' + trxError.message); setMukafaahBusy(false); return; }
    const paymentRows = payable.map(teacher => ({
      institution_id: selected, teacher_id: teacher.id, period_month: periodDate,
      total_amount: teacher.total, payment_date: today(), payment_method: mukafaahPaymentMethod,
      status: 'paid', note: 'Pembayaran kolektif; transaksi gabungan ' + trx.id, transaction_id: trx.id
    }));
    const { data: payments, error: paymentError } = await supabase.from('finance_teacher_payments').insert(paymentRows).select('id, teacher_id');
    if (paymentError) {
      await supabase.from('finance_transactions').delete().eq('id',trx.id).eq('institution_id',selected);
      setError('Transaksi dibatalkan karena catatan pembayaran guru gagal: ' + paymentError.message);
      setMukafaahBusy(false); return;
    }
    const paymentIdByTeacher = Object.fromEntries(payments.map(p => [p.teacher_id,p.id]));
    const items = payable.flatMap(teacher => teacher.details.map(d => ({
      payment_id: paymentIdByTeacher[teacher.id], assignment_id: d.assignment.id,
      class_level: d.assignment.class_level, class_type: d.assignment.class_type,
      duration_minutes: d.assignment.duration_minutes, sessions_count: d.count,
      rate_amount: d.assignment.rate_amount, subtotal: d.subtotal
    })));
    const { error: itemError } = await supabase.from('finance_teacher_payment_items').insert(items);
    if (itemError) {
      await supabase.from('finance_teacher_payments').delete().in('id',payments.map(p => p.id));
      await supabase.from('finance_transactions').delete().eq('id',trx.id).eq('institution_id',selected);
      setError('Pembayaran dibatalkan karena rincian mukafaah gagal disimpan: ' + itemError.message);
      setMukafaahBusy(false); return;
    }
    setSuccess('Pembayaran mukafaah untuk periode mengajar ' + formatPeriodMonth(mukafaahMonth) + ' berhasil dicatat. Tanggal pembayaran: ' + today() + '.');
    await Promise.all([loadMukafaah(),loadData()]);
    setMukafaahBusy(false);
  }


  async function saveCategory(e) {
    e.preventDefault();
    const name = newCategoryName.trim();
    if (!name || !selected) return;
    setCategoryBusy(true);
    setError('');
    setSuccess('');
    const duplicate = categories.some(x =>
      x.name.trim().toLocaleLowerCase('id') === name.toLocaleLowerCase('id') &&
      x.transaction_type === newCategoryType
    );
    if (duplicate) {
      setError('Kategori dengan nama dan jenis tersebut sudah tersedia.');
      setCategoryBusy(false);
      return;
    }
    const { error } = await supabase.from('finance_categories').insert({
      institution_id: selected,
      name,
      transaction_type: newCategoryType,
      is_recurring: false,
      active: true
    });
    if (error) setError('Gagal menambahkan kategori: ' + error.message);
    else {
      setSuccess('Kategori berhasil ditambahkan.');
      setNewCategoryName('');
      await loadData();
    }
    setCategoryBusy(false);
  }

  async function deactivateCategory(id) {
    if (!window.confirm('Nonaktifkan kategori ini? Riwayat transaksi lama tetap dipertahankan.')) return;
    setError('');
    setSuccess('');
    const { error } = await supabase.from('finance_categories').update({ active: false }).eq('id', id).eq('institution_id', selected);
    if (error) setError('Gagal menonaktifkan kategori: ' + error.message);
    else {
      setSuccess('Kategori dinonaktifkan. Riwayat transaksi tidak dihapus.');
      await loadData();
    }
  }

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) setError(error.message);
    setBusy(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setSelected('');
    setWorkspaceConfirmed(false);
    try { window.sessionStorage.removeItem('finance_active_institution'); } catch (_) {}
    setShowSwitchDialog(false);
    setEmail('');
    setPassword('');
  }

  function changeForm(field, value) {
    if (field === 'transaction_type') setSalesCategoryGroup('');
    setForm(old => ({
      ...old,
      [field]: value,
      ...(field === 'transaction_type' ? { category_id: '' } : {})
    }));
  }

  function startEditTransaction(item) {
    setError(''); setSuccess('');
    setEditingTransactionId(item.id);
    setForm({
      transaction_date: item.transaction_date || today(),
      transaction_type: item.transaction_type || 'income',
      category_id: item.category_id || '',
      amount: String(item.amount ?? ''),
      payment_method: item.payment_method || 'Tunai',
      source_or_recipient: item.source_or_recipient || '',
      note: item.note || ''
    });
    setSalesCategoryGroup(item.category_name?.startsWith('Modul - ') ? 'module' : item.category_name?.startsWith('Mushaf - ') ? 'mushaf' : '');
    setShowForm(true);
    document.querySelector('.transaction-form')?.scrollIntoView({behavior:'smooth',block:'start'});
  }

  function cancelTransactionEdit() {
    setEditingTransactionId('');
    setSalesCategoryGroup('');
    setForm({
      transaction_date: today(), transaction_type: 'income', category_id: '',
      amount: '', payment_method: 'Tunai', source_or_recipient: '', note: ''
    });
    setShowForm(false);
  }

  async function saveTransaction(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');

    const category = categories.find(x => x.id === form.category_id);

    if (!selected || !category) {
      setError('Pilih lembaga dan kategori terlebih dahulu.');
      setBusy(false);
      return;
    }

    if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0) {
      setError('Nominal harus lebih besar dari nol.');
      setBusy(false);
      return;
    }

    const payload = {
      institution_id: selected,
      transaction_date: form.transaction_date,
      transaction_type: form.transaction_type,
      category_id: category.id,
      category_name: category.name,
      amount: Number(form.amount),
      payment_method: form.payment_method,
      source_or_recipient: form.source_or_recipient.trim() || null,
      note: form.note.trim() || null,
      created_by: session.user.id
    };

    const result = editingTransactionId
      ? await supabase.from('finance_transactions').update({
          transaction_date: payload.transaction_date,
          transaction_type: payload.transaction_type,
          category_id: payload.category_id,
          category_name: payload.category_name,
          amount: payload.amount,
          payment_method: payload.payment_method,
          source_or_recipient: payload.source_or_recipient,
          note: payload.note
        }).eq('id', editingTransactionId).eq('institution_id', selected)
      : await supabase.from('finance_transactions').insert(payload);

    if (result.error) {
      setError((editingTransactionId ? 'Gagal memperbarui transaksi: ' : 'Gagal menyimpan transaksi: ') + result.error.message);
    } else {
      setSuccess(editingTransactionId ? 'Transaksi berhasil diperbarui.' : 'Transaksi berhasil disimpan.');
      setEditingTransactionId('');
      setForm({
        transaction_date: today(),
        transaction_type: 'income',
        category_id: '',
        amount: '',
        payment_method: 'Tunai',
        source_or_recipient: '',
        note: ''
      });
      setShowForm(false);
      await loadData();
    }

    setBusy(false);
  }

  const monthRows = transactions.filter(x => (x.transaction_date || '').slice(0, 7) === selectedMonth);
  const previousMonthDate = new Date(selectedMonth + '-01T00:00:00');
  previousMonthDate.setMonth(previousMonthDate.getMonth() - 1);
  const previousMonth = `${previousMonthDate.getFullYear()}-${String(previousMonthDate.getMonth() + 1).padStart(2, '0')}`;
  const previousRows = transactions.filter(x => (x.transaction_date || '').slice(0, 7) === previousMonth);
  const sumType = (rows, type) => rows.filter(x => x.transaction_type === type).reduce((sum, x) => sum + Number(x.amount || 0), 0);
  const monthIncome = sumType(monthRows, 'income');
  const monthExpense = sumType(monthRows, 'expense');
  const previousExpense = sumType(previousRows, 'expense');
  const expenseChange = monthExpense - previousExpense;
  const expenseGroups = Object.values(monthRows.filter(x => x.transaction_type === 'expense').reduce((acc, x) => {
    const name = x.category_name || 'Tanpa kategori';
    acc[name] = acc[name] || { name, amount: 0 };
    acc[name].amount += Number(x.amount || 0);
    return acc;
  }, {})).sort((a, b) => b.amount - a.amount);
  const maxExpenseCategory = Math.max(1, ...expenseGroups.map(x => x.amount));
  const comparisonMap = {};
  for (const row of [...previousRows, ...monthRows]) {
    const key = `${row.transaction_type}::${row.category_name || 'Tanpa kategori'}`;
    if (!comparisonMap[key]) comparisonMap[key] = {
      type: row.transaction_type,
      name: row.category_name || 'Tanpa kategori',
      previous: 0,
      current: 0
    };
    if ((row.transaction_date || '').slice(0, 7) === previousMonth) comparisonMap[key].previous += Number(row.amount || 0);
    else comparisonMap[key].current += Number(row.amount || 0);
  }
  const monthlyComparison = Object.values(comparisonMap).sort((a, b) =>
    (a.type === b.type ? a.name.localeCompare(b.name, 'id') : a.type === 'income' ? -1 : 1)
  );
  const selectedYear = selectedMonth.slice(0, 4);
  const previousYear = String(Number(selectedYear) - 1);
  const currentYearRows = transactions.filter(x => (x.transaction_date || '').slice(0, 4) === selectedYear);
  const previousYearRows = transactions.filter(x => (x.transaction_date || '').slice(0, 4) === previousYear);
  const yearlyMap = {};
  for (const row of [...previousYearRows, ...currentYearRows]) {
    const key = `${row.transaction_type}::${row.category_name || 'Tanpa kategori'}`;
    if (!yearlyMap[key]) yearlyMap[key] = { type: row.transaction_type, name: row.category_name || 'Tanpa kategori', previous: 0, current: 0 };
    if ((row.transaction_date || '').slice(0, 4) === previousYear) yearlyMap[key].previous += Number(row.amount || 0);
    else yearlyMap[key].current += Number(row.amount || 0);
  }
  const yearlyComparison = Object.values(yearlyMap).sort((a, b) =>
    (a.type === b.type ? a.name.localeCompare(b.name, 'id') : a.type === 'income' ? -1 : 1)
  );



  const reportRows = transactions.filter(x =>
    (!reportStart || x.transaction_date >= reportStart) &&
    (!reportEnd || x.transaction_date <= reportEnd)
  ).sort((a, b) =>
    String(a.transaction_date || '').localeCompare(String(b.transaction_date || '')) ||
    String(a.created_at || '').localeCompare(String(b.created_at || ''))
  );
  const reportIncome = sumType(reportRows, 'income');
  const reportExpense = sumType(reportRows, 'expense');
  const transactionsBeforeReport = transactions.filter(x => reportStart && x.transaction_date < reportStart);
  const transactionsThroughReportEnd = transactions.filter(x => reportEnd && x.transaction_date <= reportEnd);
  const reportOpeningBalance = Number(institution?.opening_balance || 0)
    + sumType(transactionsBeforeReport, 'income') - sumType(transactionsBeforeReport, 'expense');
  const reportClosingBalance = Number(institution?.opening_balance || 0)
    + sumType(transactionsThroughReportEnd, 'income') - sumType(transactionsThroughReportEnd, 'expense');

  function exportExpenseComparisonCsv() {
    const headers = ['Kategori Pengeluaran', ...expenseCompareTrend.map(x=>x.label), 'Total Periode'];
    const rows = displayedExpenseCategoryTrend.map(cat => [cat.name, ...cat.values, cat.values.reduce((a,b)=>a+b,0)]);
    const csv = [headers, ...rows].map(row => row.map(value => `"${String(value ?? '').replace(/"/g,'""')}"`).join(';')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], {type:'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Perbandingan-Pengeluaran-${institution?.code || 'lembaga'}-${expenseCompareRange}-bulan.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function printExpenseComparison() {
    document.body.classList.add('print-expense-comparison');
    const cleanup = () => document.body.classList.remove('print-expense-comparison');
    window.addEventListener('afterprint', cleanup, {once:true});
    window.print();
    setTimeout(cleanup, 1500);
  }

  async function printFinanceReport(previewOnly = false) {
    setError(''); setSuccess('');
    const previewWindow = previewOnly ? window.open('', '_blank') : null;
    if (previewOnly && !previewWindow) { setError('Izinkan pop-up browser untuk melihat laporan PDF.'); return; }
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = { left: 15, right: 15, top: 13, bottom: 17 };
      const contentW = pageW - margin.left - margin.right;
      const dark = [27, 63, 46], green = [35, 112, 75], gold = [174, 139, 63];
      let y = margin.top;

      // Muat logo asli lembaga. Ukuran dihitung dari rasio gambar agar tidak gepeng.
      let logo = institution?.code === 'L002' ? null : mqkuLogoData;
      if (institution?.code === 'L002') {
        // Gunakan URL absolut dan konversi gambar ke PNG agar kompatibel dengan jsPDF di Android.
        const logoUrl = new URL('/logo-alhaqq.jpg', window.location.origin).toString();
        const response = await fetch(logoUrl, { cache: 'no-store' });
        if (!response.ok) throw new Error('Logo LTTQ Al Haqq tidak berhasil dimuat (HTTP ' + response.status + ').');
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        try {
          const image = await new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('File logo LTTQ Al Haqq tidak dapat dibaca.'));
            img.src = objectUrl;
          });
          const canvas = document.createElement('canvas');
          canvas.width = image.naturalWidth || image.width;
          canvas.height = image.naturalHeight || image.height;
          const context = canvas.getContext('2d');
          if (!context || !canvas.width || !canvas.height) throw new Error('Dimensi logo LTTQ Al Haqq tidak valid.');
          // Bersihkan sudut hitam di luar emblem bulat tanpa mengubah isi logo.
          context.clearRect(0, 0, canvas.width, canvas.height);
          context.save();
          const centerX = canvas.width / 2, centerY = canvas.height / 2;
          const radius = Math.min(canvas.width, canvas.height) * 0.49;
          context.beginPath();
          context.arc(centerX, centerY, radius, 0, Math.PI * 2);
          context.closePath();
          context.clip();
          context.drawImage(image, 0, 0);
          context.restore();
          // Latar putih di belakang emblem agar hasil PDF bersih saat dicetak.
          const cleaned = document.createElement('canvas');
          cleaned.width = canvas.width; cleaned.height = canvas.height;
          const cleanContext = cleaned.getContext('2d');
          cleanContext.fillStyle = '#ffffff';
          cleanContext.fillRect(0, 0, cleaned.width, cleaned.height);
          cleanContext.drawImage(canvas, 0, 0);
          logo = cleaned.toDataURL('image/png');
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      }

      // Header identitas
      if (logo) {
        const props = pdf.getImageProperties(logo);
        const maxW = 25, maxH = 25;
        const scale = Math.min(maxW / props.width, maxH / props.height);
        const logoW = props.width * scale, logoH = props.height * scale;
        pdf.addImage(logo, 'PNG', (pageW - logoW) / 2, y, logoW, logoH);
        y += logoH + 4;
      } else {
        y += 4;
      }

      pdf.setTextColor(...dark);
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(14);
      pdf.text(institution?.name || 'Laporan Keuangan', pageW / 2, y + 2, { align: 'center' });
      y += 8;
      pdf.setFontSize(11); pdf.setTextColor(...green);
      pdf.text('LAPORAN KEUANGAN', pageW / 2, y, { align: 'center' });
      y += 5;
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(92, 105, 96);
      pdf.text('Periode ' + (reportStart ? formatDateId(reportStart) : 'Awal') + ' s.d. ' + (reportEnd ? formatDateId(reportEnd) : 'Akhir'), pageW / 2, y, { align: 'center' });
      y += 4;
      pdf.setDrawColor(...gold); pdf.setLineWidth(0.8);
      pdf.line(margin.left, y, pageW - margin.right, y);
      y += 8;

      // Ringkasan keuangan
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(...dark);
      pdf.text('RINGKASAN KEUANGAN', margin.left, y);
      y += 5;
      const summary = [
        ['Saldo awal periode', money(reportOpeningBalance), [35, 77, 55]],
        ['Total pemasukan', money(reportIncome), [24, 125, 73]],
        ['Total pengeluaran', money(reportExpense), [178, 67, 57]],
        ['Selisih periode', money(reportIncome - reportExpense), [35, 77, 55]],
        ['Saldo akhir', money(reportClosingBalance), [35, 77, 55]]
      ];
      const gapX = 4, gapY = 3, boxW = (contentW - gapX) / 2, boxH = 17;
      summary.forEach((item, idx) => {
        const col = idx % 2, row = Math.floor(idx / 2);
        const x = margin.left + col * (boxW + gapX), yy = y + row * (boxH + gapY);
        pdf.setFillColor(247, 250, 247); pdf.setDrawColor(211, 222, 214); pdf.setLineWidth(0.25);
        pdf.roundedRect(x, yy, boxW, boxH, 1.6, 1.6, 'FD');
        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7.2); pdf.setTextColor(99, 113, 103);
        pdf.text(item[0], x + 3, yy + 5.5);
        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(...item[2]);
        pdf.text(item[1], x + 3, yy + 12.5);
      });
      y += 3 * (boxH + gapY) + 7;

      // Informasi periode dan jumlah transaksi
      pdf.setFillColor(240, 246, 241); pdf.setDrawColor(220, 230, 222);
      pdf.roundedRect(margin.left, y, contentW, 10, 1.2, 1.2, 'FD');
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7.5); pdf.setTextColor(70, 88, 76);
      pdf.text('Jumlah transaksi', margin.left + 3, y + 6.3);
      pdf.setFont('helvetica', 'bold'); pdf.setTextColor(...dark);
      pdf.text(String(reportRows.length) + ' transaksi', pageW - margin.right - 3, y + 6.3, { align: 'right' });
      y += 16;

      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(...dark);
      pdf.text('RINCIAN TRANSAKSI', margin.left, y);
      y += 4;

      const headers = ['Tanggal', 'Jenis', 'Kategori', 'Pemasukan', 'Pengeluaran', 'Metode', 'Catatan'];
      const widths = [19, 20, 27, 29, 29, 18, 40];
      const headerH = 9;
      const drawTableHeader = () => {
        let x = margin.left;
        headers.forEach((h, i) => {
          pdf.setFillColor(231, 239, 233); pdf.setDrawColor(157, 174, 162);
          pdf.rect(x, y, widths[i], headerH, 'FD');
          pdf.setFont('helvetica', 'bold'); pdf.setFontSize(7.1); pdf.setTextColor(...dark);
          const lines = pdf.splitTextToSize(h, widths[i] - 3);
          pdf.text(lines, x + 1.5, y + (lines.length > 1 ? 3.7 : 5.8));
          x += widths[i];
        });
        y += headerH;
      };
      drawTableHeader();

      reportRows.forEach((item, index) => {
        const values = [
          formatDateId(item.transaction_date),
          item.transaction_type === 'income' ? 'Pemasukan' : 'Pengeluaran',
          item.category_name || '-',
          item.transaction_type === 'income' ? money(item.amount) : '—',
          item.transaction_type === 'expense' ? money(item.amount) : '—',
          item.payment_method || '-',
          item.note || '-'
        ];
        const wrapped = values.map((value, i) => pdf.splitTextToSize(String(value), widths[i] - 3));
        const rowH = Math.max(8.5, ...wrapped.map(lines => lines.length * 3.35 + 3.5));
        if (y + rowH > pageH - margin.bottom - 30) {
          pdf.addPage(); y = margin.top;
          pdf.setFont('helvetica', 'bold'); pdf.setFontSize(8); pdf.setTextColor(...dark);
          pdf.text('RINCIAN TRANSAKSI · LANJUTAN', margin.left, y + 2);
          y += 7;
          drawTableHeader();
        }
        let x = margin.left;
        wrapped.forEach((lines, i) => {
          const isIncome = item.transaction_type === 'income';
          const isTypeCell = i === 1;
          if (isTypeCell) {
            pdf.setFillColor(...(isIncome ? [230, 245, 235] : [250, 235, 233]));
          } else {
            pdf.setFillColor(index % 2 === 0 ? 255 : 248, index % 2 === 0 ? 255 : 251, index % 2 === 0 ? 255 : 248);
          }
          pdf.setDrawColor(211, 220, 213); pdf.setLineWidth(0.2);
          pdf.rect(x, y, widths[i], rowH, 'FD');
          pdf.setFont(isTypeCell ? 'helvetica' : 'helvetica', isTypeCell ? 'bold' : 'normal');
          pdf.setFontSize(7.1);
          if (isTypeCell) pdf.setTextColor(...(isIncome ? [25, 116, 67] : [177, 61, 52]));
          else if (i === 3) pdf.setTextColor(24, 115, 69);
          else if (i === 4) pdf.setTextColor(176, 66, 55);
          else pdf.setTextColor(48, 62, 52);
          pdf.text(lines, x + 1.5, y + 4.2);
          x += widths[i];
        });
        y += rowH;
      });

      if (!reportRows.length) {
        pdf.setFont('helvetica', 'italic'); pdf.setFontSize(8); pdf.setTextColor(100, 110, 103);
        pdf.text('Tidak ada transaksi pada periode laporan ini.', margin.left + 2, y + 7);
        y += 13;
      }

      // Area pengesahan disediakan di halaman terakhir agar siap dicetak dan ditandatangani.
      if (y + 29 > pageH - margin.bottom - 4) {
        pdf.addPage(); y = margin.top + 4;
      } else {
        y = Math.max(y + 10, pageH - 61);
      }
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7.5); pdf.setTextColor(83, 96, 86);
      pdf.text('Laporan ini dibuat berdasarkan catatan transaksi lembaga pada periode tersebut.', margin.left, y);
      y += 10;
      const signW = (contentW - 18) / 3;
      ['Disusun oleh', 'Diperiksa oleh', 'Disetujui oleh'].forEach((label, i) => {
        const x = margin.left + i * (signW + 9);
        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7.5); pdf.setTextColor(82, 96, 86);
        pdf.text(label, x + signW / 2, y, { align: 'center' });
        pdf.setDrawColor(165, 178, 168); pdf.line(x + 2, y + 21, x + signW - 2, y + 21);
      });

      const pages = pdf.getNumberOfPages();
      for (let page = 1; page <= pages; page++) {
        pdf.setPage(page);
        pdf.setDrawColor(211, 221, 214); pdf.setLineWidth(0.3);
        pdf.line(margin.left, pageH - 12, pageW - margin.right, pageH - 12);
        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7); pdf.setTextColor(105, 119, 109);
        pdf.text((institution?.code || '') + ' · Laporan Keuangan', margin.left, pageH - 7);
        pdf.text('Halaman ' + page + ' dari ' + pages, pageW - margin.right, pageH - 7, { align: 'right' });
      }

      const filename = 'Laporan-Keuangan-' + (institution?.code || 'lembaga') + '-' + (reportStart || 'awal') + '-sd-' + (reportEnd || 'akhir') + '.pdf';
      if (previewOnly) {
        const pdfUrl = pdf.output('bloburl');
        previewWindow.location.href = pdfUrl;
        setSuccess('Laporan PDF berhasil dibuka.');
      } else {
        pdf.save(filename);
        setSuccess('File PDF laporan keuangan berhasil dibuat dan diunduh.');
      }
    } catch (e) {
      if (previewWindow && !previewWindow.closed) previewWindow.close();
      setError('Gagal membuat PDF: ' + (e?.message || 'Silakan coba kembali.'));
    }
  }

  function exportCsv() {
    const columns = ['Tanggal', 'Jenis', 'Kategori', 'Nominal Pemasukan', 'Nominal Pengeluaran', 'Metode', 'Sumber/Penerima', 'Catatan'];
    const rows = [
      ['LEMBAGA', institution?.name || ''],
      ['PERIODE', (reportStart || '-') + ' s.d. ' + (reportEnd || '-')],
      ['SALDO AWAL PERIODE', reportOpeningBalance],
      ['TOTAL PEMASUKAN', reportIncome],
      ['TOTAL PENGELUARAN', reportExpense],
      ['SELISIH PERIODE', reportIncome - reportExpense],
      ['SALDO AKHIR', reportClosingBalance],
      [],
      columns,
      ...reportRows.map(x => [
        x.transaction_date,
        x.transaction_type === 'income' ? 'Pemasukan' : 'Pengeluaran',
        x.category_name || '',
        x.transaction_type === 'income' ? x.amount : '',
        x.transaction_type === 'expense' ? x.amount : '',
        x.payment_method || '',
        x.source_or_recipient || '',
        x.note || ''
      ])
    ];
    const csv = rows.map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Laporan-Keuangan-${institution?.code || 'lembaga'}-${reportStart || 'awal'}-sd-${reportEnd || 'akhir'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const income = transactions
    .filter(x => x.transaction_type === 'income')
    .reduce((sum, x) => sum + Number(x.amount), 0);

  const expense = transactions
    .filter(x => x.transaction_type === 'expense')
    .reduce((sum, x) => sum + Number(x.amount), 0);
  const dashboardMonth = today().slice(0,7);
  const dashboardMonthTransactions = transactions.filter(x => (x.transaction_date || '').slice(0,7) === dashboardMonth);
  const dashboardMonthIncome = dashboardMonthTransactions.filter(x => x.transaction_type === 'income').reduce((s,x) => s + Number(x.amount || 0),0);
  const dashboardMonthExpense = dashboardMonthTransactions.filter(x => x.transaction_type === 'expense').reduce((s,x) => s + Number(x.amount || 0),0);
  const dashboardRecent = transactions.slice(0,5);
  const dashboardTrend = Array.from({length:Number(dashboardRange)},(_,i) => {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (Number(dashboardRange)-1-i));
    const key = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0');
    const rows = transactions.filter(x => (x.transaction_date || '').slice(0,7) === key);
    return {key,label:d.toLocaleDateString('id-ID',{month:'short',year:'2-digit'}),income:rows.filter(x=>x.transaction_type==='income').reduce((s,x)=>s+Number(x.amount||0),0),expense:rows.filter(x=>x.transaction_type==='expense').reduce((s,x)=>s+Number(x.amount||0),0)};
  });
  const dashboardTrendMax = Math.max(1,...dashboardTrend.flatMap(x=>[x.income,x.expense]));
  const expenseCompareTrend = Array.from({length:Number(expenseCompareRange)},(_,i) => {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth()-(Number(expenseCompareRange)-1-i));
    const key = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
    const rows = transactions.filter(x => x.transaction_type==='expense' && (x.transaction_date||'').slice(0,7)===key);
    return {key,label:d.toLocaleDateString('id-ID',{month:'short',year:'2-digit'}),rows};
  });
  const expenseCompareCategories = Object.values([
    ...categories.filter(x=>x.transaction_type==='expense').map(x=>x.name),
    ...transactions.filter(x=>x.transaction_type==='expense').map(x=>x.category_name||'Tanpa kategori')
  ].reduce((acc,name)=>{
    acc[name]=acc[name]||{name,total:0}; return acc;
  },{})).sort((a,b)=>a.name.localeCompare(b.name,'id'));
  const expenseCategoryTrend = expenseCompareCategories.map(cat=>({
    ...cat,
    values:expenseCompareTrend.map(m=>m.rows.filter(x=>(x.category_name||'Tanpa kategori')===cat.name).reduce((sum,x)=>sum+Number(x.amount||0),0))
  }));
  // Grafik perbandingan pengeluaran difokuskan hanya pada Mukafaah Guru.
  const primaryExpenseCategoryTrend = expenseCategoryTrend.filter(cat =>
    String(cat.name || '').trim().toLocaleLowerCase('id') === 'mukafaah guru'
  );
  const optionalExpenseCategoryTrend = [];
  const displayedExpenseCategoryTrend = showOtherExpenseCategories
    ? [...primaryExpenseCategoryTrend,...optionalExpenseCategoryTrend]
    : primaryExpenseCategoryTrend;
  const expenseCompareMax=Math.max(1,...displayedExpenseCategoryTrend.flatMap(x=>x.values));

  if (loading) {
    return <div className="login-page">Memuat aplikasi...</div>;
  }

  if (session && !workspaceConfirmed) {
    return (
      <div className="workspace-page">
        <section className="workspace-panel">
          <img className="workspace-logo" src="/finance-mark-approved.png" alt="Logo MQKU dan Al-Haqq" />
          <p className="workspace-eyebrow">RUANG KERJA KEUANGAN</p>
          <h1>Pilih Lembaga</h1>
          <p className="workspace-intro">Pilih lembaga yang akan Anda kelola. Setelah masuk, ruang kerja akan terkunci agar transaksi tidak salah lembaga.</p>
          {error && <p className="error">{error}</p>}
          {institutionsLoading ? <p className="workspace-loading">Memuat daftar lembaga...</p> : (
            <div className="workspace-options">
              {institutions.map(item => {
                const haq = item.code === 'L002';
                return (
                  <button type="button" className={'workspace-choice ' + (haq ? 'workspace-haq' : 'workspace-mqku')} key={item.id} onClick={() => chooseWorkspace(item.id)}>
                    <span className="workspace-choice-logo"><img src={haq ? "/logo-alhaqq.jpg" : mqkuLogoData} alt={haq ? "Logo LTTQ Al Haqq Berau" : "Logo Markaz Quran Khairu Ummah"} /></span>
                    <span className="workspace-choice-copy">
                      <strong>{haq ? 'LTTQ AL-HAQQ BERAU' : 'MARKAZ QURAN KHAIRU UMMAH'}</strong>
                      <small>{haq ? 'AL-HAQQ' : 'MQKU'} · Ruang kerja terpisah</small>
                    </span>
                    <span className="workspace-choice-arrow">›</span>
                  </button>
                );
              })}
              {!institutions.length && <p className="workspace-loading">Belum ada lembaga aktif yang dapat dipilih.</p>}
            </div>
          )}
          <button type="button" className="workspace-logout" onClick={logout}><LogOut size={16} /> Keluar dari akun</button>
        </section>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="login-page">
        <form className="login-card" onSubmit={login} autoComplete="off">
          <div className="login-brand"><img src="/finance-mark-approved.png" alt="Logo MQKU dan LTTQ Al-Haqq Berau" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = "/finance-mark-approved.png"; }} /></div>
          <div className="login-heading">
            <h1>MQKU – AL HAQQ</h1>
            <h2>FINANCE</h2>
            <p>Sistem Keuangan Terpadu</p>
          </div>

          <label>Email Admin</label>
          <div className="login-input">
            <Mail size={20} />
            <input
              type="email"
              autoComplete="off"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email admin"
              required
            />
          </div>

          <label>Password</label>
          <div className="login-input">
            <Lock size={20} />
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password"
              required
            />
          </div>

          {error && <p className="error">{error}</p>}

          <button className="login-button" disabled={busy}>
            {busy ? 'Memproses...' : 'Masuk ke Aplikasi'}
          </button>
          <small>MQKU – Al Haqq Finance © 2026</small>
        </form>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-brand">
          <img src="/finance-mark-approved.png" alt="Logo resmi gabungan MQKU dan LTTQ Al-Haqq Berau" />
          <div><strong>MQKU – AL HAQQ FINANCE</strong><small>SISTEM KEUANGAN TERPADU</small></div>
        </div>
        <div className="header-actions">
          <button type="button" className="workspace-switch-button" onClick={openWorkspaceSwitch}>
            <Building2 size={17} /> Ganti lembaga
          </button>
          <button onClick={logout}>
            <LogOut size={18} /> Keluar
          </button>
        </div>
      </header>

      <main className="content">
        <section className="welcome">
          <h2>Dashboard Keuangan</h2>
          <p>Selamat datang, {session.user.email}</p>
        </section>

        {error && <p className="error">{error}</p>}
        {success && <p className="notice">{success}</p>}

        {institution && (
          <>
            <section className="finance-heading institution-identity">
              <div className="institution-identity-main"><img src={institution.code === "L002" ? "/logo-alhaqq.jpg" : mqkuLogoData} alt={institution.code === "L002" ? "Logo LTTQ Al Haqq Berau" : "Logo Markaz Quran Khairu Ummah"} /><h3>{institution.name}</h3></div>
              <button type="button" onClick={refreshAll} disabled={refreshing}>
                <RefreshCw size={17} className={refreshing ? 'spin' : ''} /> {refreshing ? 'Memuat...' : 'Muat ulang'}
              </button>
            </section>

            <nav className="page-tabs">
              <button className={activePage === 'dashboard' ? 'active' : ''} onClick={() => setActivePage('dashboard')}><LayoutDashboard size={19} strokeWidth={2.2} /><span>Dashboard</span></button>
              <button className={activePage === 'transactions' ? 'active' : ''} onClick={() => setActivePage('transactions')}><ArrowLeftRight size={19} strokeWidth={2.2} /><span>Transaksi</span></button>
              <button className={activePage === 'analysis' ? 'active' : ''} onClick={() => setActivePage('analysis')}><BarChart3 size={19} strokeWidth={2.2} /><span>Analisis</span></button>
              <button className={activePage === 'reports' ? 'active' : ''} onClick={() => setActivePage('reports')}><FileText size={19} strokeWidth={2.2} /><span>Laporan</span></button>
              <button className={activePage === 'mukafaah' ? 'active' : ''} onClick={() => { setActivePage('mukafaah'); loadMukafaah(); }}><Wallet size={19} strokeWidth={2.2} /><span>Mukafaah</span></button>
            </nav>

            
            {activePage === 'dashboard' && <>
            <section className="opening-balance-card">
              <div>
                <h3>Saldo Awal Lembaga</h3>
                <p>Masukkan saldo yang tersedia sebelum pencatatan transaksi di aplikasi.</p>
                <strong>{money(institution.opening_balance || 0)}</strong>
              </div>
              <form onSubmit={saveOpeningBalance}>
                <label>Atur saldo awal (Rp)</label>
                <input type="text" inputMode="numeric" value={formatRupiahInput(openingBalanceInput)} onChange={e => setOpeningBalanceInput(rupiahDigits(e.target.value))} placeholder="Contoh: 9.000.000" required />
                <button type="submit" className="primary-action" disabled={openingBalanceBusy}>{openingBalanceBusy ? 'Menyimpan...' : 'Simpan saldo awal'}</button>
              </form>
            </section>

            <section className="finance-grid">
              <div className="finance-card income">
                <ArrowUpCircle size={25} />
                <span>Total Pemasukan</span>
                <strong>{money(income)}</strong>
              </div>

              <div className="finance-card expense">
                <ArrowDownCircle size={25} />
                <span>Total Pengeluaran</span>
                <strong>{money(expense)}</strong>
              </div>

              <div className="finance-card balance">
                <Wallet size={25} />
                <span>Saldo Berjalan</span>
                <strong>{money(Number(institution.opening_balance || 0) + income - expense)}</strong>
                <small>Saldo awal + pemasukan − pengeluaran</small>
              </div>
            </section>

            <section className="dashboard-month-summary">
              <div className="dashboard-section-title"><div><h3>Ringkasan Bulan Ini</h3><p>{new Date().toLocaleDateString('id-ID',{month:'long',year:'numeric'})}</p></div><span className={dashboardMonthIncome-dashboardMonthExpense>=0?'positive-pill':'negative-pill'}>{dashboardMonthIncome-dashboardMonthExpense>=0?'Surplus':'Defisit'}</span></div>
              <div className="dashboard-month-grid">
                <article><span>Pemasukan bulan ini</span><strong className="amount-income">{money(dashboardMonthIncome)}</strong></article>
                <article><span>Pengeluaran bulan ini</span><strong className="amount-expense">{money(dashboardMonthExpense)}</strong></article>
                <article><span>Selisih bulan ini</span><strong>{money(dashboardMonthIncome-dashboardMonthExpense)}</strong></article>
              </div>
            </section>

            <section className="dashboard-trend-panel">
              <div className="dashboard-section-title"><div><h3>Tren Keuangan</h3><p>Perbandingan pemasukan dan pengeluaran</p></div><SoftSelect value={dashboardRange} onChange={setDashboardRange} options={[{value:'3',label:'3 bulan'},{value:'6',label:'6 bulan'},{value:'12',label:'12 bulan'}]} /></div>
              <div className="dashboard-legend"><span><i className="legend-income"/> Pemasukan</span><span><i className="legend-expense"/> Pengeluaran</span></div>
              <div className="dashboard-chart">
                {dashboardTrend.map(m => <div className="dashboard-chart-month" key={m.key}>
                  <div className="dashboard-chart-values"><span>{money(m.income)}</span><span>{money(m.expense)}</span></div>
                  <div className="dashboard-chart-columns">
                    <div className="dashboard-chart-column income-column" style={{height:Math.max(m.income > 0 ? 5 : 0,m.income/dashboardTrendMax*150)+'px'}} title={'Pemasukan '+money(m.income)} />
                    <div className="dashboard-chart-column expense-column" style={{height:Math.max(m.expense > 0 ? 5 : 0,m.expense/dashboardTrendMax*150)+'px'}} title={'Pengeluaran '+money(m.expense)} />
                  </div>
                  <strong>{m.label}</strong>
                </div>)}
              </div>
            </section>

            <section className="dashboard-recent-panel">
              <div className="dashboard-section-title"><div><h3>Transaksi Terbaru</h3><p>Lima transaksi terakhir</p></div><button type="button" onClick={()=>setActivePage('transactions')}>Lihat semua</button></div>
              {dashboardRecent.length ? dashboardRecent.map(x=><article className="dashboard-recent-row" key={x.id}><div><strong>{x.category_name}</strong><small>{formatDateId(x.transaction_date)} · {x.payment_method || '-'}</small>{x.source_or_recipient && <small>{x.source_or_recipient}</small>}</div><strong className={x.transaction_type==='income'?'amount-income':'amount-expense'}>{x.transaction_type==='income'?'+':'-'}{money(x.amount)}</strong></article>) : <p className="muted">Belum ada transaksi tercatat.</p>}
            </section>

            </>}
            {activePage === 'transactions' && (
              <>
                <section className="transaction-section">
              <div className="section-heading">
                <div>
                  <h3>Transaksi Keuangan</h3>
                  <p>Catat pemasukan dan pengeluaran lembaga</p>
                </div>
                <button onClick={() => {
                  setError('');
                  setSuccess('');
                  setEditingTransactionId('');
                  setSalesCategoryGroup('');
                  setForm({transaction_date:today(),transaction_type:'income',category_id:'',amount:'',payment_method:'Tunai',source_or_recipient:'',note:''});
                  setShowForm(true);
                }}>
                  <PlusCircle size={18} /> Tambah
                </button>
              </div>

              {showForm && (
                <form className="transaction-form" onSubmit={saveTransaction}>
                  <div className="form-heading">
                    <h3>{editingTransactionId ? 'Edit Transaksi' : 'Tambah Transaksi'}</h3>
                    <button type="button" onClick={cancelTransactionEdit}>
                      <X size={20} />
                    </button>
                  </div>

                  <label>Jenis Transaksi</label>
                  <SoftSelect value={form.transaction_type} onChange={v => changeForm('transaction_type',v)} options={[{value:'income',label:'Pemasukan'},{value:'expense',label:'Pengeluaran'}]} />

                  <label>Tanggal Transaksi</label>
                  <input
                    type="date"
                    value={form.transaction_date}
                    onChange={e => changeForm('transaction_date', e.target.value)}
                    required
                  />

                  <label>Kategori</label>
                  {isAlHaqqSalesForm ? <>
                    <SoftSelect
                      value={salesCategoryGroup === 'module' ? 'sales-group:module' : salesCategoryGroup === 'mushaf' ? 'sales-group:mushaf' : form.category_id}
                      onChange={v => {
                        if (v === 'sales-group:module') { setSalesCategoryGroup('module'); changeForm('category_id',''); }
                        else if (v === 'sales-group:mushaf') { setSalesCategoryGroup('mushaf'); changeForm('category_id',''); }
                        else { setSalesCategoryGroup(''); changeForm('category_id',v); }
                      }}
                      placeholder="Pilih kategori pemasukan" required
                      options={salesGroupOptions}
                    />
                    {salesCategoryGroup && <SoftSelect
                      value={form.category_id}
                      onChange={v => changeForm('category_id',v)}
                      placeholder={salesCategoryGroup === 'module' ? 'Pilih jenis modul' : 'Pilih jenis mushaf'}
                      required
                      options={salesDetailCategories.map(x=>({value:x.id,label:x.name.replace(salesCategoryGroup === 'module' ? 'Modul - ' : 'Mushaf - ','')}))}
                    />}
                  </> : <SoftSelect value={form.category_id} onChange={v => changeForm('category_id',v)} placeholder="Pilih kategori" required options={availableCategories.map(x => ({value:x.id,label:x.name}))} />}

                  <label>Nominal (Rp)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatRupiahInput(form.amount)}
                    onChange={e => changeForm('amount', rupiahDigits(e.target.value))}
                    placeholder="Contoh: 500.000"
                    required
                  />

                  <label>Metode Pembayaran</label>
                  <SoftSelect value={form.payment_method} onChange={v => changeForm('payment_method',v)} options={[{value:'Tunai',label:'Tunai'},{value:'Transfer',label:'Transfer'}]} />

                  <label>Sumber / Penerima Dana</label>
                  <input
                    value={form.source_or_recipient}
                    onChange={e => changeForm('source_or_recipient', e.target.value)}
                    placeholder="Nama sumber atau penerima"
                  />

                  <label>Catatan</label>
                  <textarea
                    rows="3"
                    value={form.note}
                    onChange={e => changeForm('note', e.target.value)}
                    placeholder="Keterangan tambahan"
                  />

                  <button type="submit" disabled={busy}>
                    <Save size={18} />
                    {busy ? (editingTransactionId ? 'Menyimpan perubahan...' : 'Menyimpan...') : (editingTransactionId ? 'Simpan Perubahan' : 'Simpan Transaksi')}
                  </button>
                </form>
              )}

              <div className="transaction-list">
                <div className="section-heading transaction-history-heading">
                  <div><h3><Receipt size={20} /> Riwayat Transaksi</h3><p>Menampilkan transaksi pada bulan yang dipilih.</p></div>
                  <SoftMonthPicker value={transactionListMonth} onChange={setTransactionListMonth} />
                </div>
                {(() => {
                  const visibleTransactions = transactions.filter(x => (x.transaction_date || '').slice(0,7) === transactionListMonth);
                  return visibleTransactions.length ? (
                  visibleTransactions.map(x => (
                    <article className="transaction-item" key={x.id}>
                      <div>
                        <strong>{x.category_name}</strong>
                        <small>
                          {formatDateId(x.transaction_date)}
                          {' · '}{x.payment_method}
                        </small>
                        {x.source_or_recipient && <small>{x.source_or_recipient}</small>}
                        {x.note && <small>{x.note}</small>}
                      </div>
                      <strong className={
                        x.transaction_type === 'income'
                          ? 'amount-income'
                          : 'amount-expense'
                      }>
                        {x.transaction_type === 'income' ? '+' : '-'}
                        {money(x.amount)}
                      </strong>
                      <div className="transaction-item-actions">
                        <button type="button" className="secondary-action" onClick={() => startEditTransaction(x)} disabled={busy}>Edit</button>
                      </div>
                    </article>
                  ))
                  ) : <p>Belum ada transaksi pada bulan {new Date(transactionListMonth+'-01T00:00:00').toLocaleDateString('id-ID',{month:'long',year:'numeric'})}. Pilih bulan lain untuk melihat riwayat sebelumnya.</p>;
                })()}
              </div>
            </section>
              </>
            )}
            {activePage === 'analysis' && (
              <section className="report-panel">
                <div className="report-title"><div><h3>Analisis Pengeluaran</h3><p>Perbandingan dan rincian transaksi per bulan</p></div>
                  <SoftMonthPicker value={selectedMonth} onChange={setSelectedMonth} />
                </div>
                <div className="analysis-grid">
                  <article><span>Pemasukan bulan ini</span><strong>{money(monthIncome)}</strong></article>
                  <article><span>Pengeluaran bulan ini</span><strong>{money(monthExpense)}</strong></article>
                  <article><span>Pengeluaran bulan lalu</span><strong>{money(previousExpense)}</strong></article>
                </div>
                <div className="comparison-note">
                  {expenseChange > 0 ? 'Pengeluaran naik ' : expenseChange < 0 ? 'Pengeluaran turun ' : 'Pengeluaran tetap '}
                  <strong>{money(Math.abs(expenseChange))}</strong> dibanding bulan sebelumnya ({previousMonth}).
                </div>
                <h4>Perbandingan kategori bulan ke bulan</h4>
                <p className="muted">Kategori yang sama dibandingkan antara ${previousMonth} dan ${selectedMonth}, dipisahkan antara pemasukan dan pengeluaran.</p>
                {monthlyComparison.length ? (
                  <div className="comparison-table-wrap">
                    <table className="comparison-table">
                      <thead><tr><th>Jenis</th><th>Kategori</th><th>Bulan lalu</th><th>Bulan dipilih</th><th>Selisih</th></tr></thead>
                      <tbody>
                        {monthlyComparison.map(item => {
                          const delta = item.current - item.previous;
                          return <tr key={item.type + item.name}>
                            <td>{item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</td>
                            <td>{item.name}</td>
                            <td>{money(item.previous)}</td>
                            <td>{money(item.current)}</td>
                            <td className={delta > 0 ? 'amount-income' : delta < 0 ? 'amount-expense' : ''}>{delta > 0 ? '+' : delta < 0 ? '-' : ''}{money(Math.abs(delta))}</td>
                          </tr>;
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : <p className="muted">Belum ada data pada kedua bulan yang dibandingkan.</p>}
                <h4>Perbandingan kategori tahunan</h4>
                <p className="muted">Perbandingan kategori yang sama antara tahun ${previousYear} dan ${selectedYear}.</p>
                {yearlyComparison.length ? (
                  <div className="comparison-table-wrap">
                    <table className="comparison-table">
                      <thead><tr><th>Jenis</th><th>Kategori</th><th>${previousYear}</th><th>${selectedYear}</th><th>Selisih</th></tr></thead>
                      <tbody>
                        {yearlyComparison.map(item => {
                          const delta = item.current - item.previous;
                          return <tr key={item.type + item.name}>
                            <td>{item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</td>
                            <td>{item.name}</td>
                            <td>{money(item.previous)}</td>
                            <td>{money(item.current)}</td>
                            <td className={delta > 0 ? 'amount-income' : delta < 0 ? 'amount-expense' : ''}>{delta > 0 ? '+' : delta < 0 ? '-' : ''}{money(Math.abs(delta))}</td>
                          </tr>;
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : <p className="muted">Belum ada data pada kedua tahun yang dibandingkan.</p>}
                <div className="expense-history-panel">
                  <div className="expense-export-actions">
                    <button type="button" className="primary-action" onClick={exportExpenseComparisonCsv}>Unduh Excel / CSV</button>
                    <button type="button" className="secondary-action" onClick={printExpenseComparison}>Cetak / Simpan PDF</button>
                  </div>
                  <div className="report-title"><div><h4>Perbandingan Pengeluaran per Kategori</h4><p className="muted">Perbandingan total Mukafaah Guru setiap bulan.</p></div>
                    <SoftSelect value={expenseCompareRange} onChange={setExpenseCompareRange} options={[{value:'6',label:'6 bulan'},{value:'12',label:'1 tahun'}]} />
                  </div>
                  {primaryExpenseCategoryTrend.length ? <div className="expense-history-list">
                    {primaryExpenseCategoryTrend.map(cat=><div className="expense-history-item" key={cat.name}>
                      <div className="expense-history-heading"><strong>{cat.name}</strong><strong>{money(cat.values.reduce((a,b)=>a+b,0))}</strong></div>
                      <div className="expense-history-bars" style={{gridTemplateColumns:`repeat(${expenseCompareTrend.length},minmax(0,1fr))`}}>{cat.values.map((v,i)=><div className="expense-history-month" key={expenseCompareTrend[i].key}>
                        <div className="expense-history-track"><i style={{height:(v/expenseCompareMax*76)+'px'}} /></div><small>{expenseCompareTrend[i].label}</small><small>{v?money(v):'–'}</small>
                      </div>)}</div>
                    </div>)}
                  </div> : <p className="muted">Belum ada data pengeluaran utama untuk dibandingkan.</p>}
                  {optionalExpenseCategoryTrend.length > 0 && <div className="optional-expense-categories">
                    <button type="button" className="secondary-action" onClick={()=>setShowOtherExpenseCategories(v=>!v)}>
                      {showOtherExpenseCategories ? 'Sembunyikan kategori lainnya' : 'Tampilkan kategori lainnya ('+optionalExpenseCategoryTrend.length+')'}
                    </button>
                    {showOtherExpenseCategories && <div className="expense-history-list">
                      {optionalExpenseCategoryTrend.map(cat=><div className="expense-history-item" key={cat.name}>
                        <div className="expense-history-heading"><strong>{cat.name}</strong><strong>{money(cat.values.reduce((a,b)=>a+b,0))}</strong></div>
                        <div className="expense-history-bars" style={{gridTemplateColumns:`repeat(${expenseCompareTrend.length},minmax(0,1fr))`}}>{cat.values.map((v,i)=><div className="expense-history-month" key={expenseCompareTrend[i].key}>
                          <div className="expense-history-track"><i style={{height:(v/expenseCompareMax*76)+'px'}} /></div><small>{expenseCompareTrend[i].label}</small><small>{v?money(v):'–'}</small>
                        </div>)}</div>
                      </div>)}
                    </div>}
                  </div>}
                </div>
                <h4>Rincian pengeluaran bulan dipilih</h4>
                {expenseGroups.length ? expenseGroups.map(item => (
                  <div className="bar-row" key={item.name}>
                    <div><span>{item.name}</span><strong>{money(item.amount)}</strong></div>
                    <div className="bar-track"><div className="bar-fill" style={{ width: `${item.amount / maxExpenseCategory * 100}%` }} /></div>
                  </div>
                )) : <p className="muted">Belum ada pengeluaran pada bulan ini.</p>}
              </section>
            )}

            {activePage === 'mukafaah' && (
              <section className="report-panel mukafaah-panel">
                <h3>Mukafaah Guru</h3>
                <p>Penghitungan per guru, per kelas, dan pertemuan untuk {institution.name}.</p>
                <div className="report-range">
                  <label>Bulan perhitungan<SoftMonthPicker value={mukafaahMonth} onChange={setMukafaahMonth} /></label>
                </div>
                <div className="analysis-grid">
                  <article><span>Jumlah guru</span><strong>{teachers.filter(x => x.active).length}</strong></article>
                  <article><span>Jumlah pertemuan</span><strong>{teacherMukafaah.reduce((n, t) => n + t.sessions, 0)}</strong></article>
                  <article><span>Total estimasi mukafaah</span><strong>{money(teacherMukafaah.reduce((n, t) => n + t.total, 0))}</strong></article>
                </div>
                <h4>Tambah guru</h4>
                <form className="category-form" onSubmit={saveTeacher}>
                  <label>Nama guru<input value={teacherName} onChange={e => setTeacherName(e.target.value)} placeholder="Nama lengkap guru" required /></label>
                  <label>Nomor HP (opsional)<input value={teacherPhone} onChange={e => setTeacherPhone(e.target.value)} placeholder="08..." /></label>
                  <button className="primary-action" disabled={mukafaahBusy}>Simpan guru</button>
                </form>
                <h4>Daftar dan pengaturan guru</h4>
                {teachers.length ? teachers.map(t => <div className="teacher-admin-row" key={t.id}>
                  <div><strong>{t.name}</strong><small className={t.active ? 'teacher-status-active' : 'teacher-status-inactive'}>{t.active ? (t.note && !['Cuti','Off'].includes(t.note.trim()) ? 'Aktif · ' + t.note : 'Aktif') : (t.note || 'Nonaktif')}</small></div>
                  <div className="teacher-admin-actions"><button type="button" onClick={() => editTeacherName(t)} disabled={mukafaahBusy}>Edit nama</button><button type="button" onClick={() => editTeacherPhone(t)} disabled={mukafaahBusy}>Nomor WA</button><button type="button" onClick={() => setTeacherStatus(t,!t.active)} disabled={mukafaahBusy}>{t.active ? 'Off / Cuti' : 'Aktifkan'}</button></div>
                </div>) : <p className="muted">Belum ada guru.</p>}
                <h4>Tambah penugasan kelas</h4>
                <form className="category-form" onSubmit={saveAssignment}>
                  <label>Guru<SoftSelect value={assignmentTeacher} onChange={setAssignmentTeacher} placeholder="Pilih guru" required options={teachers.filter(t => t.active).map(t => ({value:t.id,label:t.name}))} /></label>
                  <label>Jenis kelas<SoftSelect value={assignmentType} onChange={type => { setAssignmentType(type); const level = type === 'regular' ? '' : (type === 'semi_private' ? 'Semi Privat' : 'Nonreguler'); setAssignmentLevel(level); setAssignmentRate(''); }} options={[{value:'regular',label:'📚 Reguler'},{value:'non_regular',label:'✨ Nonreguler'},{value:'semi_private',label:'👥 Semi privat'}]} /></label>
                  <label>Level kelas<SoftSelect value={assignmentLevel} onChange={v => { setAssignmentLevel(v); const duration = !isAlHaqq && v === 'Tahfizh' ? '90' : assignmentDuration; if (!isAlHaqq && v === 'Tahfizh') setAssignmentDuration('90'); updateAssignmentRate(v, assignmentType, duration); }} placeholder="Pilih level" required options={(assignmentType === 'regular' ? levelOptions : [assignmentLevel]).map(x => ({value:x,label:x}))} /></label>
                  <label>Durasi<SoftSelect value={assignmentDuration} onChange={v => { setAssignmentDuration(v); updateAssignmentRate(assignmentLevel, assignmentType, v); }} options={[{value:'30',label:'30 menit'},{value:'60',label:'60 menit'},{value:'90',label:'90 menit'},{value:'120',label:'120 menit'}]} /></label>
                   {!isAlHaqq && <label>Waktu kelas<SoftSelect value={assignmentScheduleType} onChange={setAssignmentScheduleType} placeholder="Pilih Weekday atau Weekend" required options={[{value:'Weekday Senin-Kamis',label:'Weekday (Senin–Kamis)'},{value:'Weekday Selasa-Kamis',label:'Weekday (Selasa–Kamis)'},{value:'Weekend Jumat-Ahad',label:'Weekend (Jumat–Ahad)'}]} /></label>}
                  <label>Nominal per pertemuan (Rp)<input type="text" inputMode="numeric" value={formatRupiahInput(assignmentRate)} onChange={e => setAssignmentRate(rupiahDigits(e.target.value))} placeholder={assignmentType === 'regular' ? 'Otomatis sesuai level dan durasi' : 'Masukkan nominal kesepakatan'} required /></label>
                  <p className="muted">{isAlHaqq ? 'Al Haqq reguler: 30 menit Rp25.000; 60 menit Rp50.000; 90 menit Rp75.000; 120 menit Rp100.000.' : 'MQKU: Iqro/Pra Quran/Qiroatul Quran/Pra Tahfizh Rp50.000; Tahfizh 90 menit Rp70.000; 120 menit Rp93.000.'} Nonreguler/semi privat: Rp50.000–Rp150.000.</p>
                  <button className="primary-action" disabled={mukafaahBusy}>{editingAssignmentId ? 'Simpan perubahan penugasan' : 'Simpan penugasan'}</button>
                  {editingAssignmentId && <button type="button" className="secondary-action" onClick={() => { setEditingAssignmentId(''); setAssignmentRate(''); setAssignmentLevel(''); setAssignmentScheduleType(''); }}>Batal edit</button>}
                </form>
                <h4>Daftar penugasan kelas</h4>
                <p className="muted">Pilih nama guru untuk melihat seluruh level kelas yang diajar.</p>
                <div className="assignment-accordion">
                  {teachers.map(t => {
                    const ownAssignments = assignments.filter(a => a.teacher_id === t.id);
                    if (!ownAssignments.length) return null;
                    const expanded = expandedAssignmentTeacher === t.id;
                    return <section className="assignment-teacher-group" key={t.id}>
                      <button type="button" className="assignment-teacher-toggle" onClick={() => setExpandedAssignmentTeacher(expanded ? '' : t.id)}>
                        <span><strong>{t.name}</strong><small>{ownAssignments.filter(a => a.active).length} kelas aktif · {ownAssignments.length} penugasan</small></span>
                        <span className="assignment-chevron">{expanded ? '−' : '+'}</span>
                      </button>
                      {expanded && <div className="assignment-teacher-details">
                        {ownAssignments.map(a => <div className="teacher-admin-row" key={a.id}>
                          <div><strong><span className="class-type-icon">{classVisual(a.class_level,a.class_type).icon}</span> {a.class_level}</strong><small>{classVisual(a.class_level,a.class_type).label} · {a.duration_minutes || '-'} menit{!isAlHaqq ? ' · ' + (a.schedule_type || 'Waktu belum diatur') : ''} · {money(a.rate_amount)} / pertemuan · {a.active ? 'Aktif' : 'Nonaktif'}</small></div>
                          <div className="teacher-admin-actions">{!isAlHaqq && <SoftSelect value={a.schedule_type || ''} onChange={v => saveAssignmentSchedule(a,v)} placeholder="Weekday / Weekend" options={[{value:'Weekday Senin-Kamis',label:'Weekday (Senin–Kamis)'},{value:'Weekday Selasa-Kamis',label:'Weekday (Selasa–Kamis)'},{value:'Weekend Jumat-Ahad',label:'Weekend (Jumat–Ahad)'}]} />} {!teacherSessions.some(x => x.assignment_id === a.id) && a.active && <button type="button" onClick={() => startEditAssignment(a)} disabled={mukafaahBusy}>Edit</button>}<button type="button" onClick={() => removeAssignment(a)} disabled={mukafaahBusy}>{a.active ? 'Hapus / Off' : 'Hapus'}</button></div>
                        </div>)}
                      </div>}
                    </section>;
                  })}
                </div>
                <h4>Guru pengganti · Alihkan honor 100%</h4>
                <p className="muted">Pertemuan yang dialihkan akan dikeluarkan dari rekap guru utama dan dihitung penuh untuk guru pengganti. Guru pengganti otomatis mendapat penugasan dengan tarif dan durasi kelas asal.</p>
                <form className="category-form" onSubmit={saveTeacherSubstitution}>
                  <label>Kelas / guru utama<SoftSelect value={subOriginalAssignment} onChange={setSubOriginalAssignment} placeholder="Pilih kelas dan guru utama" required groups={assignments.filter(a => a.active).map(a => ({label:teachers.find(t=>t.id===a.teacher_id)?.name || 'Guru',options:[{value:a.id,label:classVisual(a.class_level,a.class_type).icon+' '+a.class_level+' · '+(a.duration_minutes||'-')+' menit'}]}))} /></label>
                  <label>Guru pengganti<SoftSelect value={subTeacher} onChange={setSubTeacher} placeholder="Pilih guru pengganti" required options={teachers.filter(t=>t.active && t.id !== assignments.find(a=>a.id===subOriginalAssignment)?.teacher_id).map(t=>({value:t.id,label:t.name}))} /></label>
                  {isAlHaqq ? <div className="date-entry-list"><strong>Tanggal pertemuan yang digantikan</strong>{subDates.map((date,index)=><div className="date-entry-row" key={index}><input type="date" aria-label={'Tanggal penggantian '+(index+1)} value={date} onChange={e=>setSubDates(old=>old.map((v,i)=>i===index?e.target.value:v))} required/><button type="button" onClick={()=>setSubDates(old=>old.length>1?old.filter((_,i)=>i!==index):[''])} disabled={subDates.length===1}>Hapus</button></div>)}<button type="button" className="secondary-action" onClick={()=>setSubDates(old=>[...old,today()])}>+ Tambah tanggal</button></div> : <><label>Bulan pertemuan<SoftMonthPicker value={subMonth} onChange={setSubMonth}/></label><label>Jumlah pertemuan dialihkan<input type="number" min="1" max="100" value={subCount} onChange={e=>setSubCount(e.target.value)} required/></label></>}
                  <label>Alasan pergantian<SoftSelect value={subReason} onChange={setSubReason} options={['Sakit','Cuti / izin','Urusan keluarga','Tugas lain','Lainnya'].map(x=>({value:x,label:x}))}/></label>
                  <button className="primary-action" disabled={mukafaahBusy}>{mukafaahBusy?'Memproses...':'Simpan penggantian & alihkan honor'}</button>
                </form>
                <h4>Riwayat guru pengganti · {formatPeriodMonth(mukafaahMonth)}</h4>
                {teacherSubstitutions.filter(x=>x.period_month===mukafaahMonth+'-01').length ? teacherSubstitutions.filter(x=>x.period_month===mukafaahMonth+'-01').map(x=>{const oa=assignments.find(a=>a.id===x.original_assignment_id);const ra=assignments.find(a=>a.id===x.substitute_assignment_id);return <div className="teacher-summary" key={x.id}><div className="teacher-summary-head"><strong>{teachers.find(t=>t.id===oa?.teacher_id)?.name||'Guru utama'} → {teachers.find(t=>t.id===ra?.teacher_id)?.name||'Guru pengganti'}</strong><strong>{x.sessions_count} pertemuan</strong></div><small>{oa?.class_level||'Kelas'} · {x.reason} · Honor dialihkan 100%</small><small>{(x.session_dates||[]).map(formatDateId).join(', ')}</small></div>}) : <p className="muted">Belum ada pergantian pada periode ini.</p>}
                <h4>Catat pertemuan terlaksana</h4>
                <form className="category-form" onSubmit={saveTeacherSession}>
                  <label>Penugasan guru<SoftSelect value={sessionAssignment} onChange={setSessionAssignment} placeholder="Pilih nama guru, lalu kelas" required groups={teachers.filter(t => t.active && activeAssignments.some(a => a.teacher_id === t.id)).map(t => ({label:t.name,options:activeAssignments.filter(a => a.teacher_id === t.id).map(a => ({value:a.id,label:classVisual(a.class_level,a.class_type).icon + ' ' + a.class_level + ' (' + (a.duration_minutes || '-') + ' menit)' + (a.schedule_type ? ' · ' + a.schedule_type : '')}))}))} /></label>
                  {isAlHaqq ? <>
                    <div className="date-entry-list"><strong>Daftar tanggal pertemuan</strong>
                      {sessionDates.map((date, index) => <div className="date-entry-row" key={index}><input aria-label={'Tanggal pertemuan ' + (index + 1)} type="date" value={date} onChange={e => setSessionDates(old => old.map((v,i) => i === index ? e.target.value : v))} required /><button type="button" onClick={() => setSessionDates(old => old.length > 1 ? old.filter((_,i) => i !== index) : [''])} disabled={sessionDates.length === 1}>Hapus</button></div>)}
                      <button type="button" className="secondary-action" onClick={() => setSessionDates(old => [...old, today()])}>+ Tambah tanggal</button>
                    </div>
                  </> : <>
                    <label>Bulan rekap<SoftMonthPicker value={sessionMonth} onChange={setSessionMonth} /></label>
                    <label>Jumlah pertemuan dalam bulan tersebut<input type="number" min="1" max="100" step="1" value={sessionCount} onChange={e => setSessionCount(e.target.value)} placeholder="Contoh: 10 atau 15" required /></label>
                  </>}
                  <div className="mukafaah-session-settings">
                    <label>Metode pembayaran mukafaah<SoftSelect value={mukafaahPaymentMethod} onChange={setMukafaahPaymentMethod} options={[{value:'Tunai',label:'Tunai'},{value:'Transfer',label:'Transfer'}]} /></label>
                    <label>Pilih periode mengajar<SoftMonthPicker value={mukafaahMonth} onChange={setMukafaahMonth} /></label>
                  </div>
                  <button className="primary-action" disabled={mukafaahBusy}>{isAlHaqq ? 'Simpan semua tanggal' : 'Simpan rekap bulanan'}</button>
                </form>
                <h4>Rekap mukafaah · Periode mengajar {formatPeriodMonth(mukafaahMonth)}</h4>
                <div className="teacher-summary collective-payment-panel">
                  <div className="teacher-summary-head"><strong>Total mukafaah seluruh guru</strong><strong>{money(teacherMukafaah.reduce((sum,t) => sum + t.total,0))}</strong></div>
                  <small>Guru yang sudah lunas akan dilewati. Pembayaran semua guru yang belum lunas dibuat sebagai satu transaksi pengeluaran.</small>
                  <button type="button" className="primary-action" disabled={mukafaahBusy || !teacherMukafaah.some(t => t.total > 0 && !teacherPayments.some(p => p.teacher_id === t.id && p.period_month === mukafaahMonth + '-01' && p.status === 'paid'))} onClick={payAllTeacherMukafaah}>{mukafaahBusy ? 'Memproses...' : 'Bayar Semua Guru · 1 Transaksi'}</button>
                </div>
                <button type="button" className="secondary-action print-summary-button" onClick={printMukafaahSummary}>Cetak lembar rekap mukafaah</button>
                {teacherMukafaah.length ? teacherMukafaah.map(t => (
                  <div className="teacher-summary" key={t.id}>
                    <div className="teacher-summary-head"><strong>{t.name}</strong><strong>{money(t.total)}</strong></div><small className="teacher-recap-date">Periode mengajar: {formatPeriodMonth(mukafaahMonth)} · Tanggal pembayaran: {formatDateId(teacherPayments.find(p => p.teacher_id === t.id && p.period_month === mukafaahMonth + '-01' && p.status === 'paid')?.payment_date || '')}</small>
                    {t.details.map(d => <div className="teacher-detail-block" key={d.assignment.id}>
                      <div className="teacher-detail"><span><span className="class-type-icon">{classVisual(d.assignment.class_level,d.assignment.class_type).icon}</span> {d.assignment.class_level} · {d.assignment.duration_minutes || '-'} menit · {d.count} pertemuan × {money(d.assignment.rate_amount)}</span><strong>{money(d.subtotal)}</strong></div>
                      <div className="teacher-correction">
                        {isAlHaqq ? teacherSessions.filter(x => x.assignment_id === d.assignment.id && x.status === 'completed' && x.session_date.slice(0,7) === mukafaahMonth).map(x => <div className="session-edit-row" key={x.id}><input aria-label="Ubah tanggal pertemuan" type="date" defaultValue={x.session_date} onBlur={e => { if (e.target.value !== x.session_date) updateTeacherSessionDate(x.id,e.target.value); }} /><button type="button" onClick={() => deleteTeacherSession(x.id)} disabled={mukafaahBusy}>Hapus tanggal</button></div>) : d.count > 0 && <div className="session-edit-row"><span>Rekap {formatPeriodMonth(mukafaahMonth)}: {d.count} pertemuan</span><button type="button" onClick={() => { setSessionAssignment(d.assignment.id); setSessionMonth(mukafaahMonth); setSessionCount(String(d.count)); document.querySelectorAll('.category-form')[2]?.scrollIntoView({behavior:'smooth'}); }}>Edit jumlah</button><button type="button" onClick={() => deleteMqkuMonthSessions(d.assignment.id,mukafaahMonth)} disabled={mukafaahBusy}>Hapus rekap</button></div>}
                      </div>
                    </div>)}
                    <small>Total {t.sessions} pertemuan</small>
                    {t.sessions > 0 && <small className={teacherPayments.some(p => p.teacher_id === t.id && p.period_month === mukafaahMonth + '-01' && p.status === 'paid') ? 'recurring-paid' : 'recurring-pending'}>{teacherPayments.some(p => p.teacher_id === t.id && p.period_month === mukafaahMonth + '-01' && p.status === 'paid') ? 'Sudah dibayar dalam pembayaran kolektif' : 'Menunggu pembayaran kolektif'}</small>}
                  </div>
                )) : <p className="muted">Belum ada data guru pada lembaga ini.</p>}
                <h4>Riwayat pembayaran mukafaah</h4>
                {teacherPayments.length ? Object.values(teacherPayments.reduce((groups,p) => { const key = p.transaction_id || p.id; if (!groups[key]) groups[key] = {key, transaction_id:p.transaction_id, period_month:p.period_month, payment_date:p.payment_date, payment_method:p.payment_method, status:p.status, total:0, count:0, payments:[]}; groups[key].total += Number(p.total_amount || 0); groups[key].count += 1; groups[key].payments.push(p); return groups; },{})).sort((a,b) => String(b.payment_date || '').localeCompare(String(a.payment_date || ''))).map(g => <div className="teacher-summary payment-history-card" key={g.key}><div className="teacher-summary-head"><strong>Pembayaran Mukafaah {g.count > 1 ? 'Kolektif' : 'Guru'}</strong><strong>{money(g.total)}</strong></div><div className="payment-history-meta"><span>Periode mengajar: {formatPeriodMonth(g.period_month)}</span><span>Tanggal dibayar: {g.payment_date || '-'}</span><span>{g.count} guru</span><span>{g.payment_method || '-'}</span><span className={g.status === 'paid' ? 'recurring-paid' : 'recurring-pending'}>{g.status === 'paid' ? 'Lunas' : 'Belum dibayar'}</span></div><div className="payment-action-section"><div className="payment-action-heading">BUKTI PER GURU</div><div className="payment-history-teachers">{g.payments.map(p => <div className="payment-teacher-row" key={p.id}><span><strong>{teachers.find(t => t.id === p.teacher_id)?.name || 'Guru'}</strong><small>{money(p.total_amount)}</small></span><div className="payment-teacher-actions"><button type="button" onClick={() => printIndividualMukafaah(p)}><span>🖨️</span> Cetak</button><button type="button" onClick={() => shareMukafaahPdfToWhatsApp(p,'download')}><span>📄</span> Unduh PDF</button><button type="button" onClick={() => shareMukafaahJpgToWhatsApp(p)}><span>💬</span> Kirim JPG WA</button></div></div>)}</div></div><div className="payment-action-section payment-archive-section"><div className="payment-action-heading">ARSIP REKAP SELURUH GURU · {formatPeriodMonth(g.period_month)}</div><div className="payment-history-actions"><button type="button" className="secondary-action" onClick={() => printHistoricalMukafaahSummary(g)}>🖨️ Cetak rekap</button><button type="button" className="secondary-action" onClick={() => downloadMukafaahSummaryPdf(g)}>📄 Unduh PDF</button><button type="button" className="secondary-action" onClick={() => downloadMukafaahArchive(g)}>📊 Unduh Excel</button></div></div></div>) : <p className="muted">Belum ada riwayat pembayaran.</p>}
                
              </section>
            )}
            {activePage === 'reports' && (
              <section className="report-panel">
                <h3>Laporan Keuangan</h3>
                <p>Pilih rentang tanggal untuk menyaring laporan lembaga terpilih.</p>
                <div className="report-range">
                  <label>Dari tanggal<input type="date" value={reportStart} max={reportEnd || undefined} onChange={e => setReportStart(e.target.value)} /></label>
                  <label>Sampai tanggal<input type="date" value={reportEnd} min={reportStart || undefined} onChange={e => setReportEnd(e.target.value)} /></label>
                </div>
                <div className="report-print-heading">
                  <img className="report-institution-logo" src={institutionLogoUrl()} alt="Logo lembaga" />
                  <h2>{institution.name}</h2>
                  <h3>LAPORAN KEUANGAN</h3>
                  <p>Periode {reportStart ? formatDateId(reportStart) : '-'} s.d. {reportEnd ? formatDateId(reportEnd) : '-'}</p>
                </div>
                <div className="analysis-grid report-balance-grid">
                  <article><span>Saldo awal periode</span><strong>{money(reportOpeningBalance)}</strong></article>
                  <article><span>Total pemasukan</span><strong className="amount-income">{money(reportIncome)}</strong></article>
                  <article><span>Total pengeluaran</span><strong className="amount-expense">{money(reportExpense)}</strong></article>
                  <article><span>Selisih periode</span><strong>{money(reportIncome - reportExpense)}</strong></article>
                  <article><span>Saldo akhir</span><strong>{money(reportClosingBalance)}</strong></article>
                </div>
                <p className="muted">Jumlah transaksi dalam rentang: {reportRows.length}. Saldo awal periode sudah memperhitungkan seluruh transaksi sebelum tanggal mulai.</p>
                <div className="report-actions"><button className="primary-action" onClick={exportCsv}>Unduh laporan Excel (CSV)</button><button type="button" className="secondary-action" onClick={() => printFinanceReport(true)}>Lihat laporan PDF</button><button type="button" className="secondary-action" onClick={() => printFinanceReport(false)}>Unduh PDF</button></div>
                <h4 className="report-detail-title">Rincian Transaksi</h4>
                {reportRows.length ? <div className="comparison-table-wrap report-detail-wrap">
                  <table className="comparison-table report-detail-table">
                    <thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th className="report-income-head">Nominal Pemasukan</th><th className="report-expense-head">Nominal Pengeluaran</th><th>Metode</th><th>Sumber / Penerima</th><th>Catatan</th></tr></thead>
                    <tbody>{reportRows.map(x=><tr key={x.id}>
                      <td>{formatDateId(x.transaction_date)}</td>
                      <td>{x.transaction_type==='income'?'Pemasukan':'Pengeluaran'}</td>
                      <td>{x.category_name || '-'}</td>
                      <td className="report-income-cell">{x.transaction_type === 'income' ? money(x.amount) : '—'}</td>
                      <td className="report-expense-cell">{x.transaction_type === 'expense' ? money(x.amount) : '—'}</td>
                      <td>{x.payment_method || '-'}</td>
                      <td>{x.source_or_recipient || '-'}</td>
                      <td>{x.note || '-'}</td>
                    </tr>)}</tbody>
                  </table>
                </div> : <p className="muted">Belum ada transaksi pada rentang tanggal ini.</p>}
                <p className="muted report-separation-note">Laporan hanya memuat {institution.name}. Data lembaga lain tidak dicampurkan.</p>
              </section>
            )}
          </>
        )}
      </main>
      {showSwitchDialog && (
        <div className="workspace-modal-backdrop" role="presentation" onClick={e => { if (e.target === e.currentTarget) setShowSwitchDialog(false); }}>
          <section className="workspace-modal" role="dialog" aria-modal="true" aria-labelledby="workspace-switch-title">
            <button type="button" className="workspace-modal-close" onClick={() => setShowSwitchDialog(false)} aria-label="Tutup">×</button>
            <p className="workspace-eyebrow">PERGANTIAN RUANG KERJA</p>
            <h2 id="workspace-switch-title">Pindah lembaga?</h2>
            <p className="workspace-intro">Saat ini Anda berada di <strong>{institution?.name}</strong>. Pilih lembaga tujuan. Data transaksi dan laporan akan mengikuti lembaga yang dipilih.</p>
            <div className="workspace-switch-options">
              {institutions.filter(item => item.id !== selected).map(item => {
                const haq = item.code === 'L002';
                return <button type="button" key={item.id} className={'workspace-switch-choice ' + (switchTarget === item.id ? 'selected' : '')} onClick={() => setSwitchTarget(item.id)}>
                  <img className="workspace-switch-logo" src={haq ? "/logo-alhaqq.jpg" : mqkuLogoData} alt={haq ? "Logo LTTQ Al Haqq Berau" : "Logo MQKU"} />
                  <span><strong>{haq ? 'LTTQ AL-HAQQ BERAU' : 'MARKAZ QURAN KHAIRU UMMAH'}</strong><small>{haq ? 'AL-HAQQ' : 'MQKU'}</small></span>
                </button>;
              })}
            </div>
            <label className="workspace-confirm-label">Untuk mengaktifkan perpindahan, ketik <strong>PINDAH</strong></label>
            <input className="workspace-confirm-input" value={switchPhrase} onChange={e => setSwitchPhrase(e.target.value)} placeholder="Ketik PINDAH" autoComplete="off" />
            <div className="workspace-modal-actions">
              <button type="button" className="workspace-cancel" onClick={() => setShowSwitchDialog(false)}>Batal</button>
              <button type="button" className="workspace-confirm" disabled={!switchTarget || switchPhrase.trim().toUpperCase() !== 'PINDAH'} onClick={confirmWorkspaceSwitch}>Konfirmasi pindah</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
