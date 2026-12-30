import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Check,
  ExternalLink,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  ArrowLeft,
  Trophy,
  X,
  RotateCcw,
  AlertCircle,
  SlidersHorizontal,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';
import TechIcon from '../../components/common/TechIcon.jsx';

function fmtHoursMinutes(mins = 0) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (!h) return `${m}m`;
  if (!m) return `${h}h`;
  return `${h}h ${m}m`;
}

function fmtShortDate(dateKey) {
  const d = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateKey;
  return d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase();
}

export default function RoadmapPage() {
  const { notify } = useToast();
  const [data, setData] = useState(null);
  const [selectedSlugs, setSelectedSlugs] = useState(['dsa-sheet', 'mern-sheet']);
  const [durationDays, setDurationDays] = useState(30);
  const [dailyTarget, setDailyTarget] = useState(3);
  const [title, setTitle] = useState('My Full Stack + DSA Study Plan');
  const [saving, setSaving] = useState(false);

  const [showEditor, setShowEditor] = useState(false);
  const [showTodayModal, setShowTodayModal] = useState(false);
  const [showBacklogModal, setShowBacklogModal] = useState(false);
  const [weekOpen, setWeekOpen] = useState(true);
  const [calCursor, setCalCursor] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });

  const load = () => {
    api.get('/student/roadmap').then((res) => {
      setData(res);
      if (res.roadmap) {
        setTitle(res.roadmap.title);
        setSelectedSlugs(res.roadmap.sheet_slugs || ['dsa-sheet']);
        setDurationDays(res.roadmap.duration_days || 30);
        setDailyTarget(res.roadmap.daily_target || 3);
      } else {
        setShowEditor(true);
      }
    });
  };

  useEffect(() => {
    load();
  }, []);

  const toggleSlug = (slug) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const generate = async (e) => {
    e.preventDefault();
    if (!selectedSlugs.length) {
      notify('Select at least one practice track.', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.post('/student/roadmap', {
        title,
        sheet_slugs: selectedSlugs,
        duration_days: Number(durationDays),
        daily_target: Number(dailyTarget),
      });
      notify('Day-wise roadmap generated!', 'success');
      setShowEditor(false);
      load();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleProblem = async (p) => {
    await api.post(`/student/problems/${p.id}/progress`, { is_solved: !p.progress?.is_solved });
    load();
  };

  const dayByDate = useMemo(() => {
    const m = new Map();
    for (const d of data?.days || []) m.set(d.date, d);
    return m;
  }, [data]);

  if (!data) return <div className="py-16 text-center text-sm text-ink-muted">Loading roadmap...</div>;

  const days = data.days || [];
  const backlog = data.backlogProblems || [];
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayPlan =
    days.find((d) => d.date === todayKey) ||
    days.find((d) => d.solved < d.total) ||
    days[0] ||
    null;

  const upcomingWindow = (() => {
    const startIdx = days.findIndex((d) => d.date >= todayKey);
    const idx = startIdx === -1 ? Math.max(0, days.length - 7) : Math.max(0, startIdx);
    return days.slice(idx, idx + 7);
  })();

  // Monthly Timeline Calendar Cells
  const calYear = calCursor.getFullYear();
  const calMonth = calCursor.getMonth();
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const calLabel = calCursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const calCells = [];
  for (let i = 0; i < firstDay; i++) calCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    calCells.push({ day: d, key, plan: dayByDate.get(key) || null, isToday: key === todayKey });
  }

  return (
    <div className="space-y-5 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C4A6E]">
            Your Personalized <span className="text-skybrand-500">Day-Wise Roadmap</span>
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Combine DSA, DP, Full Stack / MERN, Python, DBMS &amp; SQL, or Java into a focused daily schedule.
          </p>
        </div>
        <Link
          to="/student/sheets/dsa-sheet"
          className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#0C4A6E] border border-skybrand-300/80 bg-white rounded-lg px-3.5 py-2 hover:border-skybrand-500"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to DSA Sheet
        </Link>
      </div>

      {/* Active Plan Control Bar */}
      {data.roadmap && (
        <div className="bg-white rounded-2xl border border-skybrand-200/80 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-skybrand-100 text-skybrand-700 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-[#0C4A6E] truncate">{data.roadmap.title}</h2>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700">
                    Active
                  </span>
                </div>
                <p className="text-xs text-ink-muted mt-0.5">
                  {days.length} scheduled days • {data.roadmap.daily_target} questions/day •{' '}
                  {data.stats?.solved || 0}/{data.stats?.total || 0} completed ({data.stats?.percent || 0}%)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowEditor((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-skybrand-300/80 bg-white px-3.5 py-2 text-xs font-semibold text-[#0C4A6E] hover:border-skybrand-500 hover:bg-skybrand-50"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {showEditor ? 'Hide Editor' : 'Edit / Create New Plan'}
            </button>
          </div>

          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-skybrand-500 transition-all duration-500"
              style={{ width: `${data.stats?.percent || 0}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(data.roadmap.sheet_slugs || []).map((slug) => {
              const sh = (data.sheets || []).find((s) => s.slug === slug);
              return (
                <span key={slug} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-[#0C4A6E] text-[11px] font-medium">
                  <TechIcon name={sh?.title || slug} className="w-3.5 h-3.5 text-skybrand-600" />
                  {sh?.title || slug}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Plan Generator / Editor Card */}
      {showEditor && (
        <form onSubmit={generate} className="bg-white rounded-2xl border border-skybrand-300 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0C4A6E]">
              {data.roadmap ? 'Update / Regenerate Roadmap Plan' : 'Build Your Day-Wise Plan'}
            </h3>
            {data.roadmap && (
              <button type="button" onClick={() => setShowEditor(false)} className="p-1 rounded hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="rm-title" className="block text-xs font-semibold mb-1">Plan Title</label>
              <input
                id="rm-title"
                name="rm-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
              />
            </div>
            <div>
              <label htmlFor="rm-days" className="block text-xs font-semibold mb-1">Duration (Days)</label>
              <select
                id="rm-days"
                name="rm-days"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm bg-white"
              >
                {[14, 21, 30, 45, 60, 90, 120].map((d) => (
                  <option key={d} value={d}>{d} Days</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="rm-target" className="block text-xs font-semibold mb-1">Questions Per Day</label>
              <select
                id="rm-target"
                name="rm-target"
                value={dailyTarget}
                onChange={(e) => setDailyTarget(e.target.value)}
                className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm bg-white"
              >
                {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                  <option key={n} value={n}>{n} problems / day</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold mb-2">Choose Tracks to Include</p>
            <div className="flex flex-wrap gap-2">
              {(data.sheets || []).map((sh) => {
                const active = selectedSlugs.includes(sh.slug);
                return (
                  <button
                    key={sh.slug}
                    type="button"
                    onClick={() => toggleSlug(sh.slug)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-skybrand-500 text-white border-skybrand-500'
                        : 'bg-white text-ink-soft border-skybrand-300/80 hover:border-skybrand-500'
                    }`}
                  >
                    <TechIcon name={sh.title} className={`w-3.5 h-3.5 ${active ? 'text-skybrand-100' : 'text-skybrand-600'}`} />
                    {sh.title}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-ink-muted mt-2">
              Your existing solved progress stays preserved automatically when you update or regenerate a plan.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-skybrand-500 text-white px-5 py-2.5 text-xs font-semibold hover:bg-skybrand-600 disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4 text-skybrand-100" />
            {saving ? 'Generating...' : data.roadmap ? 'Save & Regenerate Plan' : 'Generate Day-Wise Plan'}
          </button>
        </form>
      )}

      {/* Today's Goal Banner */}
      {todayPlan && (
        <div className="bg-white rounded-2xl border border-skybrand-300 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-[#0C4A6E]">
                Today&rsquo;s Goal — Day {todayPlan.day}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700 text-[11px] font-bold">
                <Clock className="w-3 h-3" /> {fmtHoursMinutes(todayPlan.estimated_minutes)}
              </span>
              <span className="text-xs text-ink-muted">
                {todayPlan.solved}/{todayPlan.total} solved
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-skybrand-500 transition-all"
                style={{ width: `${todayPlan.total ? Math.round((todayPlan.solved / todayPlan.total) * 100) : 0}%` }}
              />
            </div>
            <p className="text-[11px] text-ink-subtle truncate">
              Topics: {(todayPlan.topics || []).join(', ')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTodayModal(true)}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-skybrand-500 text-white px-5 py-2.5 text-xs font-semibold hover:bg-skybrand-600 transition-colors"
          >
            Start Today&rsquo;s Goal <ChevronRight className="w-4 h-4 text-skybrand-100" />
          </button>
        </div>
      )}

      {/* Backlog Catch-up Banner */}
      {backlog.length > 0 && (
        <div className="rounded-2xl border-2 border-skybrand-500 bg-skybrand-50/60 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#0C4A6E] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[#0C4A6E]">
                Backlog Catch-Up ({backlog.length} pending question{backlog.length === 1 ? '' : 's'})
              </h3>
              <p className="text-xs text-ink-muted">
                Finish missed questions from previous days to stay on track with your roadmap.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowBacklogModal(true)}
            className="shrink-0 px-4 py-2 rounded-lg border border-skybrand-500 bg-white text-xs font-semibold text-[#0C4A6E] hover:bg-skybrand-600 hover:text-white transition-colors"
          >
            View All ({backlog.length})
          </button>
        </div>
      )}

      {/* Weekly Schedule Accordion */}
      {upcomingWindow.length > 0 && (
        <div className="bg-white rounded-2xl border border-skybrand-200/80 overflow-hidden">
          <button
            type="button"
            onClick={() => setWeekOpen((o) => !o)}
            className="w-full px-5 py-3.5 flex items-center justify-between border-b border-slate-100 hover:bg-skybrand-50/40"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-skybrand-700 flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              Weekly Schedule ({upcomingWindow.length} days)
            </span>
            <ChevronDown className={`w-4 h-4 transition-transform ${weekOpen ? 'rotate-180' : ''}`} />
          </button>

          {weekOpen && (
            <div className="p-4 space-y-2.5">
              {upcomingWindow.map((d) => {
                const pct = d.total ? Math.round((d.solved / d.total) * 100) : 0;
                const badgeClass =
                  d.status === 'completed'
                    ? 'bg-skybrand-100 text-skybrand-600'
                    : d.status === 'today'
                    ? 'bg-skybrand-400 text-[#0C4A6E]'
                    : d.status === 'backlog'
                    ? 'bg-white border border-skybrand-500 text-[#0C4A6E]'
                    : 'bg-skybrand-50 text-skybrand-700 border border-skybrand-200';
                return (
                  <div
                    key={d.day}
                    className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center gap-3 ${
                      d.status === 'today' ? 'border-skybrand-400 bg-skybrand-50/40' : 'border-skybrand-200/80 bg-white'
                    }`}
                  >
                    <div className="sm:w-36 shrink-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                        {fmtShortDate(d.date)}
                      </p>
                      <p className="text-sm font-extrabold text-[#0C4A6E] flex items-center gap-1.5">
                        Day {d.day}
                        {d.is_sunday && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-ink-muted">
                            Sunday
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <p className="text-xs font-semibold text-[#0C4A6E] truncate">
                        {(d.topics || []).join(', ')}
                      </p>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full rounded-full bg-skybrand-500" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[11px] font-semibold text-ink-muted whitespace-nowrap">
                          {d.solved}/{d.total} ({pct}%) • {fmtHoursMinutes(d.estimated_minutes)}
                        </span>
                      </div>
                    </div>
                    <span className={`self-start sm:self-center shrink-0 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${badgeClass}`}>
                      {d.status === 'completed' ? 'Completed' : d.status === 'today' ? 'Today' : d.status === 'backlog' ? 'Backlog' : 'Upcoming'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Monthly Roadmap Timeline Calendar */}
      {days.length > 0 && (
        <div className="bg-white rounded-2xl border border-skybrand-200/80 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-skybrand-700">
                Roadmap Timeline
              </h2>
              <p className="text-sm font-bold text-[#0C4A6E] mt-0.5">{calLabel}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCalCursor(new Date(calYear, calMonth - 1, 1))}
                className="p-1.5 rounded-lg border border-skybrand-200/80 hover:bg-skybrand-50"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCalCursor(new Date(calYear, calMonth + 1, 1))}
                className="p-1.5 rounded-lg border border-skybrand-200/80 hover:bg-skybrand-50"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
              <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-bold uppercase text-ink-subtle mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <span key={d}>{d}</span>)}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {calCells.map((c, idx) =>
                  c ? (
                    <div
                      key={c.key}
                      className={`min-h-[78px] rounded-xl border p-2 flex flex-col justify-between text-xs ${
                        c.isToday
                          ? 'border-2 border-skybrand-500 bg-skybrand-50/70'
                          : c.plan?.status === 'completed'
                          ? 'border-skybrand-400 bg-skybrand-50/40'
                          : c.plan
                          ? 'border-skybrand-200/80 bg-white'
                          : 'border-slate-100 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className={`font-bold ${c.isToday ? 'text-[#0C4A6E]' : 'text-ink-soft'}`}>
                          {c.day}
                        </span>
                        {c.plan && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-skybrand-100 text-skybrand-600">
                            D{c.plan.day}
                          </span>
                        )}
                      </div>
                      {c.plan ? (
                        <div className="space-y-0.5 mt-1">
                          <p className="text-[10px] font-semibold text-[#0C4A6E] truncate">
                            {c.plan.topics?.[0] || 'Practice'}
                          </p>
                          <p className="text-[10px] text-ink-subtle">
                            {c.plan.solved}/{c.plan.total} done
                          </p>
                        </div>
                      ) : new Date(`${c.key}T00:00:00`).getDay() === 0 ? (
                        <span className="text-[10px] text-ink-subtle inline-flex items-center gap-1">
                          <RotateCcw className="w-2.5 h-2.5" /> Revision
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    <div key={`em-${idx}`} />
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Today's Questions Modal (zero horizontal clipping!) */}
      {showTodayModal && todayPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-skybrand-900/35 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col border border-skybrand-200/80 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-skybrand-500 text-white flex items-start justify-between gap-3 border-b-4 border-skybrand-400">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-skybrand-100">
                  Day {todayPlan.day} • {fmtShortDate(todayPlan.date)}
                </p>
                <h3 className="text-lg font-bold mt-0.5">Today&rsquo;s Questions</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Est. {fmtHoursMinutes(todayPlan.estimated_minutes)} • {todayPlan.solved}/{todayPlan.total} solved
                </p>
              </div>
              <button type="button" onClick={() => setShowTodayModal(false)} className="p-1.5 rounded hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto divide-y divide-slate-100">
              {todayPlan.problems.map((p) => {
                const solved = Boolean(p.progress?.is_solved);
                return (
                  <div key={p.id} className="py-3 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleProblem(p)}
                      className="flex items-start gap-3 text-left flex-1 min-w-0"
                    >
                      <span className={`mt-0.5 w-5 h-5 rounded-full border shrink-0 flex items-center justify-center ${solved ? 'bg-skybrand-500 border-skybrand-500 text-white' : 'border-skybrand-300/80'}`}>
                        {solved && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold ${solved ? 'line-through text-ink-subtle' : 'text-[#0C4A6E]'}`}>
                          {p.title}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          {p.sheet_title} • {p.difficulty} • {p.duration_minutes}m target
                        </p>
                      </div>
                    </button>
                    {p.practice_url && (
                      <a
                        href={p.practice_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 inline-flex items-center gap-1 rounded-full border border-skybrand-300 px-3 py-1 text-[11px] font-semibold text-[#0C4A6E] hover:bg-skybrand-600 hover:text-white"
                      >
                        {p.platform || 'Solve'} <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Backlog Modal */}
      {showBacklogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-skybrand-900/35 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col border border-skybrand-200/80 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-skybrand-500 text-white flex items-center justify-between">
              <h3 className="text-base font-bold">Backlog Questions ({backlog.length})</h3>
              <button type="button" onClick={() => setShowBacklogModal(false)} className="p-1.5 rounded hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto divide-y divide-slate-100">
              {backlog.map((p) => (
                <div key={p.id} className="py-3 flex items-start justify-between gap-3">
                  <button type="button" onClick={() => toggleProblem(p)} className="flex items-start gap-3 text-left flex-1 min-w-0">
                    <span className="mt-0.5 w-5 h-5 rounded-full border border-skybrand-300/80 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0C4A6E]">{p.title}</p>
                      <p className="text-[11px] text-ink-muted">
                        Day {p.day_number_plan} ({p.due_date}) • {p.sheet_title} • {p.difficulty}
                      </p>
                    </div>
                  </button>
                  {p.practice_url && (
                    <a
                      href={p.practice_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 rounded-full border border-skybrand-300 px-3 py-1 text-[11px] font-semibold text-[#0C4A6E] hover:bg-skybrand-600 hover:text-white"
                    >
                      Solve <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
