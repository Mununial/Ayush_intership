import React, { useEffect, useState } from 'react';
import { CalendarDays, Check, ExternalLink, Sparkles } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

export default function RoadmapPage() {
  const { notify } = useToast();
  const [data, setData] = useState(null);
  const [selectedSlugs, setSelectedSlugs] = useState(['dsa-sheet', 'mern-sheet']);
  const [durationDays, setDurationDays] = useState(30);
  const [dailyTarget, setDailyTarget] = useState(3);
  const [title, setTitle] = useState('My Full Stack + DSA Study Plan');
  const [saving, setSaving] = useState(false);

  const load = () => {
    api.get('/student/roadmap').then((res) => {
      setData(res);
      if (res.roadmap) {
        setTitle(res.roadmap.title);
        setSelectedSlugs(res.roadmap.sheet_slugs || ['dsa-sheet']);
        setDurationDays(res.roadmap.duration_days || 30);
        setDailyTarget(res.roadmap.daily_target || 3);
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
      notify('Day-wise roadmap updated!', 'success');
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

  if (!data) return <div className="py-16 text-center text-sm text-ink-muted">Loading roadmap...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A0A0A]">Day-Wise Target Roadmap</h1>
        <p className="text-sm text-ink-muted mt-1">
          Combine DSA, DP, Full Stack / MERN, Python, DBMS &amp; SQL, or Java into a personalized daily study schedule.
        </p>
      </div>

      {/* Generator Form */}
      <form onSubmit={generate} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label htmlFor="rm-title" className="block text-xs font-semibold mb-1">Plan Title</label>
            <input
              id="rm-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rm-days" className="block text-xs font-semibold mb-1">Duration (Days)</label>
            <select
              id="rm-days"
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {[14, 21, 30, 45, 60, 90].map((d) => (
                <option key={d} value={d}>{d} Days</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rm-target" className="block text-xs font-semibold mb-1">Questions Per Day</label>
            <select
              id="rm-target"
              value={dailyTarget}
              onChange={(e) => setDailyTarget(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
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
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                      : 'bg-white text-ink-soft border-slate-300 hover:border-skybrand-500'
                  }`}
                >
                  {sh.title}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-skybrand-500 text-white px-5 py-2.5 text-xs font-semibold hover:bg-skybrand-600 disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          {saving ? 'Generating...' : data.roadmap ? 'Regenerate Day-Wise Plan' : 'Generate Day-Wise Plan'}
        </button>
      </form>

      {/* Generated Day Cards */}
      {data.days?.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0A0A0A] flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-skybrand-600" />
              {data.roadmap.title}
            </h2>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-skybrand-100 text-skybrand-700">
              {data.stats?.solved || 0}/{data.stats?.total || 0} completed ({data.stats?.percent || 0}%)
            </span>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {data.days.map((d) => {
              const done = d.solved === d.total && d.total > 0;
              return (
                <div
                  key={d.day}
                  className={`rounded-2xl border p-5 space-y-3 bg-white ${
                    done ? 'border-skybrand-400 bg-skybrand-50/40' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-skybrand-600">
                        Day {d.day}
                      </span>
                      <p className="text-[11px] text-ink-subtle">{d.date}</p>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0A0A0A]">
                      {d.solved}/{d.total}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {d.problems.map((p) => {
                      const solved = Boolean(p.progress?.is_solved);
                      return (
                        <div key={p.id} className="flex items-start justify-between gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => toggleProblem(p)}
                            className="flex items-start gap-2 text-left flex-1 min-w-0"
                          >
                            <span
                              className={`mt-0.5 w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                                solved ? 'bg-skybrand-500 border-skybrand-500 text-white' : 'border-slate-300'
                              }`}
                            >
                              {solved && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </span>
                            <span className={`leading-snug ${solved ? 'line-through text-ink-subtle' : 'text-[#0A0A0A] font-medium'}`}>
                              {p.title}
                              <span className="block text-[10px] text-ink-subtle font-normal">
                                {p.sheet_title} • {p.difficulty}
                              </span>
                            </span>
                          </button>
                          {p.practice_url && (
                            <a
                              href={p.practice_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-skybrand-600 hover:text-[#0A0A0A] shrink-0 mt-0.5"
                              title={`Open on ${p.platform}`}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
