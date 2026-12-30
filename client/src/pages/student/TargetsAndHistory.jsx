import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2, Circle, Trash2, History } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

export default function TargetsAndHistory() {
  const { notify } = useToast();
  const [targets, setTargets] = useState([]);
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({
    target_type: 'daily',
    title: '',
    goal_count: 1,
    target_date: new Date().toISOString().slice(0, 10),
  });

  const load = () => {
    Promise.all([api.get('/student/targets'), api.get('/student/history')])
      .then(([t, h]) => {
        setTargets(t.targets || []);
        setHistory(h.history || []);
      })
      .catch((e) => notify(e.message, 'error'));
  };

  useEffect(() => {
    load();
  }, []);

  const addTarget = async (e) => {
    e.preventDefault();
    try {
      await api.post('/student/targets', {
        ...form,
        goal_count: Number(form.goal_count),
      });
      setForm({ ...form, title: '' });
      notify('Target added.', 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const toggleComplete = async (t) => {
    try {
      await api.patch(`/student/targets/${t.id}`, {
        is_completed: !t.is_completed,
        current_count: !t.is_completed ? t.goal_count : 0,
      });
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/student/targets/${id}`);
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0C4A6E]">Daily &amp; Weekly Targets</h1>
        <p className="text-sm text-ink-muted mt-1">
          Set consistent study goals and review your completed learning history.
        </p>
      </div>

      {/* Add Target */}
      <form
        onSubmit={addTarget}
        className="bg-white rounded-2xl border border-skybrand-200/80 p-5 grid sm:grid-cols-12 gap-3 items-end"
      >
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold mb-1">Type</label>
          <select
            value={form.target_type}
            onChange={(e) => setForm({ ...form, target_type: e.target.value })}
            className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm bg-white"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>
        <div className="sm:col-span-5">
          <label className="block text-xs font-semibold mb-1">Target Title</label>
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Complete 2 React lessons"
            className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold mb-1">Goal Count</label>
          <input
            type="number"
            min={1}
            max={50}
            value={form.goal_count}
            onChange={(e) => setForm({ ...form, goal_count: e.target.value })}
            className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-3">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-skybrand-500 text-white py-2.5 text-sm font-semibold hover:bg-skybrand-600 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Target
          </button>
        </div>
      </form>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-skybrand-200/80 p-6 space-y-3">
          <h2 className="text-base font-bold text-[#0C4A6E]">Your Targets ({targets.length})</h2>
          {targets.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-skybrand-200/80"
            >
              <button
                type="button"
                onClick={() => toggleComplete(t)}
                className="flex items-center gap-3 text-left min-w-0 flex-1"
              >
                {t.is_completed ? (
                  <CheckCircle2 className="w-5 h-5 text-skybrand-500 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className={`text-sm font-semibold truncate ${t.is_completed ? 'line-through text-ink-subtle' : 'text-[#0C4A6E]'}`}>
                    {t.title}
                  </p>
                  <p className="text-[11px] text-ink-subtle capitalize">
                    {t.target_type} • Goal: {t.goal_count} • {t.target_date}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => remove(t.id)}
                className="p-2 rounded-lg text-slate-400 hover:text-skybrand-700 hover:bg-slate-100"
                aria-label="Delete target"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {targets.length === 0 && <p className="text-xs text-ink-muted">No targets added yet.</p>}
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-skybrand-200/80 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-skybrand-600" />
            <h2 className="text-base font-bold text-[#0C4A6E]">Learning History</h2>
          </div>
          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {history.map((h) => (
              <div key={h.id} className="border-l-2 border-skybrand-400 pl-3 py-1">
                <p className="text-xs font-medium text-[#0C4A6E]">{h.description}</p>
                <p className="text-[10px] text-ink-subtle mt-0.5">
                  {new Date(h.created_at).toLocaleString('en-IN')}
                </p>
              </div>
            ))}
            {history.length === 0 && <p className="text-xs text-ink-muted">No activity recorded yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
