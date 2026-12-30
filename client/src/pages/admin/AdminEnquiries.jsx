import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Search,
  Download,
  RefreshCw,
  Printer,
  Trash2,
  Eye,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Phone,
  Mail,
  MessageCircle,
  Check,
  Copy,
  FileSpreadsheet,
  SlidersHorizontal,
  AlignJustify,
  Calendar,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';
import {
  columnLetter,
  downloadExcelCsv,
  formatIstDate,
  formatIstTime,
  getDaysAgoIstKey,
  getMonthStartIstKey,
  getStatusClass,
  getTodayIstKey,
  getWhatsAppUrl,
  parseRecordDate,
  toIstDateKey,
} from '../../components/admin/excelUtils.js';

const STATUS_OPTIONS = ['new', 'contacted', 'enrolled', 'closed'];
const TYPE_OPTIONS = ['course', 'general', 'callback'];

const COLUMNS = [
  { key: 'id', label: 'Ref ID', width: 'w-[92px]', sortable: true },
  { key: 'created_at', label: 'Date', width: 'w-[112px]', sortable: true },
  { key: 'time', label: 'Time (IST)', width: 'w-[96px]', sortable: false },
  { key: 'full_name', label: 'Full Name', width: 'w-[170px]', sortable: true },
  { key: 'mobile', label: 'Mobile', width: 'w-[148px]', sortable: false },
  { key: 'email', label: 'Email', width: 'w-[205px]', sortable: true },
  { key: 'enquiry_type', label: 'Type', width: 'w-[96px]', sortable: true },
  { key: 'selected_course_title', label: 'Course / Interest', width: 'w-[195px]', sortable: true },
  { key: 'college_name', label: 'College Name', width: 'w-[175px]', sortable: true },
  { key: 'current_year_semester', label: 'Year / Sem', width: 'w-[110px]', sortable: false },
  { key: 'address', label: 'Address / City', width: 'w-[165px]', sortable: false },
  { key: 'message', label: 'Message', width: 'w-[200px]', sortable: false },
  { key: 'email_sent', label: 'Mail', width: 'w-[84px]', sortable: true },
  { key: 'status', label: 'Status', width: 'w-[126px]', sortable: true },
  { key: 'admin_notes', label: 'Admin Notes (Click to Edit)', width: 'w-[210px]', sortable: false },
  { key: 'actions', label: 'Actions', width: 'w-[84px]', sortable: false },
];

