import React, { useEffect, useMemo, useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Bookmark,
  FileText,
  Play,
  Pause,
  RotateCcw,
  Shuffle,
  Search,
  Check,
  Flame,
  Sparkles,
  ArrowRight,
  X,
  StickyNote,
  Users,
  Trophy,
  Info,
  Clock,
  Terminal,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';
import TechIcon from '../../components/common/TechIcon.jsx';

function formatTimer(seconds = 0) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function DifficultyPill({ level }) {
  if (level === 'Hard') {
    return (
      <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1E293B] text-white whitespace-nowrap">
        Hard
      </span>
    );
  }
  if (level === 'Medium') {
    return (
      <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-skybrand-50 text-[#1E293B] border border-skybrand-300 whitespace-nowrap">
        Medium
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-skybrand-100 text-skybrand-700 whitespace-nowrap">
      Easy
    </span>
  );
}

function DonutRing({ percent, solved, total }) {
  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(100, Math.max(0, percent)) / 100) * circ;
  return (
    <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#E2E8F0" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="#0EA5E9"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-extrabold text-[#1E293B] leading-none">{percent}%</span>
        <span className="text-[11px] font-medium text-ink-subtle mt-1">
          {solved}/{total}
        </span>
      </div>
    </div>
  );
}

function StreakDetailsModal({ details, activeDates = [], onClose }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const activeSet = useMemo(() => new Set(activeDates), [activeDates]);
  const todayKey = new Date().toISOString().slice(0, 10);
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const label = cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, key, active: activeSet.has(key), isToday: key === todayKey });
  }

  const kpis = [
    { label: 'Current Streak', value: `${details?.currentStreak || 0} days`, sub: 'Consecutive solving days' },
    { label: 'Best Streak', value: `${details?.bestStreak || 0} days`, sub: 'All-time longest run' },
    { label: 'This Month', value: `${details?.thisMonth || 0} days`, sub: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) },
    { label: 'Best Month', value: `${details?.bestMonth || 0} days`, sub: 'Highest monthly count' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182230]/50 backdrop-blur-md">
      <div className="bg-white rounded-2xl w-full max-w-md border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#1E293B]">Solving Streak Details</h3>
            <p className="text-xs text-ink-muted">Counts days with at least 1 solved problem or lesson</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {kpis.map((k) => (
              <div key={k.label} className="rounded-xl bg-skybrand-50/80 border border-skybrand-200 p-3">
                <p className="text-[11px] font-semibold text-ink-subtle">{k.label}</p>
                <p className="text-lg font-extrabold text-skybrand-700 leading-tight mt-0.5">{k.value}</p>
                <p className="text-[10px] text-ink-muted mt-0.5">{k.sub}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#1E293B] text-white p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-skybrand-300 font-semibold">Total Active Solving Days</p>
              <p className="text-2xl font-extrabold">{details?.totalActive || 0} days</p>
            </div>
            <Trophy className="w-7 h-7 text-skybrand-300" />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1E293B]">{label}</span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => setCursor(new Date(year, month - 1, 1))} className="p-1 rounded hover:bg-slate-100">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setCursor(new Date(year, month + 1, 1))} className="p-1 rounded hover:bg-slate-100">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-ink-subtle">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <span key={d}>{d}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {cells.map((c, idx) =>
                c ? (
                  <div
                    key={c.key}
                    className={`h-7 rounded-md text-[11px] flex items-center justify-center font-medium ${
                      c.active
                        ? 'bg-skybrand-400 text-[#1E293B] font-bold'
                        : c.isToday
                        ? 'border-2 border-[#1E293B] text-[#1E293B] font-bold'
                        : 'text-ink-muted'
                    }`}
                  >
                    {c.day}
                  </div>
                ) : (
                  <div key={`me-${idx}`} />
                )
              )}
            </div>
          </div>

          <p className="text-[11px] text-ink-muted flex items-center gap-1.5 pt-1 border-t border-slate-100">
            <Info className="w-3.5 h-3.5 text-skybrand-600 shrink-0" />
            Filled sky-blue dates indicate verified solved problems or completed lessons.
          </p>
        </div>
      </div>
    </div>
  );
}

