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

const STATUS_OPTIONS = ['new', 'reviewing', 'shortlisted', 'accepted', 'rejected'];

const COLUMNS = [
  { key: 'id', label: 'Ref ID', width: 'w-[92px]', sortable: true },
  { key: 'created_at', label: 'Date', width: 'w-[112px]', sortable: true },
  { key: 'time', label: 'Time (IST)', width: 'w-[96px]', sortable: false },
  { key: 'full_name', label: 'Applicant Name', width: 'w-[170px]', sortable: true },
  { key: 'phone', label: 'Phone', width: 'w-[148px]', sortable: false },
  { key: 'email', label: 'Email', width: 'w-[205px]', sortable: true },
  { key: 'preferred_domain', label: 'Domain', width: 'w-[175px]', sortable: true },
  { key: 'college', label: 'College', width: 'w-[180px]', sortable: true },
  { key: 'branch', label: 'Branch', width: 'w-[125px]', sortable: true },
  { key: 'current_semester', label: 'Semester', width: 'w-[96px]', sortable: false },
  { key: 'resume', label: 'Resume', width: 'w-[106px]', sortable: false },
  { key: 'message', label: 'Message', width: 'w-[185px]', sortable: false },
  { key: 'email_sent', label: 'Mail', width: 'w-[82px]', sortable: true },
  { key: 'status', label: 'Status', width: 'w-[126px]', sortable: true },
  { key: 'admin_notes', label: 'Admin Notes (Click to Edit)', width: 'w-[210px]', sortable: false },
  { key: 'actions', label: 'Actions', width: 'w-[84px]', sortable: false },
];