export default function AdminEnquiries() {
  const { notify } = useToast();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState(null);

  // Filters & Excel Controls
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [datePreset, setDatePreset] = useState('all'); // all | today | 7d | month | custom
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortKey, setSortKey] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const [compact, setCompact] = useState(true);

  // Active cell (formula bar) + inline notes + detail drawer
  const [activeCell, setActiveCell] = useState({ ref: 'A1', value: '' });
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNoteId, setSavingNoteId] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);

  const load = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const r = await api.get('/admin/enquiries');
      setEnquiries(r.enquiries || []);
      setLastSynced(new Date());
    } catch {
      notify('Could not load enquiries.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const todayKey = useMemo(() => getTodayIstKey(), []);
  const weekStartKey = useMemo(() => getDaysAgoIstKey(6), []);
  const monthStartKey = useMemo(() => getMonthStartIstKey(), []);

  // Unique courses for dropdown filter
  const courseOptions = useMemo(() => {
    const set = new Set();
    enquiries.forEach((e) => {
      const label = (e.selected_course_title || '').trim();
      if (label) set.add(label);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [enquiries]);

  // Overall (all-time) KPI counts
  const overallStats = useMemo(() => {
    const s = { total: enquiries.length, today: 0, week: 0, new: 0, contacted: 0, enrolled: 0, closed: 0 };
    for (const e of enquiries) {
      const dk = toIstDateKey(e.created_at);
      if (dk === todayKey) s.today += 1;
      if (dk && dk >= weekStartKey) s.week += 1;
      if (s[e.status] !== undefined) s[e.status] += 1;
    }
    return s;
  }, [enquiries, todayKey, weekStartKey]);

  // Filtered + Sorted Rows
  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = enquiries.filter((e) => {
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (typeFilter !== 'all' && e.enquiry_type !== typeFilter) return false;
      if (courseFilter !== 'all') {
        const cLabel = (e.selected_course_title || '').trim() || 'General';
        if (courseFilter === '__general__' && (e.selected_course_title || '').trim()) return false;
        if (courseFilter !== '__general__' && cLabel !== courseFilter) return false;
      }

      const dk = toIstDateKey(e.created_at);
      if (datePreset === 'today' && dk !== todayKey) return false;
      if (datePreset === '7d' && (!dk || dk < weekStartKey)) return false;
      if (datePreset === 'month' && (!dk || dk < monthStartKey)) return false;
      if (datePreset === 'custom') {
        if (dateFrom && (!dk || dk < dateFrom)) return false;
        if (dateTo && (!dk || dk > dateTo)) return false;
      }

      if (q) {
        const refId = `enq-${String(e.id).padStart(4, '0')}`;
        const haystack = [
          refId,
          e.id,
          e.full_name,
          e.email,
          e.mobile,
          e.selected_course_title,
          e.enquiry_type,
          e.college_name,
          e.current_year_semester,
          e.address,
          e.message,
          e.admin_notes,
          e.status,
          formatIstDate(e.created_at),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      let valA;
      let valB;
      if (sortKey === 'created_at') {
        valA = parseRecordDate(a.created_at)?.getTime() || 0;
        valB = parseRecordDate(b.created_at)?.getTime() || 0;
      } else if (sortKey === 'id') {
        valA = Number(a.id) || 0;
        valB = Number(b.id) || 0;
      } else if (sortKey === 'email_sent') {
        valA = a.email_sent ? 1 : 0;
        valB = b.email_sent ? 1 : 0;
      } else {
        valA = String(a[sortKey] || '').toLowerCase();
        valB = String(b[sortKey] || '').toLowerCase();
      }
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [
    enquiries,
    search,
    statusFilter,
    typeFilter,
    courseFilter,
    datePreset,
    dateFrom,
    dateTo,
    sortKey,
    sortDir,
    todayKey,
    weekStartKey,
    monthStartKey,
  ]);

  // Filtered footer breakdown counts
  const filteredStats = useMemo(() => {
    const s = { total: filteredRows.length, new: 0, contacted: 0, enrolled: 0, closed: 0, emailed: 0 };
    for (const e of filteredRows) {
      if (s[e.status] !== undefined) s[e.status] += 1;
      if (e.email_sent) s.emailed += 1;
    }
    return s;
  }, [filteredRows]);

  const activeFilterCount =
    (search.trim() ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (typeFilter !== 'all' ? 1 : 0) +
    (courseFilter !== 'all' ? 1 : 0) +
    (datePreset !== 'all' ? 1 : 0);

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setTypeFilter('all');
    setCourseFilter('all');
    setDatePreset('all');
    setDateFrom('');
    setDateTo('');
  };

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir(key === 'created_at' || key === 'id' ? 'desc' : 'asc');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/enquiries/${id}`, { status });
      setEnquiries((prev) => prev.map((row) => (row.id === id ? { ...row, status } : row)));
      if (selectedRow?.id === id) setSelectedRow((r) => (r ? { ...r, status } : r));
      notify('Status updated.', 'success');
    } catch {
      notify('Failed to update status.', 'error');
    }
  };

  const saveNote = async (id, nextText) => {
    const current = enquiries.find((e) => e.id === id);
    setEditingNoteId(null);
    if (!current || (current.admin_notes || '') === nextText.trim()) return;
    setSavingNoteId(id);
    try {
      await api.patch(`/admin/enquiries/${id}`, { admin_notes: nextText.trim() });
      setEnquiries((prev) =>
        prev.map((row) => (row.id === id ? { ...row, admin_notes: nextText.trim() } : row))
      );
      if (selectedRow?.id === id) {
        setSelectedRow((r) => (r ? { ...r, admin_notes: nextText.trim() } : r));
      }
      notify('Note saved.', 'success');
    } catch {
      notify('Failed to save note.', 'error');
    } finally {
      setSavingNoteId(null);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    try {
      await api.delete(`/admin/enquiries/${id}`);
      setEnquiries((prev) => prev.filter((row) => row.id !== id));
      if (selectedRow?.id === id) setSelectedRow(null);
      notify('Enquiry deleted.', 'success');
    } catch {
      notify('Could not delete enquiry.', 'error');
    }
  };

  const handleExport = () => {
    if (!filteredRows.length) {
      notify('No rows to export with current filters.', 'error');
      return;
    }
    const headers = [
      'Sl No',
      'Ref ID',
      'Date (IST)',
      'Time (IST)',
      'Full Name',
      'Mobile',
      'Email',
      'Enquiry Type',
      'Selected Course',
      'College Name',
      'Year / Semester',
      'Address / City',
      'Message',
      'Email Delivered',
      'Status',
      'Admin Notes',
    ];
    const rows = filteredRows.map((e, idx) => [
      idx + 1,
      `ENQ-${String(e.id).padStart(4, '0')}`,
      formatIstDate(e.created_at),
      formatIstTime(e.created_at),
      e.full_name || '',
      e.mobile || '',
      e.email || '',
      e.enquiry_type || '',
      e.selected_course_title || 'General',
      e.college_name || '',
      e.current_year_semester || '',
      e.address || '',
      e.message || '',
      e.email_sent ? 'Yes' : 'No',
      e.status || '',
      e.admin_notes || '',
    ]);
    downloadExcelCsv(`ayush-enquiries-${todayKey || 'export'}.csv`, headers, rows);
    notify(`Exported ${filteredRows.length} enquiries for Excel.`, 'success');
  };

  const copyText = (value, label) => {
    navigator.clipboard?.writeText(String(value || ''));
    notify(`${label} copied.`, 'success');
  };

  const selectCell = (colIdx, rowIdx, value) => {
    setActiveCell({ ref: `${columnLetter(colIdx)}${rowIdx + 1}`, value: value ?? '' });
  };

  const cellPad = compact ? 'px-2.5 py-1.5 text-[12px]' : 'px-3 py-2.5 text-[13px]';

  return (
    <div className="space-y-4 min-w-0">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print-hide">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-skybrand-100 text-skybrand-600 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0C4A6E] leading-tight">
              Enquiries Sheet (Excel View)
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
              Filter by date, course, type, or status • Click notes to edit inline • Export directly to Excel
              {lastSynced && (
                <span className="ml-2 text-[11px] text-ink-subtle">
                  • Synced {formatIstTime(lastSynced)}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => load(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-skybrand-300/80 bg-white text-xs font-semibold text-[#0C4A6E] hover:border-skybrand-500 hover:bg-skybrand-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-skybrand-300/80 bg-white text-xs font-semibold text-[#0C4A6E] hover:border-skybrand-500 hover:bg-skybrand-50 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-skybrand-100" />
            Export Excel / CSV
          </button>
        </div>
      </div>

      {/* Live Summary / Total KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 print-hide">
        {[
          { label: 'Total', value: overallStats.total, onClick: () => resetFilters(), active: activeFilterCount === 0 },
          { label: 'Filtered', value: filteredRows.length, highlight: activeFilterCount > 0 },
          { label: 'Today', value: overallStats.today, onClick: () => setDatePreset(datePreset === 'today' ? 'all' : 'today'), active: datePreset === 'today' },
          { label: 'Last 7d', value: overallStats.week, onClick: () => setDatePreset(datePreset === '7d' ? 'all' : '7d'), active: datePreset === '7d' },
          { label: 'New', value: overallStats.new, onClick: () => setStatusFilter(statusFilter === 'new' ? 'all' : 'new'), active: statusFilter === 'new' },
          { label: 'Contacted', value: overallStats.contacted, onClick: () => setStatusFilter(statusFilter === 'contacted' ? 'all' : 'contacted'), active: statusFilter === 'contacted' },
          { label: 'Enrolled', value: overallStats.enrolled, onClick: () => setStatusFilter(statusFilter === 'enrolled' ? 'all' : 'enrolled'), active: statusFilter === 'enrolled' },
          { label: 'Closed', value: overallStats.closed, onClick: () => setStatusFilter(statusFilter === 'closed' ? 'all' : 'closed'), active: statusFilter === 'closed' },
        ].map((k) => {
          const Tag = k.onClick ? 'button' : 'div';
          return (
            <Tag
              key={k.label}
              type={k.onClick ? 'button' : undefined}
              onClick={k.onClick}
              className={`rounded-xl border px-3 py-2 text-left transition-all ${
                k.active
                  ? 'bg-skybrand-600 border-skybrand-500 text-white'
                  : k.highlight
                  ? 'bg-skybrand-100 border-skybrand-400 text-[#0C4A6E]'
                  : 'bg-white border-skybrand-200/80 text-[#0C4A6E] hover:border-skybrand-400'
              }`}
            >
              <p className={`text-[10px] font-semibold uppercase tracking-wider ${k.active ? 'text-skybrand-100' : 'text-ink-subtle'}`}>
                {k.label}
              </p>
              <p className="text-xl font-extrabold leading-tight mt-0.5 tabular-nums">{k.value}</p>
            </Tag>
          );
        })}
      </div>

      {/* Excel Filter Toolbar */}
      <div className="bg-white rounded-xl border border-skybrand-300/80 p-3 space-y-2.5 print-hide">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="enq-search"
              name="enq-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, mobile, email, course, college, city, Ref ID..."
              className="w-full rounded-lg border border-skybrand-300/80 pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-skybrand-500 focus:ring-2 focus:ring-skybrand-200"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-skybrand-300/80 bg-white px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:border-skybrand-500"
          >
            <option value="all">All Status</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st} className="capitalize">
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by enquiry type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-skybrand-300/80 bg-white px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:border-skybrand-500"
          >
            <option value="all">All Types</option>
            {TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by course"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="rounded-lg border border-skybrand-300/80 bg-white px-2.5 py-1.5 text-xs font-medium max-w-[190px] focus:outline-none focus:border-skybrand-500"
          >
            <option value="all">All Courses</option>
            <option value="__general__">General / Callback</option>
            {courseOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setCompact((c) => !c)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-skybrand-300/80 bg-slate-50 text-xs font-medium text-[#0C4A6E] hover:bg-skybrand-50"
            title="Toggle compact/comfortable row height"
          >
            <AlignJustify className="w-3.5 h-3.5 text-skybrand-600" />
            {compact ? 'Compact' : 'Normal'}
          </button>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-skybrand-100 text-skybrand-700 text-xs font-bold hover:bg-skybrand-200"
            >
              <X className="w-3.5 h-3.5" />
              Clear ({activeFilterCount})
            </button>
          )}
        </div>

        {/* Date Preset Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-subtle mr-1">
            <Calendar className="w-3.5 h-3.5 text-skybrand-600" />
            Date:
          </span>
          {[
            { key: 'all', label: 'All Dates' },
            { key: 'today', label: 'Today' },
            { key: '7d', label: 'Last 7 Days' },
            { key: 'month', label: 'This Month' },
            { key: 'custom', label: 'Custom Range' },
          ].map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setDatePreset(p.key)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                datePreset === p.key
                  ? 'bg-skybrand-500 text-white'
                  : 'bg-slate-100 text-ink-soft hover:bg-skybrand-50 hover:text-skybrand-700'
              }`}
            >
              {p.label}
            </button>
          ))}

          {datePreset === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 ml-1">
              <input
                type="date"
                aria-label="From date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="rounded-md border border-skybrand-300/80 px-2 py-1 text-[11px]"
              />
              <span className="text-[11px] text-ink-subtle">to</span>
              <input
                type="date"
                aria-label="To date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="rounded-md border border-skybrand-300/80 px-2 py-1 text-[11px]"
              />
            </div>
          )}

          <div className="ml-auto hidden md:flex items-center gap-1.5 text-[11px] text-ink-subtle">
            <SlidersHorizontal className="w-3.5 h-3.5 text-skybrand-600" />
            Showing <strong className="text-[#0C4A6E]">{filteredRows.length}</strong> of{' '}
            <strong className="text-[#0C4A6E]">{enquiries.length}</strong> rows
          </div>
        </div>
      </div>

      {/* Excel Formula Bar + Spreadsheet Container */}
      <div className="bg-white rounded-xl border border-skybrand-300/80 shadow-sm overflow-hidden print-area">
        {/* Print-only title */}
        <div className="hidden print:block px-4 py-3 border-b border-skybrand-300/80">
          <h1 className="text-lg font-bold text-[#0C4A6E]">
            Ayush Technologies — Student Enquiries Register
          </h1>
          <p className="text-xs text-slate-600">
            Printed: {formatIstDate(new Date())} {formatIstTime(new Date())} IST • Total Rows: {filteredRows.length}
          </p>
        </div>

        {/* Formula Bar */}
        <div className="flex items-center border-b border-skybrand-300/80 bg-[#F4FAFF] text-xs print-hide">
          <div className="w-16 shrink-0 px-2.5 py-1.5 font-mono font-bold text-center bg-skybrand-50 text-[#0C4A6E] border-r border-skybrand-300/80">
            {activeCell.ref}
          </div>
          <div className="px-2.5 py-1.5 font-serif italic font-bold text-skybrand-700 border-r border-skybrand-200/80 select-none">
            fx
          </div>
          <div className="flex-1 px-3 py-1.5 text-[#0C4A6E] truncate" title={String(activeCell.value || '')}>
            {activeCell.value ? String(activeCell.value) : <span className="text-ink-subtle">Click any cell to inspect its full text here</span>}
          </div>
        </div>

        {/* Scrollable Spreadsheet Grid */}
        <div className="overflow-x-auto max-h-[64vh] overflow-y-auto">
          <table className="w-max min-w-full border-collapse text-left">
            <thead className="sticky top-0 z-20">
              {/* Excel Column Letters Row */}
              <tr className="bg-skybrand-50 text-[10px] font-mono text-skybrand-700 select-none">
                <th className="sticky left-0 z-30 w-10 bg-skybrand-100 border-r border-b border-skybrand-300/80 text-center py-0.5">
                  #
                </th>
                {COLUMNS.map((col, idx) => (
                  <th
                    key={`let-${col.key}`}
                    className={`border-r border-b border-skybrand-300/80 text-center py-0.5 font-semibold ${col.width} ${col.key === 'actions' ? 'print-hide' : ''}`}
                  >
                    {columnLetter(idx)}
                  </th>
                ))}
              </tr>

              {/* Actual Column Headers Row */}
              <tr className="bg-skybrand-500 text-white text-[11px] uppercase tracking-wider">
                <th className="sticky left-0 z-30 w-10 bg-skybrand-600 border-r border-b border-skybrand-400/50 text-center py-2 font-semibold">
                  Sl
                </th>
                {COLUMNS.map((col) => {
                  const isSorted = sortKey === col.key;
                  return (
                    <th
                      key={col.key}
                      className={`border-r border-b border-skybrand-400/50 px-2.5 py-2 font-semibold whitespace-nowrap ${col.width} ${col.key === 'actions' ? 'print-hide text-center' : ''}`}
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className="inline-flex items-center gap-1 hover:text-skybrand-100 transition-colors"
                        >
                          <span>{col.label}</span>
                          {isSorted ? (
                            sortDir === 'asc' ? (
                              <ArrowUp className="w-3 h-3 text-skybrand-100" />
                            ) : (
                              <ArrowDown className="w-3 h-3 text-skybrand-100" />
                            )
                          ) : (
                            <ArrowUpDown className="w-3 h-3 opacity-45" />
                          )}
                        </button>
                      ) : (
                        col.label
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={COLUMNS.length + 1} className="py-12 text-center text-sm text-ink-muted">
                    Loading enquiry sheet...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length + 1} className="py-12 text-center text-sm text-ink-muted">
                    {enquiries.length === 0
                      ? 'No enquiries received yet. Incoming enquiries from the website appear here automatically.'
                      : 'No enquiries match your current search/date/status filters.'}
                  </td>
                </tr>
              ) : (
                filteredRows.map((e, rowIdx) => {
                  const refId = `ENQ-${String(e.id).padStart(4, '0')}`;
                  const waUrl = getWhatsAppUrl(
                    e.mobile,
                    `Hello ${e.full_name}, thank you for contacting Ayush Technologies regarding ${e.selected_course_title || 'our training programs'}.`
                  );
                  return (
                    <tr
                      key={e.id}
                      className={`group even:bg-[#F7FBFF] hover:bg-skybrand-100/45 transition-colors ${
                        selectedRow?.id === e.id ? 'bg-skybrand-100/70' : 'bg-white'
                      }`}
                    >
                      {/* Sticky Row Gutter Number */}
                      <td className="sticky left-0 z-10 w-10 bg-skybrand-50 group-hover:bg-skybrand-100 border-r border-b border-skybrand-300/80 text-center font-mono text-[11px] font-semibold text-ink-subtle tabular-nums select-none">
                        {rowIdx + 1}
                      </td>

                      {/* A: Ref ID */}
                      <td
                        onClick={() => selectCell(0, rowIdx, refId)}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 font-mono font-bold text-[#0C4A6E] whitespace-nowrap cursor-cell`}
                      >
                        {refId}
                      </td>

                      {/* B: Date */}
                      <td
                        onClick={() => selectCell(1, rowIdx, formatIstDate(e.created_at))}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 font-medium text-[#0C4A6E] whitespace-nowrap tabular-nums cursor-cell`}
                      >
                        {formatIstDate(e.created_at)}
                      </td>

                      {/* C: Time */}
                      <td
                        onClick={() => selectCell(2, rowIdx, formatIstTime(e.created_at))}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 text-ink-subtle whitespace-nowrap tabular-nums cursor-cell`}
                      >
                        {formatIstTime(e.created_at)}
                      </td>

                      {/* D: Full Name */}
                      <td
                        onClick={() => selectCell(3, rowIdx, e.full_name)}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 font-semibold text-[#0C4A6E] whitespace-nowrap cursor-cell max-w-[170px] truncate`}
                        title={e.full_name}
                      >
                        {e.full_name}
                      </td>

                      {/* E: Mobile */}
                      <td
                        onClick={() => selectCell(4, rowIdx, e.mobile)}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 whitespace-nowrap cursor-cell`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <a href={`tel:${e.mobile}`} className="font-mono text-[#0C4A6E] hover:text-skybrand-700">
                            {e.mobile}
                          </a>
                          <div className="flex items-center gap-0.5 print-hide opacity-60 group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={(ev) => {
                                ev.stopPropagation();
                                copyText(e.mobile, 'Mobile number');
                              }}
                              className="p-0.5 rounded hover:bg-white"
                              title="Copy mobile"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(ev) => ev.stopPropagation()}
                                className="p-0.5 rounded hover:bg-white text-skybrand-700"
                                title="Chat on WhatsApp"
                              >
                                <MessageCircle className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* F: Email */}
                      <td
                        onClick={() => selectCell(5, rowIdx, e.email)}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 max-w-[205px] truncate cursor-cell`}
                        title={e.email}
                      >
                        <a href={`mailto:${e.email}`} className="text-skybrand-700 hover:underline">
                          {e.email}
                        </a>
                      </td>

                      {/* G: Type */}
                      <td
                        onClick={() => selectCell(6, rowIdx, e.enquiry_type)}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 whitespace-nowrap cursor-cell`}
                      >
                        <span className="inline-block px-2 py-0.5 rounded bg-skybrand-50 text-skybrand-700 border border-skybrand-200 capitalize text-[10px] font-bold">
                          {e.enquiry_type}
                        </span>
                      </td>

                      {/* H: Course */}
                      <td
                        onClick={() => selectCell(7, rowIdx, e.selected_course_title || 'General')}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 font-medium text-[#0C4A6E] max-w-[195px] truncate cursor-cell`}
                        title={e.selected_course_title || 'General'}
                      >
                        {e.selected_course_title || 'General'}
                      </td>

                      {/* I: College */}
                      <td
                        onClick={() => selectCell(8, rowIdx, e.college_name || '—')}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 text-ink-soft max-w-[175px] truncate cursor-cell`}
                        title={e.college_name || ''}
                      >
                        {e.college_name || '—'}
                      </td>

                      {/* J: Year / Sem */}
                      <td
                        onClick={() => selectCell(9, rowIdx, e.current_year_semester || '—')}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 text-ink-soft whitespace-nowrap cursor-cell`}
                      >
                        {e.current_year_semester || '—'}
                      </td>

                      {/* K: Address */}
                      <td
                        onClick={() => selectCell(10, rowIdx, e.address || '—')}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 text-ink-soft max-w-[165px] truncate cursor-cell`}
                        title={e.address || ''}
                      >
                        {e.address || '—'}
                      </td>

                      {/* L: Message */}
                      <td
                        onClick={() => selectCell(11, rowIdx, e.message || '—')}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 text-ink-muted max-w-[200px] truncate cursor-cell`}
                        title={e.message || ''}
                      >
                        {e.message || '—'}
                      </td>

                      {/* M: Email Sent */}
                      <td
                        onClick={() => selectCell(12, rowIdx, e.email_sent ? 'Sent' : 'Not Sent')}
                        className={`${cellPad} border-r border-b border-skybrand-200/80 text-center whitespace-nowrap cursor-cell`}
                      >
                        {e.email_sent ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-skybrand-700 bg-skybrand-100 px-1.5 py-0.5 rounded">
                            <Check className="w-2.5 h-2.5" /> Sent
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-ink-subtle">—</span>
                        )}
                      </td>

                      {/* N: Inline Status Dropdown */}
                      <td className="px-1.5 py-1 border-r border-b border-skybrand-200/80 whitespace-nowrap">
                        <select
                          aria-label={`Status for ${e.full_name}`}
                          value={e.status}
                          onChange={(ev) => updateStatus(e.id, ev.target.value)}
                          className={`w-full rounded-md border px-2 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-skybrand-400 cursor-pointer ${getStatusClass(e.status)}`}
                        >
                          <option value="new" className="bg-white text-[#0C4A6E]">New</option>
                          <option value="contacted" className="bg-white text-[#0C4A6E]">Contacted</option>
                          <option value="enrolled" className="bg-white text-[#0C4A6E]">Enrolled</option>
                          <option value="closed" className="bg-white text-[#0C4A6E]">Closed</option>
                        </select>
                      </td>

                      {/* O: Inline Editable Admin Notes */}
                      <td
                        className="px-1.5 py-1 border-r border-b border-skybrand-200/80 max-w-[210px] cursor-text"
                        onClick={() => {
                          selectCell(14, rowIdx, e.admin_notes || '');
                          if (editingNoteId !== e.id) {
                            setEditingNoteId(e.id);
                            setNoteDraft(e.admin_notes || '');
                          }
                        }}
                      >
                        {editingNoteId === e.id ? (
                          <input
                            autoFocus
                            type="text"
                            value={noteDraft}
                            onChange={(ev) => setNoteDraft(ev.target.value)}
                            onBlur={() => saveNote(e.id, noteDraft)}
                            onKeyDown={(ev) => {
                              if (ev.key === 'Enter') saveNote(e.id, noteDraft);
                              if (ev.key === 'Escape') setEditingNoteId(null);
                            }}
                            placeholder="Add follow-up note..."
                            className="w-full rounded border border-skybrand-500 bg-white px-2 py-0.5 text-[12px] focus:outline-none focus:ring-2 focus:ring-skybrand-200"
                          />
                        ) : (
                          <span
                            className={`block truncate px-1.5 py-0.5 text-[12px] ${
                              e.admin_notes ? 'text-[#0C4A6E]' : 'text-slate-400 italic'
                            }`}
                            title={e.admin_notes || 'Click to add note'}
                          >
                            {savingNoteId === e.id ? 'Saving...' : e.admin_notes || '+ Add note'}
                          </span>
                        )}
                      </td>

                      {/* P: Actions */}
                      <td className="px-1.5 py-1 border-b border-skybrand-200/80 whitespace-nowrap print-hide">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedRow(e)}
                            className="p-1.5 rounded hover:bg-skybrand-100 text-[#0C4A6E]"
                            title="View full enquiry"
                            aria-label="View enquiry details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => remove(e.id)}
                            className="p-1.5 rounded hover:bg-slate-200 text-[#0C4A6E]"
                            title="Delete enquiry"
                            aria-label="Delete enquiry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Excel Status & Totals Bar */}
        <div className="bg-skybrand-500 text-white px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium border-t border-skybrand-400/50">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
            <span>
              Total: <strong className="text-skybrand-100">{enquiries.length}</strong>
            </span>
            <span>
              Showing: <strong className="text-white">{filteredStats.total}</strong>
            </span>
            <span className="text-skybrand-200">|</span>
            <span>
              New: <strong className="text-white">{filteredStats.new}</strong>
            </span>
            <span>
              Contacted: <strong className="text-white">{filteredStats.contacted}</strong>
            </span>
            <span>
              Enrolled: <strong className="text-white">{filteredStats.enrolled}</strong>
            </span>
            <span>
              Closed: <strong className="text-skybrand-100">{filteredStats.closed}</strong>
            </span>
            <span className="text-skybrand-200 hidden sm:inline">|</span>
            <span className="hidden sm:inline">
              Mail Delivered: <strong className="text-white">{filteredStats.emailed}</strong>
            </span>
          </div>
          <span className="text-[10px] text-skybrand-100 print-hide">
            Sheet1 • Course &amp; Contact Enquiries
          </span>
        </div>
      </div>

      {/* Full Enquiry Detail Slide-Over Drawer */}
      {selectedRow && (
        <div className="fixed inset-0 z-50 flex justify-end print-hide">
          <div className="fixed inset-0 bg-skybrand-900/30" onClick={() => setSelectedRow(null)} />
          <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
            <div className="px-5 py-4 bg-skybrand-500 text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-skybrand-100">
                  ENQ-{String(selectedRow.id).padStart(4, '0')}
                </p>
                <h3 className="text-lg font-bold leading-snug">{selectedRow.full_name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                className="p-1.5 rounded-lg hover:bg-white/10"
                aria-label="Close drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm">
              {/* Quick Actions */}
              <div className="grid grid-cols-3 gap-2">
                <a
                  href={`tel:${selectedRow.mobile}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-skybrand-500 text-white py-2 text-xs font-semibold hover:bg-skybrand-600"
                >
                  <Phone className="w-3.5 h-3.5" /> Call
                </a>
                <a
                  href={getWhatsAppUrl(
                    selectedRow.mobile,
                    `Hello ${selectedRow.full_name}, thank you for contacting Ayush Technologies.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-skybrand-100 text-[#0C4A6E] py-2 text-xs font-semibold hover:bg-skybrand-200"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
                <a
                  href={`mailto:${selectedRow.email}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-skybrand-300/80 text-[#0C4A6E] py-2 text-xs font-semibold hover:border-skybrand-500"
                >
                  <Mail className="w-3.5 h-3.5" /> Email
                </a>
              </div>

              <div className="rounded-xl border border-skybrand-200/80 divide-y divide-slate-100 text-xs">
                {[
                  ['Submitted On', `${formatIstDate(selectedRow.created_at)} • ${formatIstTime(selectedRow.created_at)} IST`],
                  ['Enquiry Type', selectedRow.enquiry_type],
                  ['Selected Course', selectedRow.selected_course_title || 'General'],
                  ['Mobile', selectedRow.mobile],
                  ['Email', selectedRow.email],
                  ['College', selectedRow.college_name || '—'],
                  ['Year / Semester', selectedRow.current_year_semester || '—'],
                  ['Address / City', selectedRow.address || '—'],
                  ['Mail Delivered', selectedRow.email_sent ? 'Yes (Company & Student)' : 'Pending / Not Sent'],
                ].map(([label, val]) => (
                  <div key={label} className="px-3.5 py-2.5 flex justify-between gap-4">
                    <span className="font-semibold text-ink-subtle shrink-0">{label}</span>
                    <span className="text-right text-[#0C4A6E] font-medium capitalize break-words">
                      {val}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-xs font-semibold text-ink-subtle uppercase tracking-wider mb-1.5">
                  Message
                </p>
                <div className="rounded-xl bg-skybrand-50/70 border border-skybrand-200 p-3.5 text-xs text-[#0C4A6E] whitespace-pre-wrap leading-relaxed">
                  {selectedRow.message || 'No message provided.'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-subtle uppercase tracking-wider mb-1.5">
                  Status
                </label>
                <select
                  value={selectedRow.status}
                  onChange={(ev) => updateStatus(selectedRow.id, ev.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 text-xs ${getStatusClass(selectedRow.status)}`}
                >
                  <option value="new" className="bg-white text-[#0C4A6E]">New</option>
                  <option value="contacted" className="bg-white text-[#0C4A6E]">Contacted</option>
                  <option value="enrolled" className="bg-white text-[#0C4A6E]">Enrolled</option>
                  <option value="closed" className="bg-white text-[#0C4A6E]">Closed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-subtle uppercase tracking-wider mb-1.5">
                  Admin Follow-Up Notes
                </label>
                <textarea
                  rows={4}
                  defaultValue={selectedRow.admin_notes || ''}
                  key={`note-${selectedRow.id}`}
                  onBlur={(ev) => saveNote(selectedRow.id, ev.target.value)}
                  placeholder="Write callback summary, batch preference, or follow-up date..."
                  className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-xs focus:outline-none focus:border-skybrand-500 focus:ring-2 focus:ring-skybrand-200"
                />
                <p className="text-[11px] text-ink-subtle mt-1">Auto-saves when you click outside.</p>
              </div>
            </div>

            <div className="p-4 border-t border-skybrand-200/80 flex items-center justify-between">
              <button
                type="button"
                onClick={() => remove(selectedRow.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-skybrand-300/80 text-xs font-semibold text-[#0C4A6E] hover:bg-slate-100"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                className="px-4 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600"
              >
                Done
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