function StreakCalendar({ activeDates = [], streak = 0, onViewDetails }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const activeSet = useMemo(() => new Set(activeDates), [activeDates]);
  const todayKey = new Date().toISOString().slice(0, 10);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const label = cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, key, active: activeSet.has(key), isToday: key === todayKey });
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-skybrand-100 text-skybrand-600 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div className="flex items-center justify-between gap-2 flex-1 min-w-0">
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <p className="text-base font-extrabold text-[#1E293B] leading-none">
                {streak} day{streak === 1 ? '' : 's'}
              </p>
              <p className="text-xs font-medium text-ink-subtle">solving streak</p>
            </div>
            {onViewDetails && (
              <button
                type="button"
                onClick={onViewDetails}
                className="text-[11px] font-semibold text-skybrand-600 hover:underline whitespace-nowrap"
              >
                View Details
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between bg-slate-50 rounded-lg px-2 py-1">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="p-1 rounded hover:bg-white"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-[#1E293B]">{label}</span>
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="p-1 rounded hover:bg-white"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-ink-subtle">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {cells.map((c, idx) =>
          c ? (
            <div
              key={c.key}
              title={c.active ? `${c.key} — Active!` : c.key}
              className={`h-7 rounded-md text-[11px] flex items-center justify-center font-medium transition-colors ${
                c.active
                  ? 'bg-skybrand-400 text-[#1E293B] font-bold'
                  : c.isToday
                  ? 'border border-[#1E293B] text-[#1E293B] font-bold'
                  : 'text-ink-muted hover:bg-slate-50'
              }`}
            >
              {c.day}
            </div>
          ) : (
            <div key={`empty-${idx}`} />
          )
        )}
      </div>
    </div>
  );
}

