import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Target,
  Code2,
  ClipboardList,
  ArrowRight,
  Globe,
  Cpu,
  Database,
  Circle,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

const ICON_MAP = { Globe, Cpu, Database, BookOpen };

export default function StudentDashboard() {
  const { notify } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api
      .get('/student/dashboard')
      .then(setData)
      .catch((e) => notify(e.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleTarget = async (target) => {
    try {
      await api.patch(`/student/targets/${target.id}`, {
        is_completed: !target.is_completed,
        current_count: !target.is_completed ? target.goal_count : Math.max(0, target.current_count - 1),
      });
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (loading || !data) {
    return <div className="py-16 text-center text-sm text-ink-muted">Loading your learning dashboard...</div>;
  }

  const { student, summary, enrollments, subjects, dailyTargets, weeklyTargets, weeklyActivity, history } = data;

  const statCards = [
    { label: 'Overall Progress', value: `${summary.overallPercent}%`, sub: `${summary.completedLessons} of ${summary.totalLessons} lessons`, icon: BookOpen },
    { label: 'Pending Topics', value: summary.pendingLessons, sub: 'Across all workspaces', icon: Clock },
    { label: 'Practice Solved', value: `${summary.practiceSolved}/${summary.practiceTotal}`, sub: 'Code & practice prompts', icon: Code2 },
    { label: 'Targets Completed', value: `${summary.completedTargets}/${summary.totalTargets}`, sub: 'Daily & weekly goals', icon: Target },
    { label: 'Pending Assignments', value: summary.pendingAssignments, sub: `${summary.submittedAssignments} submitted`, icon: ClipboardList },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-skybrand-500 text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-4 border-skybrand-400">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-100">
            Student Learning Dashboard
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1.5">
            Welcome back, {student.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
            {[student.college, student.branch, student.semester].filter(Boolean).join(' • ') ||
              'Track your learning progress, complete modules, and hit your weekly goals.'}
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <p className="text-xs text-slate-400">Study Time Logged</p>
            <p className="text-2xl font-extrabold text-skybrand-100">{summary.totalMinutes} min</p>
          </div>
          <Link
            to="/student/subjects"
            className="inline-flex items-center gap-2 rounded-lg bg-skybrand-400 text-[#0C4A6E] px-4 py-2.5 text-sm font-semibold hover:bg-skybrand-300 transition-colors"
          >
            Continue Learning <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-skybrand-200/80 p-4 hover:border-skybrand-400 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-ink-muted">{card.label}</span>
                <Icon className="w-4 h-4 text-skybrand-600" />
              </div>
              <p className="text-2xl font-extrabold text-[#0C4A6E]">{card.value}</p>
              <p className="text-[11px] text-ink-subtle mt-1">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Subject-Wise Workspaces & Weekly Activity Chart */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-skybrand-200/80 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#0C4A6E]">My Learning Workspaces</h2>
              <p className="text-xs text-ink-muted">Jump directly into a subject-wise study module</p>
            </div>
            <Link to="/student/subjects" className="text-xs font-semibold text-skybrand-600 hover:underline">
              View All →
            </Link>
          </div>
          <div className="space-y-3.5">
            {subjects.map((sub) => {
              const Icon = ICON_MAP[sub.icon_name] || BookOpen;
              return (
                <Link
                  key={sub.id}
                  to={`/student/subjects/${sub.slug}`}
                  className="block rounded-xl border border-skybrand-200/80 p-4 hover:border-skybrand-400 hover:bg-skybrand-50/40 transition-all"
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-skybrand-100 text-skybrand-600 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#0C4A6E] truncate">{sub.title}</h3>
                        <p className="text-[11px] text-ink-muted">
                          {sub.completedLessons}/{sub.totalLessons} lessons • {sub.moduleCount} modules
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-[#0C4A6E] shrink-0">
                      {sub.progressPercent}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-skybrand-500 transition-all duration-300"
                      style={{ width: `${sub.progressPercent}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recharts Weekly Activity */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-skybrand-200/80 p-6 flex flex-col">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-[#0C4A6E]">Weekly Practice Activity</h2>
            <p className="text-xs text-ink-muted">Lessons completed in the past 7 days</p>
          </div>
          <div className="flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#4B5563' }} axisLine={false} tickLine={false} />
                <YAxis
                  allowDecimals={false}
                  domain={[0, (dataMax) => Math.max(dataMax + 1, 3)]}
                  tick={{ fontSize: 12, fill: '#4B5563' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #BAE6FD',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="lessons" name="Lessons Completed" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Enrolled Courses + Targets + History */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-skybrand-200/80 p-6">
          <h2 className="text-base font-bold text-[#0C4A6E] mb-3">Enrolled Courses</h2>
          {enrollments.length === 0 ? (
            <p className="text-xs text-ink-muted leading-relaxed">
              No formal courses assigned yet. You can still study inside the subject workspaces above while our admin team updates your enrollments.
            </p>
          ) : (
            <div className="space-y-3">
              {enrollments.map((e) => (
                <div key={e.id} className="p-3.5 rounded-xl bg-skybrand-50/60 border border-skybrand-100">
                  <p className="text-sm font-semibold text-[#0C4A6E]">{e.course_title}</p>
                  <p className="text-[11px] text-ink-muted mt-1 capitalize">
                    {e.duration} • {e.mode} • {e.status}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-skybrand-200/80 p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#0C4A6E]">Daily &amp; Weekly Targets</h2>
            <Link to="/student/targets" className="text-xs font-semibold text-skybrand-600 hover:underline">
              Manage →
            </Link>
          </div>
          <div className="space-y-2.5">
            {[...dailyTargets, ...weeklyTargets].slice(0, 5).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleTarget(t)}
                className="w-full flex items-start gap-2.5 p-3 rounded-xl border border-skybrand-200/80 hover:border-skybrand-400 text-left transition-colors"
              >
                {t.is_completed ? (
                  <CheckCircle2 className="w-4 h-4 text-skybrand-500 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-semibold ${t.is_completed ? 'line-through text-ink-subtle' : 'text-[#0C4A6E]'}`}>
                    {t.title}
                  </p>
                  <p className="text-[11px] text-ink-subtle capitalize mt-0.5">
                    {t.target_type} • {t.current_count}/{t.goal_count}
                  </p>
                </div>
              </button>
            ))}
            {dailyTargets.length + weeklyTargets.length === 0 && (
              <p className="text-xs text-ink-muted">No targets yet. Add one in Targets &amp; History.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-skybrand-200/80 p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#0C4A6E]">Learning History</h2>
            <Link to="/student/targets" className="text-xs font-semibold text-skybrand-600 hover:underline">
              Full Log →
            </Link>
          </div>
          <div className="space-y-3">
            {history.slice(0, 5).map((h) => (
              <div key={h.id} className="border-l-2 border-skybrand-400 pl-3 py-0.5">
                <p className="text-xs font-medium text-[#0C4A6E] leading-snug">{h.description}</p>
                <p className="text-[10px] text-ink-subtle mt-0.5">
                  {new Date(h.created_at).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
            ))}
            {history.length === 0 && (
              <p className="text-xs text-ink-muted">Complete a lesson to start building your learning log.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
