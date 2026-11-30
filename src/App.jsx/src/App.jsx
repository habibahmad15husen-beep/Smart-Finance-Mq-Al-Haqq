
import React, { useEffect, useState } from 'react';
import { supabase } from '../../supabase.js/src/supabase.js';

const mqkuLogoData = "data:image/jpeg;base64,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";
import {
  Wallet, Lock, Mail, LogOut, Building2,
  PlusCircle, ArrowDownCircle, ArrowUpCircle,
  RefreshCw, Receipt, X, Save, LayoutDashboard, ArrowLeftRight, BarChart3, FileText, GraduationCap
} from 'lucide-react';

const formatRupiahInput = value => String(value ?? '').replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const rupiahDigits = value => String(value ?? '').replace(/\D/g, '');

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
  const [activePage, setActivePage] = useState('dashboard');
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
  const [teacherName, setTeacherName] = useState('');
  const [teacherPhone, setTeacherPhone] = useState('');
  const [assignmentTeacher, setAssignmentTeacher] = useState('');
  const [assignmentLevel, setAssignmentLevel] = useState('');
  const [assignmentType, setAssignmentType] = useState('regular');
  const [assignmentDuration, setAssignmentDuration] = useState('60');
  const [assignmentRate, setAssignmentRate] = useState('');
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
      const defaultExpenseNames = ['Iuran Sampah','Keamanan','Iuran Taman','Listrik','Air','Internet'];
      const missingDefaults = defaultExpenseNames.filter(name => !loadedCategories.some(x => x.transaction_type === 'expense' && x.name.trim().toLocaleLowerCase('id') === name.toLocaleLowerCase('id')));
      if (missingDefaults.length) {
        const { error: seedError } = await supabase.from('finance_categories').insert(missingDefaults.map(name => ({
          institution_id: selected, name, transaction_type: 'expense', is_recurring: false, active: true
        })));
        if (!seedError) {
          const refreshed = await supabase.from('finance_categories').select('id, name, transaction_type, is_recurring').eq('institution_id', selected).eq('active', true).order('name');
          if (!refreshed.error) loadedCategories = refreshed.data || loadedCategories;
        } else setError('Kategori pengeluaran: ' + seedError.message);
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
    const [t, a, ss] = await Promise.all([
      supabase.from('finance_teachers').select('*').eq('institution_id', selected).order('name'),
      supabase.from('finance_teacher_assignments').select('*').eq('institution_id', selected).order('created_at'),
      supabase.from('finance_teacher_sessions').select('*').eq('institution_id', selected).order('session_date', { ascending: false })
    ]);
    const err = t.error || a.error || ss.error;
    if (err) { setError('Data mukafaah: ' + err.message); return; }
    setTeachers(t.data || []);
    setAssignments(a.data || []);
    setTeacherSessions(ss.data || []);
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
    document.querySelectorAll('.category-form')[1]?.scrollIntoView({behavior:'smooth'});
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
    if (!assignmentTeacher || !assignmentLevel || !rate || rate <= 0) {
      setError('Lengkapi guru, level kelas, dan nominal mukafaah.'); return;
    }
    if (assignmentType !== 'regular' && (rate < 50000 || rate > 150000)) {
      setError('Tarif nonreguler/semi privat harus Rp50.000–Rp150.000 per pertemuan.'); return;
    }
    setMukafaahBusy(true); setError(''); setSuccess('');
    const duration = Number(assignmentDuration);
    const payload = {
      institution_id: selected, teacher_id: assignmentTeacher,
      class_level: assignmentLevel, class_type: assignmentType,
      duration_minutes: duration, rate_amount: rate, active: true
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

  function printMukafaahSummary() {
    const rows = teacherMukafaah.map(t => '<tr><td>' + t.name + '</td><td>' + t.details.filter(d => d.count).map(d => d.assignment.class_level + ' (' + d.assignment.duration_minutes + ' menit): ' + d.count + ' x ' + money(d.assignment.rate_amount)).join('<br>') + '</td><td>' + t.sessions + '</td><td>' + money(t.total) + '</td></tr>').join('');
    const html = '<!doctype html><html><head><meta charset="utf-8"><title>Rekap Mukafaah</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#18352a}h2{text-align:center}p{text-align:center}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{border:1px solid #aab8ae;padding:10px;text-align:left;vertical-align:top}th{background:#edf3ee}.total{font-weight:bold;text-align:right;margin-top:20px}@media print{button{display:none}}</style></head><body><h2>REKAP MUKAFAAH GURU</h2><p>' + institution.name + ' · Periode ' + mukafaahMonth + '</p><table><thead><tr><th>Nama Guru</th><th>Rincian Kelas</th><th>Total Pertemuan</th><th>Total Mukafaah</th></tr></thead><tbody>' + rows + '</tbody></table><p class="total">Total keseluruhan: ' + money(teacherMukafaah.reduce((n,t)=>n+t.total,0)) + '</p><p>Dicetak: ' + new Date().toLocaleDateString('id-ID') + '</p><script>window.onload=()=>window.print()<\/script></body></html>';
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
    const confirmText = 'Catat pembayaran kolektif ' + payable.length + ' guru sebesar ' + money(total) + ' untuk periode ' + mukafaahMonth + '?' + (alreadyPaid ? ' ' + alreadyPaid + ' guru yang sudah lunas akan dilewati.' : '');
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
      note: 'Pembayaran kolektif mukafaah ' + payable.length + ' guru periode ' + mukafaahMonth,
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
    setSuccess('Pembayaran kolektif ' + payable.length + ' guru sebesar ' + money(total) + ' berhasil dicatat dalam satu transaksi.');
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
    setForm(old => ({
      ...old,
      [field]: value,
      ...(field === 'transaction_type' ? { category_id: '' } : {})
    }));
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

    const { error } = await supabase
      .from('finance_transactions')
      .insert(payload);

    if (error) {
      setError('Gagal menyimpan transaksi: ' + error.message);
    } else {
      setSuccess('Transaksi berhasil disimpan.');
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
    const blob = new Blob(['\\uFEFF' + csv], {type:'text/csv;charset=utf-8;'});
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
    const blob = new Blob(['\\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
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
  const optionalExpenseCategoryNames = ['internet','iuran taman','taman','iuran sampah','sampah','keamanan','transportasi'];
  const isOptionalExpenseCategory = name => optionalExpenseCategoryNames.includes(String(name||'').trim().toLocaleLowerCase('id'));
  const primaryExpenseCategoryTrend = expenseCategoryTrend.filter(cat=>!isOptionalExpenseCategory(cat.name));
  const optionalExpenseCategoryTrend = expenseCategoryTrend.filter(cat=>isOptionalExpenseCategory(cat.name));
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
          <div className="login-brand"><img src="/finance-mark-approved.png" alt="Logo MQKU dan LTQ Al-Haqq Berau" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = "/finance-mark-approved.png"; }} /></div>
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
          <img src="/finance-mark-approved.png" alt="Logo resmi gabungan MQKU dan LTQ Al-Haqq Berau" />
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
              <button className={activePage === 'mukafaah' ? 'active' : ''} onClick={() => { setActivePage('mukafaah'); loadMukafaah(); }}><GraduationCap size={19} strokeWidth={2.2} /><span>Mukafaah</span></button>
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
              {dashboardRecent.length ? dashboardRecent.map(x=><article className="dashboard-recent-row" key={x.id}><div><strong>{x.category_name}</strong><small>{new Date(x.transaction_date+'T00:00:00').toLocaleDateString('id-ID')} · {x.payment_method || '-'}</small>{x.source_or_recipient && <small>{x.source_or_recipient}</small>}</div><strong className={x.transaction_type==='income'?'amount-income':'amount-expense'}>{x.transaction_type==='income'?'+':'-'}{money(x.amount)}</strong></article>) : <p className="muted">Belum ada transaksi tercatat.</p>}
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
                  setShowForm(true);
                }}>
                  <PlusCircle size={18} /> Tambah
                </button>
              </div>

              {showForm && (
                <form className="transaction-form" onSubmit={saveTransaction}>
                  <div className="form-heading">
                    <h3>Tambah Transaksi</h3>
                    <button type="button" onClick={() => setShowForm(false)}>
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
                  <SoftSelect value={form.category_id} onChange={v => changeForm('category_id',v)} placeholder="Pilih kategori" required options={availableCategories.map(x => ({value:x.id,label:x.name}))} />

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
                    {busy ? 'Menyimpan...' : 'Simpan Transaksi'}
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
                          {new Date(x.transaction_date + 'T00:00:00').toLocaleDateString('id-ID')}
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
                  <div className="report-title"><div><h4>Perbandingan Pengeluaran per Kategori</h4><p className="muted">Pantau listrik, air, mukafaah guru, dan kategori pengeluaran lainnya.</p></div>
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
                  <div className="teacher-admin-actions"><button type="button" onClick={() => editTeacherName(t)} disabled={mukafaahBusy}>Edit nama</button><button type="button" onClick={() => setTeacherStatus(t,!t.active)} disabled={mukafaahBusy}>{t.active ? 'Off / Cuti' : 'Aktifkan'}</button></div>
                </div>) : <p className="muted">Belum ada guru.</p>}
                <h4>Tambah penugasan kelas</h4>
                <form className="category-form" onSubmit={saveAssignment}>
                  <label>Guru<SoftSelect value={assignmentTeacher} onChange={setAssignmentTeacher} placeholder="Pilih guru" required options={teachers.filter(t => t.active).map(t => ({value:t.id,label:t.name}))} /></label>
                  <label>Jenis kelas<SoftSelect value={assignmentType} onChange={type => { setAssignmentType(type); const level = type === 'regular' ? '' : (type === 'semi_private' ? 'Semi Privat' : 'Nonreguler'); setAssignmentLevel(level); setAssignmentRate(''); }} options={[{value:'regular',label:'Reguler'},{value:'non_regular',label:'Nonreguler'},{value:'semi_private',label:'Semi privat'}]} /></label>
                  <label>Level kelas<SoftSelect value={assignmentLevel} onChange={v => { setAssignmentLevel(v); updateAssignmentRate(v, assignmentType, assignmentDuration); }} placeholder="Pilih level" required options={(assignmentType === 'regular' ? levelOptions : [assignmentLevel]).map(x => ({value:x,label:x}))} /></label>
                  <label>Durasi<SoftSelect value={assignmentDuration} onChange={v => { setAssignmentDuration(v); updateAssignmentRate(assignmentLevel, assignmentType, v); }} options={[{value:'30',label:'30 menit'},{value:'60',label:'60 menit'},{value:'90',label:'90 menit'},{value:'120',label:'120 menit'}]} /></label>
                  <label>Nominal per pertemuan (Rp)<input type="text" inputMode="numeric" value={formatRupiahInput(assignmentRate)} onChange={e => setAssignmentRate(rupiahDigits(e.target.value))} placeholder={assignmentType === 'regular' ? 'Otomatis sesuai level dan durasi' : 'Masukkan nominal kesepakatan'} required /></label>
                  <p className="muted">{isAlHaqq ? 'Al Haqq reguler: 30 menit Rp25.000; 60 menit Rp50.000; 90 menit Rp75.000; 120 menit Rp100.000.' : 'MQKU: Iqro/Pra Quran/Qiroatul Quran/Pra Tahfizh Rp50.000; Tahfizh 90 menit Rp70.000; 120 menit Rp93.000.'} Nonreguler/semi privat: Rp50.000–Rp150.000.</p>
                  <button className="primary-action" disabled={mukafaahBusy}>{editingAssignmentId ? 'Simpan perubahan penugasan' : 'Simpan penugasan'}</button>
                  {editingAssignmentId && <button type="button" className="secondary-action" onClick={() => { setEditingAssignmentId(''); setAssignmentRate(''); setAssignmentLevel(''); }}>Batal edit</button>}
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
                          <div><strong>{a.class_level}</strong><small>{a.duration_minutes || '-'} menit · {money(a.rate_amount)} / pertemuan · {a.active ? 'Aktif' : 'Nonaktif'}</small></div>
                          <div className="teacher-admin-actions">{!teacherSessions.some(x => x.assignment_id === a.id) && a.active && <button type="button" onClick={() => startEditAssignment(a)} disabled={mukafaahBusy}>Edit</button>}<button type="button" onClick={() => removeAssignment(a)} disabled={mukafaahBusy}>{a.active ? 'Hapus / Off' : 'Hapus'}</button></div>
                        </div>)}
                      </div>}
                    </section>;
                  })}
                </div>
                <h4>Catat pertemuan terlaksana</h4>
                <form className="category-form" onSubmit={saveTeacherSession}>
                  <label>Penugasan guru<SoftSelect value={sessionAssignment} onChange={setSessionAssignment} placeholder="Pilih nama guru, lalu kelas" required groups={teachers.filter(t => t.active && activeAssignments.some(a => a.teacher_id === t.id)).map(t => ({label:t.name,options:activeAssignments.filter(a => a.teacher_id === t.id).map(a => ({value:a.id,label:a.class_level + ' (' + (a.duration_minutes || '-') + ' menit)'}))}))} /></label>
                  {isAlHaqq ? <>
                    <div className="date-entry-list"><strong>Daftar tanggal pertemuan</strong>
                      {sessionDates.map((date, index) => <div className="date-entry-row" key={index}><input aria-label={'Tanggal pertemuan ' + (index + 1)} type="date" value={date} onChange={e => setSessionDates(old => old.map((v,i) => i === index ? e.target.value : v))} required /><button type="button" onClick={() => setSessionDates(old => old.length > 1 ? old.filter((_,i) => i !== index) : [''])} disabled={sessionDates.length === 1}>Hapus</button></div>)}
                      <button type="button" className="secondary-action" onClick={() => setSessionDates(old => [...old, today()])}>+ Tambah tanggal</button>
                    </div>
                  </> : <>
                    <label>Bulan rekap<SoftMonthPicker value={sessionMonth} onChange={setSessionMonth} /></label>
                    <label>Jumlah pertemuan dalam bulan tersebut<input type="number" min="1" max="100" step="1" value={sessionCount} onChange={e => setSessionCount(e.target.value)} placeholder="Contoh: 10 atau 15" required /></label>
                    <p className="muted">Untuk MQKU, cukup masukkan total pertemuan dalam satu bulan. Tidak perlu mengisi tanggal satu per satu. Jika direkap ulang untuk kelas dan bulan yang sama, jumlah lama akan diganti.</p>
                  </>}
                  <button className="primary-action" disabled={mukafaahBusy}>{isAlHaqq ? 'Simpan semua tanggal' : 'Simpan rekap bulanan'}</button>
                </form>
                <div className="report-range">
                  <label>Metode pembayaran mukafaah<SoftSelect value={mukafaahPaymentMethod} onChange={setMukafaahPaymentMethod} options={[{value:'Tunai',label:'Tunai'},{value:'Transfer',label:'Transfer'}]} /></label>
                </div>
                <h4>Rekap mukafaah bulan {mukafaahMonth}</h4>
                <div className="teacher-summary collective-payment-panel">
                  <div className="teacher-summary-head"><strong>Total mukafaah seluruh guru</strong><strong>{money(teacherMukafaah.reduce((sum,t) => sum + t.total,0))}</strong></div>
                  <small>Guru yang sudah lunas akan dilewati. Pembayaran semua guru yang belum lunas dibuat sebagai satu transaksi pengeluaran.</small>
                  <button type="button" className="primary-action" disabled={mukafaahBusy || !teacherMukafaah.some(t => t.total > 0 && !teacherPayments.some(p => p.teacher_id === t.id && p.period_month === mukafaahMonth + '-01' && p.status === 'paid'))} onClick={payAllTeacherMukafaah}>{mukafaahBusy ? 'Memproses...' : 'Bayar Semua Guru · 1 Transaksi'}</button>
                </div>
                <button type="button" className="secondary-action print-summary-button" onClick={printMukafaahSummary}>Cetak lembar rekap mukafaah</button>
                {teacherMukafaah.length ? teacherMukafaah.map(t => (
                  <div className="teacher-summary" key={t.id}>
                    <div className="teacher-summary-head"><strong>{t.name}</strong><strong>{money(t.total)}</strong></div>
                    {t.details.map(d => <div className="teacher-detail-block" key={d.assignment.id}>
                      <div className="teacher-detail"><span>{d.assignment.class_level} · {d.assignment.duration_minutes || '-'} menit · {d.count} pertemuan × {money(d.assignment.rate_amount)}</span><strong>{money(d.subtotal)}</strong></div>
                      <div className="teacher-correction">
                        {isAlHaqq ? teacherSessions.filter(x => x.assignment_id === d.assignment.id && x.status === 'completed' && x.session_date.slice(0,7) === mukafaahMonth).map(x => <div className="session-edit-row" key={x.id}><input aria-label="Ubah tanggal pertemuan" type="date" defaultValue={x.session_date} onBlur={e => { if (e.target.value !== x.session_date) updateTeacherSessionDate(x.id,e.target.value); }} /><button type="button" onClick={() => deleteTeacherSession(x.id)} disabled={mukafaahBusy}>Hapus tanggal</button></div>) : d.count > 0 && <div className="session-edit-row"><span>Rekap {mukafaahMonth}: {d.count} pertemuan</span><button type="button" onClick={() => { setSessionAssignment(d.assignment.id); setSessionMonth(mukafaahMonth); setSessionCount(String(d.count)); document.querySelectorAll('.category-form')[2]?.scrollIntoView({behavior:'smooth'}); }}>Edit jumlah</button><button type="button" onClick={() => deleteMqkuMonthSessions(d.assignment.id,mukafaahMonth)} disabled={mukafaahBusy}>Hapus rekap</button></div>}
                      </div>
                    </div>)}
                    <small>Total {t.sessions} pertemuan</small>
                    {t.sessions > 0 && <small className={teacherPayments.some(p => p.teacher_id === t.id && p.period_month === mukafaahMonth + '-01' && p.status === 'paid') ? 'recurring-paid' : 'recurring-pending'}>{teacherPayments.some(p => p.teacher_id === t.id && p.period_month === mukafaahMonth + '-01' && p.status === 'paid') ? 'Sudah dibayar dalam pembayaran kolektif' : 'Menunggu pembayaran kolektif'}</small>}
                  </div>
                )) : <p className="muted">Belum ada data guru pada lembaga ini.</p>}
                <h4>Riwayat pembayaran mukafaah</h4>
                {teacherPayments.length ? Object.values(teacherPayments.reduce((groups,p) => { const key = p.transaction_id || p.id; if (!groups[key]) groups[key] = {key, period_month:p.period_month, payment_date:p.payment_date, payment_method:p.payment_method, status:p.status, total:0, count:0}; groups[key].total += Number(p.total_amount || 0); groups[key].count += 1; return groups; },{})).map(g => <div className="teacher-summary" key={g.key}><div className="teacher-summary-head"><strong>Pembayaran Mukafaah {g.count > 1 ? 'Kolektif' : 'Guru'}</strong><strong>{money(g.total)}</strong></div><small>Periode {String(g.period_month).slice(0,7)} · {g.count} guru · {g.status === 'paid' ? 'Lunas' : 'Belum dibayar'} · {g.payment_method || '-'}</small></div>) : <p className="muted">Belum ada riwayat pembayaran.</p>}
                <p className="muted">Pembayaran yang dicatat akan otomatis masuk sebagai transaksi pengeluaran kategori Mukafaah Guru.</p>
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
                  <h2>{institution.name}</h2>
                  <h3>LAPORAN KEUANGAN</h3>
                  <p>Periode {reportStart || '-'} s.d. {reportEnd || '-'}</p>
                </div>
                <div className="analysis-grid report-balance-grid">
                  <article><span>Saldo awal periode</span><strong>{money(reportOpeningBalance)}</strong></article>
                  <article><span>Total pemasukan</span><strong className="amount-income">{money(reportIncome)}</strong></article>
                  <article><span>Total pengeluaran</span><strong className="amount-expense">{money(reportExpense)}</strong></article>
                  <article><span>Selisih periode</span><strong>{money(reportIncome - reportExpense)}</strong></article>
                  <article><span>Saldo akhir</span><strong>{money(reportClosingBalance)}</strong></article>
                </div>
                <p className="muted">Jumlah transaksi dalam rentang: {reportRows.length}. Saldo awal periode sudah memperhitungkan seluruh transaksi sebelum tanggal mulai.</p>
                <div className="report-actions"><button className="primary-action" onClick={exportCsv}>Unduh laporan Excel (CSV)</button><button className="secondary-action" onClick={() => window.print()}>Cetak / Simpan PDF</button></div>
                <h4 className="report-detail-title">Rincian Transaksi</h4>
                {reportRows.length ? <div className="comparison-table-wrap report-detail-wrap">
                  <table className="comparison-table report-detail-table">
                    <thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th className="report-income-head">Nominal Pemasukan</th><th className="report-expense-head">Nominal Pengeluaran</th><th>Metode</th><th>Sumber / Penerima</th><th>Catatan</th></tr></thead>
                    <tbody>{reportRows.map(x=><tr key={x.id}>
                      <td>{new Date(x.transaction_date+'T00:00:00').toLocaleDateString('id-ID')}</td>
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
