import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Save } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

const EMPTY = {
  title: '',
  category: 'Full Stack Web Development',
  mode: 'hybrid',
  short_description: '',
  full_description: '',
  duration: '12 Weeks',
  level: 'Beginner to Intermediate',
  fee_display: 'Contact for Fee Structure',
  highlightsText: '',
  syllabusText: 'Module 1: Topic A, Topic B',
  is_active: true,
};

export default function AdminCourses() {
  const { notify } = useToast();
  const [courses, setCourses] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = () => {
    api.get('/admin/courses').then((r) => setCourses(r.courses || []));
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing('new');
    setForm(EMPTY);
  };

  const openEdit = (c) => {
    setEditing(c.id);
    setForm({
      title: c.title,
      category: c.category,
      mode: c.mode,
      short_description: c.short_description,
      full_description: c.full_description,
      duration: c.duration,
      level: c.level,
      fee_display: c.fee_display || 'Contact for Fee Structure',
      highlightsText: (c.highlights || []).join('\n'),
      syllabusText: (c.syllabus || [])
        .map((m) => `${m.module}: ${(m.topics || []).join(', ')}`)
        .join('\n'),
      is_active: Boolean(c.is_active),
    });
  };

  const parseSyllabus = (txt) =>
    txt
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [mod, rest = ''] = line.split(':');
        return {
          module: mod.trim(),
          topics: rest
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        };
      });

  const save = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      category: form.category,
      mode: form.mode,
      short_description: form.short_description,
      full_description: form.full_description,
      duration: form.duration,
      level: form.level,
      fee_display: form.fee_display,
      highlights: form.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      syllabus: parseSyllabus(form.syllabusText),
      is_active: form.is_active,
    };

    try {
      if (editing === 'new') await api.post('/admin/courses', payload);
      else await api.put(`/admin/courses/${editing}`, payload);
      notify('Course saved successfully.', 'success');
      setEditing(null);
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await api.delete(`/admin/courses/${id}`);
      notify('Course deleted.', 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#0C4A6E]">Training Programs</h2>
          <p className="text-sm text-ink-muted">Add, edit, or update course duration, syllabus, and fee display text.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600"
        >
          <Plus className="w-4 h-4" /> Add Course
        </button>
      </div>

      {editing !== null && (
        <form onSubmit={save} className="bg-white rounded-2xl border border-skybrand-300 p-6 space-y-4 shadow-card">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0C4A6E]">{editing === 'new' ? 'New Training Course' : 'Edit Course'}</h3>
            <button type="button" onClick={() => setEditing(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Course Title *</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Category *</label>
              <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Duration *</label>
              <input required value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Mode</label>
              <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm bg-white">
                <option value="offline">Offline</option>
                <option value="online">Online</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Fee Display (No payment gateway)</label>
              <input value={form.fee_display} onChange={(e) => setForm({ ...form, fee_display: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Short Description *</label>
            <input required value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Full Description *</label>
            <textarea required rows={3} value={form.full_description} onChange={(e) => setForm({ ...form, full_description: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Highlights (one per line)</label>
              <textarea rows={4} value={form.highlightsText} onChange={(e) => setForm({ ...form, highlightsText: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-xs font-mono" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Syllabus (Module: topic1, topic2 — one per line)</label>
              <textarea rows={4} value={form.syllabusText} onChange={(e) => setForm({ ...form, syllabusText: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-xs font-mono" />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              Visible on public website
            </label>
            <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600">
              <Save className="w-3.5 h-3.5" /> Save Course
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-skybrand-200/80 overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead className="bg-slate-50 border-b border-skybrand-200/80 text-xs uppercase text-ink-subtle">
            <tr>
              <th className="px-5 py-3">Course</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Duration / Mode</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {courses.map((c) => (
              <tr key={c.id} className="hover:bg-skybrand-50/30">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#0C4A6E]">{c.title}</p>
                  <p className="text-xs text-ink-muted">{(c.syllabus || []).length} syllabus modules</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-ink-soft">{c.category}</td>
                <td className="px-4 py-3.5 text-xs capitalize text-ink-soft">{c.duration} • {c.mode}</td>
                <td className="px-4 py-3.5">
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${c.is_active ? 'bg-skybrand-100 text-skybrand-700' : 'bg-slate-100 text-ink-subtle'}`}>
                    {c.is_active ? 'Active' : 'Hidden'}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right space-x-1">
                  <button type="button" onClick={() => openEdit(c)} className="p-2 rounded-lg hover:bg-skybrand-100 text-ink-soft" aria-label="Edit course">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => remove(c.id)} className="p-2 rounded-lg hover:bg-slate-200 text-ink-soft" aria-label="Delete course">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