export default function PracticeSheetPage() {
  const { slug = 'dsa-sheet' } = useParams();
  const { notify } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [difficulty, setDifficulty] = useState('All');
  const [topicFilter, setTopicFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [openTopics, setOpenTopics] = useState({});

  const [articleProblem, setArticleProblem] = useState(null);
  const [notesProblem, setNotesProblem] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [paceMode, setPaceMode] = useState('beginner'); // beginner | fast
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [showStreakModal, setShowStreakModal] = useState(false);

  // Live stopwatch per problem
  const [runningId, setRunningId] = useState(null);
  const [timers, setTimers] = useState({});
  const timerRef = useRef(null);

  const load = async (openFirst = false) => {
    try {
      const res = await api.get(`/student/sheets/${slug}`);
      setData(res);
      const tMap = {};
      for (const p of res.problems || []) {
        tMap[p.id] = p.progress?.time_spent_seconds || 0;
      }
      setTimers(tMap);
      if (openFirst && res.problems?.length) {
        const firstTopic = res.problems[0].topic;
        setOpenTopics({ [firstTopic]: true });
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setDifficulty('All');
    setTopicFilter('All');
    setStatusFilter('All');
    setSearch('');
    setRunningId(null);
    load(true);
  }, [slug]);

  useEffect(() => {
    if (!runningId) {
      clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setTimers((prev) => ({ ...prev, [runningId]: (prev[runningId] || 0) + 1 }));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [runningId]);

  const toggleTimer = async (p) => {
    if (runningId === p.id) {
      setRunningId(null);
      await api.post(`/student/problems/${p.id}/progress`, {
        time_spent_seconds: timers[p.id] || 0,
      });
    } else {
      setRunningId(p.id);
    }
  };

  const resetTimer = async (p) => {
    if (runningId === p.id) setRunningId(null);
    setTimers((prev) => ({ ...prev, [p.id]: 0 }));
    await api.post(`/student/problems/${p.id}/progress`, { time_spent_seconds: 0 });
  };

  const toggleSolved = async (p) => {
    const next = !p.progress?.is_solved;
    try {
      await api.post(`/student/problems/${p.id}/progress`, {
        is_solved: next,
        time_spent_seconds: timers[p.id] || p.progress?.time_spent_seconds || 0,
      });
      notify(next ? `Solved: ${p.title}` : 'Marked pending.', 'success');
      await load(false);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const toggleSaved = async (p) => {
    const next = !p.progress?.is_saved;
    try {
      await api.post(`/student/problems/${p.id}/progress`, { is_saved: next });
      notify(next ? 'Saved to bookmarks.' : 'Removed from saved.', 'success');
      await load(false);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const saveNotes = async () => {
    if (!notesProblem) return;
    try {
      await api.post(`/student/problems/${notesProblem.id}/progress`, { notes: notesDraft });
      notify('Notes saved!', 'success');
      setNotesProblem(null);
      await load(false);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const openLeaderboard = async () => {
    const next = !showLeaderboard;
    setShowLeaderboard(next);
    if (next && data?.sheet?.id) {
      try {
        const res = await api.get(`/student/leaderboard?sheet_id=${data.sheet.id}`);
        setLeaderboard(res.leaderboard || []);
      } catch {
        notify('Could not load batch leaderboard.', 'error');
      }
    }
  };

  // Natural numeric sort so "Day 2" always appears before "Day 10"!
  const topics = useMemo(() => {
    const list = Array.from(new Set((data?.problems || []).map((p) => p.topic)));
    return list.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  }, [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.problems || []).filter((p) => {
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (topicFilter !== 'All' && p.topic !== topicFilter) return false;
      if (statusFilter === 'Solved' && !p.progress?.is_solved) return false;
      if (statusFilter === 'Pending' && p.progress?.is_solved) return false;
      if (statusFilter === 'Saved' && !p.progress?.is_saved) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.topic.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data, difficulty, topicFilter, statusFilter, search]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const p of filtered) {
      if (!map.has(p.topic)) map.set(p.topic, []);
      map.get(p.topic).push(p);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const pickRandom = () => {
    const pool = filtered.filter((p) => !p.progress?.is_solved);
    const list = pool.length ? pool : filtered;
    if (!list.length) return;
    const picked = list[Math.floor(Math.random() * list.length)];
    setOpenTopics((prev) => ({ ...prev, [picked.topic]: true }));
    setArticleProblem(picked);
  };

  if (loading || !data) {
    return <div className="py-20 text-center text-sm text-ink-muted">Loading practice sheet...</div>;
  }

  const { sheet, stats, potd, streak, activeDates, streakDetails, hasRoadmap } = data;
  const allByTopic = new Map();
  for (const p of data.problems || []) {
    if (!allByTopic.has(p.topic)) allByTopic.set(p.topic, []);
    allByTopic.get(p.topic).push(p);
  }

  return (
    <div className="grid xl:grid-cols-12 gap-5 items-start">
      {/* Center Main Sheet Column */}
      <div className="xl:col-span-9 min-w-0 space-y-5">
        {/* Clean Editorial Sheet Hero Banner (Sky + White + Black, subtle node-grid motif) */}
        <div
          className="relative rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 overflow-hidden"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(56,189,248,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        >
          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-skybrand-50 border border-skybrand-200 px-3 py-1 text-[11px] font-semibold text-skybrand-700">
              <TechIcon name={sheet.title} className="w-3.5 h-3.5" />
              {sheet.accent_label}
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1E293B] leading-tight">
              <span className="text-skybrand-500">{sheet.title}</span> — {sheet.subtitle}
            </h1>
            <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">{sheet.description}</p>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-skybrand-600">{stats.total}</span>
                <span className="text-xs text-ink-muted leading-tight">
                  handpicked problems
                  <br />
                  with direct practice links
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={openLeaderboard}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    showLeaderboard
                      ? 'bg-[#1E293B] text-white border-[#1E293B]'
                      : 'border-slate-300 bg-white text-[#1E293B] hover:border-skybrand-500 hover:text-skybrand-700'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" /> Study Group
                </button>
                <Link
                  to="/student/saved"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E293B] hover:border-skybrand-500 hover:text-skybrand-700 transition-colors"
                >
                  <Bookmark className="w-3.5 h-3.5" /> Saved Questions
                </Link>
                <Link
                  to="/student/notes"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E293B] hover:border-skybrand-500 hover:text-skybrand-700 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" /> Downloadable Notes
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Personalized Day-Wise Roadmap Banner (exact Apna College look!) */}
        <Link
          to="/student/roadmap"
          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-skybrand-50/70 border border-skybrand-200 px-6 py-4 hover:border-skybrand-400 hover:bg-skybrand-50 transition-all"
        >
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1E293B]">
              Your Personalized <span className="text-skybrand-600">Day-Wise Roadmap</span>
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Turn your DSA, Full Stack, Python, DBMS &amp; Java goals into a structured daily target plan.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1E293B] group-hover:text-skybrand-700 shrink-0">
            {hasRoadmap ? 'View My Roadmap' : 'Build My Roadmap'} <ArrowRight className="w-4 h-4" />
          </span>
        </Link>

        {/* Inline Batch Leaderboard / Study Group Panel */}
        {showLeaderboard && (
          <div className="bg-white rounded-2xl border border-skybrand-300 overflow-hidden shadow-sm">
            <div className="px-5 py-3.5 bg-[#1E293B] text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-skybrand-300" />
                <h2 className="text-sm font-bold">Ayush Batch Leaderboard — {sheet.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowLeaderboard(false)}
                className="p-1 rounded hover:bg-white/10"
                aria-label="Close leaderboard"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[560px]">
                <thead className="bg-skybrand-50 text-[11px] uppercase tracking-wider text-ink-subtle border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-2.5 text-center w-14">Rank</th>
                    <th className="px-4 py-2.5">Learner</th>
                    <th className="px-4 py-2.5">Progress</th>
                    <th className="px-4 py-2.5 text-center">Topics Done</th>
                    <th className="px-4 py-2.5 text-center">Time</th>
                    <th className="px-4 py-2.5 text-center">Active Days</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leaderboard.map((row) => (
                    <tr key={row.student_id} className={row.is_me ? 'bg-skybrand-50/70' : 'hover:bg-slate-50'}>
                      <td className="px-4 py-3 text-center font-extrabold text-[#1E293B]">#{row.rank}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-full bg-[#1E293B] text-skybrand-300 text-[11px] font-bold flex items-center justify-center shrink-0">
                            {row.initials}
                          </span>
                          <span className="font-semibold text-[#1E293B]">{row.display_name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full rounded-full bg-skybrand-500" style={{ width: `${row.percent}%` }} />
                          </div>
                          <span className="font-semibold text-[#1E293B] tabular-nums">
                            {row.solved}/{row.total} ({row.percent}%)
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center font-medium">{row.topics_completed}</td>
                      <td className="px-4 py-3 text-center text-ink-muted">{row.total_minutes}m</td>
                      <td className="px-4 py-3 text-center font-semibold text-skybrand-700">{row.active_days}</td>
                    </tr>
                  ))}
                  {leaderboard.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-ink-muted">No cohort activity yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-slate-200 p-3">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="sheet-search"
                name="sheet-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search problem or topic..."
                className="w-full rounded-lg border border-slate-200 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-skybrand-400"
              />
            </div>

            <select
              aria-label="Filter difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#1E293B]"
            >
              <option value="All">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              aria-label="Filter topic"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#1E293B] max-w-[190px]"
            >
              <option value="All">All Topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#1E293B]"
            >
              <option value="All">All Status</option>
              <option value="Solved">Solved</option>
              <option value="Pending">Pending</option>
              <option value="Saved">Saved</option>
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-[11px]" title="Adaptive target timer">
              <button
                type="button"
                onClick={() => setPaceMode('beginner')}
                className={`px-2 py-1 rounded-md font-semibold transition-colors ${paceMode === 'beginner' ? 'bg-[#1E293B] text-white' : 'text-ink-muted hover:text-[#1E293B]'}`}
              >
                Beginner
              </button>
              <button
                type="button"
                onClick={() => setPaceMode('fast')}
                className={`px-2 py-1 rounded-md font-semibold transition-colors ${paceMode === 'fast' ? 'bg-[#1E293B] text-white' : 'text-ink-muted hover:text-[#1E293B]'}`}
              >
                Fast Track
              </button>
            </div>
            <span className="text-xs font-semibold text-ink-muted">{filtered.length} problems</span>
            <button
              type="button"
              onClick={pickRandom}
              title="Pick a random problem"
              className="p-2 rounded-lg border border-slate-200 text-[#1E293B] hover:border-skybrand-400 hover:bg-skybrand-50 transition-colors"
              aria-label="Random problem"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {search.trim() && (
          <div className="px-4 py-2 rounded-lg bg-skybrand-50 border border-skybrand-200 text-xs font-medium text-[#1E293B] flex items-center justify-between">
            <span>
              Showing <strong>{filtered.length}</strong> match{filtered.length === 1 ? '' : 'es'} for &ldquo;{search.trim()}&rdquo;
            </span>
            <button type="button" onClick={() => setSearch('')} className="text-skybrand-700 font-bold hover:underline">
              Clear
            </button>
          </div>
        )}

        {/* Multi-open Topic Accordions */}
        <div className="space-y-3">
          {grouped.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-ink-muted">
              No problems match your active filters.
            </div>
          ) : (
            grouped.map(([topic, items]) => {
              const isOpen = Boolean(openTopics[topic]) || Boolean(search) || difficulty !== 'All' || statusFilter !== 'All';
              const fullTopicList = allByTopic.get(topic) || items;
              const solvedCount = fullTopicList.filter((p) => p.progress?.is_solved).length;
              return (
                <div key={topic} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenTopics((p) => ({ ...p, [topic]: !p[topic] }))}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-skybrand-50/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-full border border-slate-300 flex items-center justify-center shrink-0">
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-[#1E293B] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </span>
                      <span className="font-bold text-sm text-[#1E293B] truncate">{topic}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {items.length !== fullTopicList.length && (
                        <span className="text-[11px] text-skybrand-600 font-medium">
                          · {items.length} match{items.length === 1 ? '' : 'es'}
                        </span>
                      )}
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-skybrand-50 border border-skybrand-200 text-[#1E293B]">
                        {solvedCount}/{fullTopicList.length}
                      </span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="overflow-x-auto border-t border-slate-100">
                      <table className="w-full text-left text-xs min-w-[740px]">
                        <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-ink-subtle border-b border-slate-100">
                          <tr>
                            <th className="w-11 px-4 py-2.5 text-center">Done</th>
                            <th className="px-3 py-2.5">Problem</th>
                            <th className="px-3 py-2.5 text-center">Level</th>
                            <th className="px-3 py-2.5 text-center">Practice</th>
                            <th className="px-3 py-2.5 text-center">Guide</th>
                            <th className="px-3 py-2.5 text-center">Timer</th>
                            <th className="px-3 py-2.5 text-center">Notes</th>
                            <th className="w-12 px-3 py-2.5 text-center border-l border-slate-100">Save</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {items.map((p) => {
                            const solved = Boolean(p.progress?.is_solved);
                            const saved = Boolean(p.progress?.is_saved);
                            const hasNotes = Boolean(p.progress?.notes?.trim());
                            const isRunning = runningId === p.id;
                            return (
                              <tr key={p.id} className={`transition-colors ${solved ? 'bg-skybrand-50/35' : 'hover:bg-slate-50/80'}`}>
                                <td className="px-4 py-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() => toggleSolved(p)}
                                    aria-label={solved ? `Mark ${p.title} unsolved` : `Mark ${p.title} solved`}
                                    className={`w-5 h-5 rounded-full border mx-auto flex items-center justify-center transition-colors ${
                                      solved
                                        ? 'bg-skybrand-500 border-skybrand-500 text-white'
                                        : 'border-slate-300 bg-white hover:border-skybrand-500'
                                    }`}
                                  >
                                    {solved && <Check className="w-3 h-3 stroke-[3]" />}
                                  </button>
                                </td>

                                <td className="px-3 py-3">
                                  <div className="space-y-1">
                                    <button
                                      type="button"
                                      onClick={() => setArticleProblem(p)}
                                      className={`font-semibold text-[13px] text-left hover:text-skybrand-600 transition-colors ${
                                        solved ? 'line-through text-ink-subtle' : 'text-[#1E293B]'
                                      }`}
                                    >
                                      {p.title}
                                    </button>
                                    <div className="flex flex-wrap gap-1">
                                      {(p.tags || []).slice(0, 3).map((tag) => (
                                        <span
                                          key={tag}
                                          className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-ink-muted"
                                        >
                                          {tag}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </td>

                                <td className="px-3 py-3 text-center">
                                  <DifficultyPill level={p.difficulty} />
                                </td>

                                <td className="px-3 py-3 text-center">
                                  {p.practice_url ? (
                                    <a
                                      href={p.practice_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-skybrand-300 bg-white text-[11px] font-semibold text-[#1E293B] hover:bg-[#1E293B] hover:text-white hover:border-[#1E293B] transition-colors whitespace-nowrap"
                                    >
                                      {p.platform || 'Solve'} <ExternalLink className="w-3 h-3" />
                                    </a>
                                  ) : (
                                    <span className="text-ink-subtle">—</span>
                                  )}
                                </td>

                                <td className="px-3 py-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() => setArticleProblem(p)}
                                    className="w-8 h-8 mx-auto rounded-full border border-slate-200 flex items-center justify-center text-ink-soft hover:border-skybrand-500 hover:text-skybrand-600"
                                    title="View approach & complexity"
                                    aria-label={`View guide for ${p.title}`}
                                  >
                                    <FileText className="w-3.5 h-3.5" />
                                  </button>
                                </td>

                                <td className="px-3 py-3 text-center">
                                  <div className="flex flex-col items-center gap-1">
                                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#1E293B]">
                                      {formatTimer(timers[p.id] || 0)}
                                    </span>
                                    <span className="inline-flex items-center gap-0.5 text-[10px] text-ink-subtle">
                                      <Clock className="w-2.5 h-2.5 text-skybrand-600" />
                                      Target: {paceMode === 'fast' ? Math.max(10, Math.round((p.duration_minutes || 30) * 0.55)) : p.duration_minutes || 30}m
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => toggleTimer(p)}
                                        className={`w-6 h-6 rounded-full border flex items-center justify-center ${
                                          isRunning
                                            ? 'bg-skybrand-500 border-skybrand-500 text-white'
                                            : 'border-slate-300 hover:border-skybrand-500'
                                        }`}
                                        title={isRunning ? 'Pause & save time' : 'Start timer'}
                                      >
                                        {isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => resetTimer(p)}
                                        className="w-6 h-6 rounded-full border border-slate-200 flex items-center justify-center hover:border-[#1E293B]"
                                        title="Reset timer"
                                      >
                                        <RotateCcw className="w-2.5 h-2.5" />
                                      </button>
                                    </div>
                                  </div>
                                </td>

                                <td className="px-3 py-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setNotesProblem(p);
                                      setNotesDraft(p.progress?.notes || '');
                                    }}
                                    className={`w-8 h-8 mx-auto rounded-full border flex items-center justify-center transition-colors ${
                                      hasNotes
                                        ? 'bg-skybrand-100 border-skybrand-400 text-skybrand-700'
                                        : 'border-slate-200 text-slate-400 hover:border-skybrand-500 hover:text-skybrand-600'
                                    }`}
                                    title="Personal notes"
                                    aria-label={`Notes for ${p.title}`}
                                  >
                                    <StickyNote className="w-3.5 h-3.5" />
                                  </button>
                                </td>

                                <td className="px-3 py-3 text-center border-l border-slate-100">
                                  <button
                                    type="button"
                                    onClick={() => toggleSaved(p)}
                                    aria-label={saved ? 'Remove bookmark' : 'Bookmark question'}
                                    className={`p-1.5 rounded-lg transition-colors ${
                                      saved ? 'text-skybrand-500' : 'text-slate-300 hover:text-skybrand-600'
                                    }`}
                                  >
                                    <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Sticky Progress Rail — Donut Ring, Easy/Medium/Hard, POTD, Streak Calendar */}
      <aside className="xl:col-span-3 space-y-4 xl:sticky xl:top-[84px]">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-skybrand-100 text-skybrand-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1E293B]">
                {stats.solved === 0 ? "Let's get started!" : 'Keep going!'}
              </h3>
              <p className="text-[11px] text-ink-muted">
                {stats.total - stats.solved} question{stats.total - stats.solved === 1 ? '' : 's'} remaining in {sheet.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <DonutRing percent={stats.percent} solved={stats.solved} total={stats.total} />
            <div>
              <p className="text-sm font-bold text-[#1E293B]">Total progress</p>
              <p className="text-xs text-ink-muted mt-0.5">{stats.solved} solved so far</p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { label: 'Easy', color: 'bg-skybrand-400', data: stats.Easy },
              { label: 'Medium', color: 'bg-skybrand-600', data: stats.Medium },
              { label: 'Hard', color: 'bg-[#1E293B]', data: stats.Hard },
            ].map((row) => {
              const pct = row.data.total ? Math.round((row.data.solved / row.data.total) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E293B]">{row.label}</span>
                    <span className="text-ink-subtle font-medium">
                      {row.data.solved}/{row.data.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${row.color} transition-all duration-300`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Problem of the Day */}
        {potd && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#1E293B]">Problem of the Day</p>
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-semibold text-ink-soft leading-snug">{potd.title}</p>
              <DifficultyPill level={potd.difficulty} />
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-ink-subtle">{potd.duration_minutes} min target</span>
              {potd.practice_url && (
                <a
                  href={potd.practice_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-skybrand-600 hover:underline"
                >
                  Solve Now <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Monthly Streak Calendar */}
        <StreakCalendar activeDates={activeDates} streak={streak} onViewDetails={() => setShowStreakModal(true)} />
      </aside>

      {showStreakModal && (
        <StreakDetailsModal
          details={streakDetails}
          activeDates={activeDates}
          onClose={() => setShowStreakModal(false)}
        />
      )}

      {/* Approach Guide Modal */}
      {articleProblem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182230]/50 backdrop-blur-md">
          <div className="bg-white rounded-2xl w-full max-w-lg border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#1E293B] text-white px-5 py-4 flex items-start justify-between gap-3 border-b-4 border-skybrand-400">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-skybrand-300 font-semibold">
                  {articleProblem.topic}
                </p>
                <h3 className="text-lg font-bold mt-0.5">{articleProblem.title}</h3>
              </div>
              <button type="button" onClick={() => setArticleProblem(null)} className="p-1.5 rounded hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2">
                <DifficultyPill level={articleProblem.difficulty} />
                <span className="text-xs text-ink-muted">Est. {articleProblem.duration_minutes} min</span>
              </div>
              <p className="text-sm text-ink-soft leading-relaxed">
                {articleProblem.article_content || 'Practice directly on the linked platform and log your notes.'}
              </p>
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 flex-wrap">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const p = articleProblem;
                      setArticleProblem(null);
                      setNotesProblem(p);
                      setNotesDraft(p.progress?.notes || '');
                    }}
                    className="text-xs font-semibold text-skybrand-600 hover:underline"
                  >
                    Open Personal Notes
                  </button>
                  <Link
                    to={`/student/compiler?lang=${slug.includes('sql') ? 'mysql' : slug.includes('python') ? 'python3' : slug.includes('java') ? 'java' : slug.includes('mern') ? 'javascript' : 'python3'}&title=${encodeURIComponent(articleProblem.title)}&sheet=${encodeURIComponent(slug)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E293B] hover:text-skybrand-600"
                  >
                    <Terminal className="w-3.5 h-3.5" /> Code in Ayush IDE
                  </Link>
                </div>
                {articleProblem.practice_url && (
                  <a
                    href={articleProblem.practice_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E293B] text-white text-xs font-semibold hover:bg-skybrand-600"
                  >
                    Open on {articleProblem.platform} <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Personal Notes Modal */}
      {notesProblem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182230]/50 backdrop-blur-md">
          <div className="bg-white rounded-2xl w-full max-w-lg border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1E293B]">Notes: {notesProblem.title}</h3>
              <button type="button" onClick={() => setNotesProblem(null)} className="p-1.5 rounded hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={6}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Write your approach, time/space complexity, or edge cases to revise..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNotesProblem(null)} className="px-4 py-2 rounded-lg border text-xs font-medium">
                Cancel
              </button>
              <button type="button" onClick={saveNotes} className="px-5 py-2 rounded-lg bg-[#1E293B] text-white text-xs font-semibold hover:bg-skybrand-600">
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