export default function AdminApplications() {
  const { notify } = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [domainFilter, setDomainFilter] = useState('all');
  const [datePreset, setDatePreset] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortKey, setSortKey] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const [compact, setCompact] = useState(true);

  const [activeCell, setActiveCell] = useState({ ref: 'A1', value: '' });
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNoteId, setSavingNoteId] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);

  const load = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const r = await api.get('/admin/applications');
      setApplications(r.applications || []);
      setLastSynced(new Date());
    } catch {
      notify('Could not load applications.', 'error');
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

  const domainOptions = useMemo(() => {
    const set = new Set();
    applications.forEach((a) => {
      if (a.preferred_domain) set.add(a.preferred_domain.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [applications]);

  const overallStats = useMemo(() => {
    const s = { total: applications.length, today: 0, new: 0, reviewing: 0, shortlisted: 0, accepted: 0, rejected: 0 };
    for (const a of applications) {
      if (toIstDateKey(a.created_at) === todayKey) s.today += 1;
      if (s[a.status] !== undefined) s[a.status] += 1;
    }
    return s;
  }, [applications, todayKey]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = applications.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (domainFilter !== 'all' && (a.preferred_domain || '').trim() !== domainFilter) return false;

      const dk = toIstDateKey(a.created_at);
      if (datePreset === 'today' && dk !== todayKey) return false;
      if (datePreset === '7d' && (!dk || dk < weekStartKey)) return false;
      if (datePreset === 'month' && (!dk || dk < monthStartKey)) return false;
      if (datePreset === 'custom') {
        if (dateFrom && (!dk || dk < dateFrom)) return false;
        if (dateTo && (!dk || dk > dateTo)) return false;
      }

      if (q) {
        const refId = `int-${String(a.id).padStart(4, '0')}`;
        const hay = [
          refId,
          a.id,
          a.full_name,
          a.email,
          a.phone,
          a.preferred_domain,
          a.college,
          a.branch,
          a.current_semester,
          a.message,
          a.admin_notes,
          a.status,
          formatIstDate(a.created_at),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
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
  }, [applications, search, statusFilter, domainFilter, datePreset, dateFrom, dateTo, sortKey, sortDir, todayKey, weekStartKey, monthStartKey]);

  const filteredStats = useMemo(() => {
    const s = { total: filteredRows.length, new: 0, reviewing: 0, shortlisted: 0, accepted: 0, rejected: 0, withResume: 0 };
    for (const a of filteredRows) {
      if (s[a.status] !== undefined) s[a.status] += 1;
      if (a.resume_stored_name) s.withResume += 1;
    }
    return s;
  }, [filteredRows]);

  const activeFilterCount =
    (search.trim() ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (domainFilter !== 'all' ? 1 : 0) +
    (datePreset !== 'all' ? 1 : 0);

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setDomainFilter('all');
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
      await api.patch(`/admin/applications/${id}`, { status });
      setApplications((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      if (selectedRow?.id === id) setSelectedRow((r) => (r ? { ...r, status } : r));
      notify('Application status updated.', 'success');
    } catch {
      notify('Failed to update status.', 'error');
    }
  };

  const saveNote = async (id, nextText) => {
    const current = applications.find((a) => a.id === id);
    setEditingNoteId(null);
    if (!current || (current.admin_notes || '') === nextText.trim()) return;
    setSavingNoteId(id);
    try {
      await api.patch(`/admin/applications/${id}`, { admin_notes: nextText.trim() });
      setApplications((prev) => prev.map((r) => (r.id === id ? { ...r, admin_notes: nextText.trim() } : r)));
      if (selectedRow?.id === id) setSelectedRow((r) => (r ? { ...r, admin_notes: nextText.trim() } : r));
      notify('Note saved.', 'success');
    } catch {
      notify('Failed to save note.', 'error');
    } finally {
      setSavingNoteId(null);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this application permanently?')) return;
    try {
      await api.delete(`/admin/applications/${id}`);
      setApplications((prev) => prev.filter((r) => r.id !== id));
      if (selectedRow?.id === id) setSelectedRow(null);
      notify('Application deleted.', 'success');
    } catch {
      notify('Could not delete application.', 'error');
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
      'Applicant Name',
      'Phone',
      'Email',
      'Preferred Domain',
      'College',
      'Branch',
      'Current Semester',
      'Resume File',
      'Message',
      'Email Delivered',
      'Status',
      'Admin Notes',
    ];
    const rows = filteredRows.map((a, idx) => [
      idx + 1,
      `INT-${String(a.id).padStart(4, '0')}`,
      formatIstDate(a.created_at),
      formatIstTime(a.created_at),
      a.full_name || '',
      a.phone || '',
      a.email || '',
      a.preferred_domain || '',
      a.college || '',
      a.branch || '',
      a.current_semester || '',
      a.resume_original_name || (a.resume_stored_name ? 'Uploaded' : 'None'),
      a.message || '',
      a.email_sent ? 'Yes' : 'No',
      a.status || '',
      a.admin_notes || '',
    ]);
    downloadExcelCsv(`ayush-internship-applications-${todayKey || 'export'}.csv`, headers, rows);
    notify(`Exported ${filteredRows.length} applications for Excel.`, 'success');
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print-hide">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-skybrand-100 text-skybrand-600 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0C4A6E] leading-tight">
              Internship Applications Sheet (Excel View)
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
              Filter by domain, date, or status • Download resumes • Export directly to Excel
              {lastSynced && (
                <span className="ml-2 text-[11px] text-ink-subtle">• Synced {formatIstTime(lastSynced)}</span>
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

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 print-hide">
        {[
          { label: 'Total', value: overallStats.total, onClick: resetFilters, active: activeFilterCount === 0 },
          { label: 'Filtered', value: filteredRows.length, highlight: activeFilterCount > 0 },
          { label: 'Today', value: overallStats.today, onClick: () => setDatePreset(datePreset === 'today' ? 'all' : 'today'), active: datePreset === 'today' },
          { label: 'New', value: overallStats.new, onClick: () => setStatusFilter(statusFilter === 'new' ? 'all' : 'new'), active: statusFilter === 'new' },
          { label: 'Reviewing', value: overallStats.reviewing, onClick: () => setStatusFilter(statusFilter === 'reviewing' ? 'all' : 'reviewing'), active: statusFilter === 'reviewing' },
          { label: 'Shortlisted', value: overallStats.shortlisted, onClick: () => setStatusFilter(statusFilter === 'shortlisted' ? 'all' : 'shortlisted'), active: statusFilter === 'shortlisted' },
          { label: 'Accepted', value: overallStats.accepted, onClick: () => setStatusFilter(statusFilter === 'accepted' ? 'all' : 'accepted'), active: statusFilter === 'accepted' },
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

      {/* Filters */}
      <div className="bg-white rounded-xl border border-skybrand-300/80 p-3 space-y-2.5 print-hide">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="app-search"
              name="app-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, email, domain, college, branch, Ref ID..."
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
              <option key={st} value={st}>
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by domain"
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            className="rounded-lg border border-skybrand-300/80 bg-white px-2.5 py-1.5 text-xs font-medium max-w-[190px] focus:outline-none focus:border-skybrand-500"
          >
            <option value="all">All Domains</option>
            {domainOptions.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setCompact((c) => !c)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-skybrand-300/80 bg-slate-50 text-xs font-medium text-[#0C4A6E] hover:bg-skybrand-50"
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
        </div>
      </div>

      {/* Spreadsheet Container */}
      <div className="bg-white rounded-xl border border-skybrand-300/80 shadow-sm overflow-hidden print-area">
        <div className="hidden print:block px-4 py-3 border-b border-skybrand-300/80">
          <h1 className="text-lg font-bold text-[#0C4A6E]">
            Ayush Technologies — Internship Applications Register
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

        <div className="overflow-x-auto max-h-[64vh] overflow-y-auto">
          <table className="w-max min-w-full border-collapse text-left">
            <thead className="sticky top-0 z-20">
              <tr className="bg-skybrand-50 text-[10px] font-mono text-skybrand-700 select-none">
                <th className="sticky left-0 z-30 w-10 bg-skybrand-100 border-r border-b border-skybrand-300/80 text-center py-0.5">#</th>
                {COLUMNS.map((col, idx) => (
                  <th
                    key={`let-${col.key}`}
                    className={`border-r border-b border-skybrand-300/80 text-center py-0.5 font-semibold ${col.width} ${col.key === 'actions' ? 'print-hide' : ''}`}
                  >
                    {columnLetter(idx)}
                  </th>
                ))}
              </tr>
              <tr className="bg-skybrand-500 text-white text-[11px] uppercase tracking-wider">
                <th className="sticky left-0 z-30 w-10 bg-skybrand-600 border-r border-b border-skybrand-400/50 text-center py-2 font-semibold">Sl</th>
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
                            sortDir === 'asc' ? <ArrowUp className="w-3 h-3 text-skybrand-100" /> : <ArrowDown className="w-3 h-3 text-skybrand-100" />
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
                  <td colSpan={COLUMNS.length + 1} className="py-12 text-center text-sm text-ink-muted">Loading applications sheet...</td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length + 1} className="py-12 text-center text-sm text-ink-muted">
                    {applications.length === 0 ? 'No internship applications received yet.' : 'No applications match your current filters.'}
                  </td>
                </tr>
              ) : (
                filteredRows.map((a, rowIdx) => {
                  const refId = `INT-${String(a.id).padStart(4, '0')}`;
                  const waUrl = getWhatsAppUrl(
                    a.phone,
                    `Hello ${a.full_name}, thank you for applying for the ${a.preferred_domain} internship at Ayush Technologies.`
                  );
                  return (
                    <tr
                      key={a.id}
                      className={`group even:bg-[#F7FBFF] hover:bg-skybrand-100/45 transition-colors ${
                        selectedRow?.id === a.id ? 'bg-skybrand-100/70' : 'bg-white'
                      }`}
                    >
                      <td className="sticky left-0 z-10 w-10 bg-skybrand-50 group-hover:bg-skybrand-100 border-r border-b border-skybrand-300/80 text-center font-mono text-[11px] font-semibold text-ink-subtle tabular-nums select-none">
                        {rowIdx + 1}
                      </td>
                      <td onClick={() => selectCell(0, rowIdx, refId)} className={`${cellPad} border-r border-b border-skybrand-200/80 font-mono font-bold text-[#0C4A6E] whitespace-nowrap cursor-cell`}>{refId}</td>
                      <td onClick={() => selectCell(1, rowIdx, formatIstDate(a.created_at))} className={`${cellPad} border-r border-b border-skybrand-200/80 font-medium text-[#0C4A6E] whitespace-nowrap tabular-nums cursor-cell`}>{formatIstDate(a.created_at)}</td>
                      <td onClick={() => selectCell(2, rowIdx, formatIstTime(a.created_at))} className={`${cellPad} border-r border-b border-skybrand-200/80 text-ink-subtle whitespace-nowrap tabular-nums cursor-cell`}>{formatIstTime(a.created_at)}</td>
                      <td onClick={() => selectCell(3, rowIdx, a.full_name)} className={`${cellPad} border-r border-b border-skybrand-200/80 font-semibold text-[#0C4A6E] max-w-[170px] truncate cursor-cell`} title={a.full_name}>{a.full_name}</td>
                      <td onClick={() => selectCell(4, rowIdx, a.phone)} className={`${cellPad} border-r border-b border-skybrand-200/80 whitespace-nowrap cursor-cell`}>
                        <div className="flex items-center justify-between gap-1.5">
                          <a href={`tel:${a.phone}`} className="font-mono text-[#0C4A6E] hover:text-skybrand-700">{a.phone}</a>
                          <div className="flex items-center gap-0.5 print-hide opacity-60 group-hover:opacity-100">
                            <button type="button" onClick={(ev) => { ev.stopPropagation(); copyText(a.phone, 'Phone number'); }} className="p-0.5 rounded hover:bg-white" title="Copy phone"><Copy className="w-3 h-3" /></button>
                            {waUrl && (
                              <a href={waUrl} target="_blank" rel="noreferrer" onClick={(ev) => ev.stopPropagation()} className="p-0.5 rounded hover:bg-white text-skybrand-700" title="WhatsApp">
                                <MessageCircle className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </td>
                      <td onClick={() => selectCell(5, rowIdx, a.email)} className={`${cellPad} border-r border-b border-skybrand-200/80 max-w-[205px] truncate cursor-cell`} title={a.email}>
                        <a href={`mailto:${a.email}`} className="text-skybrand-700 hover:underline">{a.email}</a>
                      </td>
                      <td onClick={() => selectCell(6, rowIdx, a.preferred_domain)} className={`${cellPad} border-r border-b border-skybrand-200/80 font-semibold text-skybrand-700 max-w-[175px] truncate cursor-cell`} title={a.preferred_domain}>{a.preferred_domain}</td>
                      <td onClick={() => selectCell(7, rowIdx, a.college)} className={`${cellPad} border-r border-b border-skybrand-200/80 text-ink-soft max-w-[180px] truncate cursor-cell`} title={a.college}>{a.college}</td>
                      <td onClick={() => selectCell(8, rowIdx, a.branch)} className={`${cellPad} border-r border-b border-skybrand-200/80 text-ink-soft whitespace-nowrap cursor-cell`}>{a.branch}</td>
                      <td onClick={() => selectCell(9, rowIdx, a.current_semester)} className={`${cellPad} border-r border-b border-skybrand-200/80 text-ink-soft whitespace-nowrap cursor-cell`}>{a.current_semester}</td>
                      <td className={`${cellPad} border-r border-b border-skybrand-200/80 whitespace-nowrap`}>
                        {a.resume_stored_name ? (
                          <a
                            href={api.downloadUrl(`/admin/applications/${a.id}/resume`)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-skybrand-500 text-white text-[10px] font-semibold hover:bg-skybrand-600"
                          >
                            <Download className="w-3 h-3 text-skybrand-100" /> Resume
                          </a>
                        ) : (
                          <span className="text-[11px] text-ink-subtle">No file</span>
                        )}
                      </td>
                      <td onClick={() => selectCell(11, rowIdx, a.message || '—')} className={`${cellPad} border-r border-b border-skybrand-200/80 text-ink-muted max-w-[185px] truncate cursor-cell`} title={a.message || ''}>{a.message || '—'}</td>
                      <td onClick={() => selectCell(12, rowIdx, a.email_sent ? 'Sent' : 'Not Sent')} className={`${cellPad} border-r border-b border-skybrand-200/80 text-center whitespace-nowrap cursor-cell`}>
                        {a.email_sent ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-skybrand-700 bg-skybrand-100 px-1.5 py-0.5 rounded">
                            <Check className="w-2.5 h-2.5" /> Sent
                          </span>
                        ) : (
                          <span className="text-[10px] text-ink-subtle">—</span>
                        )}
                      </td>
                      <td className="px-1.5 py-1 border-r border-b border-skybrand-200/80 whitespace-nowrap">
                        <select
                          aria-label={`Status for ${a.full_name}`}
                          value={a.status}
                          onChange={(ev) => updateStatus(a.id, ev.target.value)}
                          className={`w-full rounded-md border px-2 py-1 text-[11px] focus:outline-none cursor-pointer ${getStatusClass(a.status)}`}
                        >
                          <option value="new" className="bg-white text-[#0C4A6E]">New</option>
                          <option value="reviewing" className="bg-white text-[#0C4A6E]">Reviewing</option>
                          <option value="shortlisted" className="bg-white text-[#0C4A6E]">Shortlisted</option>
                          <option value="accepted" className="bg-white text-[#0C4A6E]">Accepted</option>
                          <option value="rejected" className="bg-white text-[#0C4A6E]">Rejected</option>
                        </select>
                      </td>
                      <td
                        className="px-1.5 py-1 border-r border-b border-skybrand-200/80 max-w-[210px] cursor-text"
                        onClick={() => {
                          selectCell(14, rowIdx, a.admin_notes || '');
                          if (editingNoteId !== a.id) {
                            setEditingNoteId(a.id);
                            setNoteDraft(a.admin_notes || '');
                          }
                        }}
                      >
                        {editingNoteId === a.id ? (
                          <input
                            autoFocus
                            type="text"
                            value={noteDraft}
                            onChange={(ev) => setNoteDraft(ev.target.value)}
                            onBlur={() => saveNote(a.id, noteDraft)}
                            onKeyDown={(ev) => {
                              if (ev.key === 'Enter') saveNote(a.id, noteDraft);
                              if (ev.key === 'Escape') setEditingNoteId(null);
                            }}
                            placeholder="Add note..."
                            className="w-full rounded border border-skybrand-500 bg-white px-2 py-0.5 text-[12px] focus:outline-none focus:ring-2 focus:ring-skybrand-200"
                          />
                        ) : (
                          <span className={`block truncate px-1.5 py-0.5 text-[12px] ${a.admin_notes ? 'text-[#0C4A6E]' : 'text-slate-400 italic'}`}>
                            {savingNoteId === a.id ? 'Saving...' : a.admin_notes || '+ Add note'}
                          </span>
                        )}
                      </td>
                      <td className="px-1.5 py-1 border-b border-skybrand-200/80 whitespace-nowrap print-hide">
                        <div className="flex items-center justify-center gap-1">
                          <button type="button" onClick={() => setSelectedRow(a)} className="p-1.5 rounded hover:bg-skybrand-100 text-[#0C4A6E]" title="View details">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => remove(a.id)} className="p-1.5 rounded hover:bg-slate-200 text-[#0C4A6E]" title="Delete">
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

        {/* Bottom Status Bar */}
        <div className="bg-skybrand-500 text-white px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium border-t border-skybrand-400/50">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
            <span>Total: <strong className="text-skybrand-100">{applications.length}</strong></span>
            <span>Showing: <strong className="text-white">{filteredStats.total}</strong></span>
            <span className="text-skybrand-200">|</span>
            <span>New: <strong className="text-white">{filteredStats.new}</strong></span>
            <span>Reviewing: <strong className="text-white">{filteredStats.reviewing}</strong></span>
            <span>Shortlisted: <strong className="text-white">{filteredStats.shortlisted}</strong></span>
            <span>Accepted: <strong className="text-white">{filteredStats.accepted}</strong></span>
            <span>Rejected: <strong className="text-skybrand-100">{filteredStats.rejected}</strong></span>
            <span className="text-skybrand-200 hidden sm:inline">|</span>
            <span className="hidden sm:inline">Resumes: <strong className="text-white">{filteredStats.withResume}</strong></span>
          </div>
          <span className="text-[10px] text-skybrand-100 print-hide">Sheet2 • Internship Applications</span>
        </div>
      </div>

      {/* Detail Slide-Over */}
      {selectedRow && (
        <div className="fixed inset-0 z-50 flex justify-end print-hide">
          <div className="fixed inset-0 bg-skybrand-900/30" onClick={() => setSelectedRow(null)} />
          <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
            <div className="px-5 py-4 bg-skybrand-500 text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-skybrand-100">
                  INT-{String(selectedRow.id).padStart(4, '0')}
                </p>
                <h3 className="text-lg font-bold leading-snug">{selectedRow.full_name}</h3>
              </div>
              <button type="button" onClick={() => setSelectedRow(null)} className="p-1.5 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm">
              <div className="grid grid-cols-3 gap-2">
                <a href={`tel:${selectedRow.phone}`} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-skybrand-500 text-white py-2 text-xs font-semibold hover:bg-skybrand-600">
                  <Phone className="w-3.5 h-3.5" /> Call
                </a>
                <a
                  href={getWhatsAppUrl(selectedRow.phone, `Hello ${selectedRow.full_name}, regarding your ${selectedRow.preferred_domain} internship application at Ayush Technologies.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-skybrand-100 text-[#0C4A6E] py-2 text-xs font-semibold hover:bg-skybrand-200"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
                <a href={`mailto:${selectedRow.email}`} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-skybrand-300/80 text-[#0C4A6E] py-2 text-xs font-semibold hover:border-skybrand-500">
                  <Mail className="w-3.5 h-3.5" /> Email
                </a>
              </div>

              {selectedRow.resume_stored_name && (
                <a
                  href={api.downloadUrl(`/admin/applications/${selectedRow.id}/resume`)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-skybrand-500 text-white py-2.5 text-xs font-bold hover:bg-skybrand-600"
                >
                  <Download className="w-4 h-4" /> Download Resume ({selectedRow.resume_original_name || 'file'})
                </a>
              )}

              <div className="rounded-xl border border-skybrand-200/80 divide-y divide-slate-100 text-xs">
                {[
                  ['Applied On', `${formatIstDate(selectedRow.created_at)} • ${formatIstTime(selectedRow.created_at)} IST`],
                  ['Domain', selectedRow.preferred_domain],
                  ['Phone', selectedRow.phone],
                  ['Email', selectedRow.email],
                  ['College', selectedRow.college],
                  ['Branch', selectedRow.branch],
                  ['Semester', selectedRow.current_semester],
                  ['Mail Delivered', selectedRow.email_sent ? 'Yes' : 'Pending / Not Sent'],
                ].map(([label, val]) => (
                  <div key={label} className="px-3.5 py-2.5 flex justify-between gap-4">
                    <span className="font-semibold text-ink-subtle shrink-0">{label}</span>
                    <span className="text-right text-[#0C4A6E] font-medium break-words">{val}</span>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-xs font-semibold text-ink-subtle uppercase tracking-wider mb-1.5">Applicant Message</p>
                <div className="rounded-xl bg-skybrand-50/70 border border-skybrand-200 p-3.5 text-xs text-[#0C4A6E] whitespace-pre-wrap">
                  {selectedRow.message || 'No message provided.'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-subtle uppercase tracking-wider mb-1.5">Status</label>
                <select
                  value={selectedRow.status}
                  onChange={(ev) => updateStatus(selectedRow.id, ev.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 text-xs ${getStatusClass(selectedRow.status)}`}
                >
                  <option value="new" className="bg-white text-[#0C4A6E]">New</option>
                  <option value="reviewing" className="bg-white text-[#0C4A6E]">Reviewing</option>
                  <option value="shortlisted" className="bg-white text-[#0C4A6E]">Shortlisted</option>
                  <option value="accepted" className="bg-white text-[#0C4A6E]">Accepted</option>
                  <option value="rejected" className="bg-white text-[#0C4A6E]">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-subtle uppercase tracking-wider mb-1.5">Admin Notes</label>
                <textarea
                  rows={4}
                  defaultValue={selectedRow.admin_notes || ''}
                  key={`app-note-${selectedRow.id}`}
                  onBlur={(ev) => saveNote(selectedRow.id, ev.target.value)}
                  placeholder="Write review remarks..."
                  className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-xs focus:outline-none focus:border-skybrand-500 focus:ring-2 focus:ring-skybrand-200"
                />
              </div>
            </div>

            <div className="p-4 border-t border-skybrand-200/80 flex items-center justify-between">
              <button type="button" onClick={() => remove(selectedRow.id)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-skybrand-300/80 text-xs font-semibold text-[#0C4A6E] hover:bg-slate-100">
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
              <button type="button" onClick={() => setSelectedRow(null)} className="px-4 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600">
                Done
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
