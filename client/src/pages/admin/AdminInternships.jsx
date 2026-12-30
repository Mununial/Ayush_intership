import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Save } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

const EMPTY = {
  title: '',
  domain: '',
  description: '',
  duration: '4 – 6 Weeks',
  eligibility: 'B.Tech / BCA / MCA / B.Sc students',
  skillsText: '',
  mode: 'On-site (Baramunda) / Hybrid',
  note: 'Mentor-guided curriculum & completion certificate',
  is_active: true,
};

export default function AdminInternships() {
  const { notify } = useToast();
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = () => api.get('/admin/internships').then((r) => setItems(r.internships || []));
  useEffect(() => { load(); }, []);

  const openEdit = (i) => {
    setEditing(i.id);
    setForm({
      title: i.title,
      domain: i.domain,
      description: i.description,
      duration: i.duration,
      eligibility: i.eligibility,
      skillsText: (i.skills || []).join(', '),
      mode: i.mode,
      note: i.note || '',
      is_active: Boolean(i.is_active),
    });
  };

  const save = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      skills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editing === 'new') await api.post('/admin/internships', payload);
      else await api.put(`/admin/internships/${editing}`, payload);
      notify('Internship saved.', 'success');
      setEditing(null);
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this internship track?')) return;
    await api.delete(`/admin/internships/${id}`);
    notify('Deleted.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#0C4A6E]">Internship Programs</h2>
          <p className="text-sm text-ink-muted">Manage available internship domains, eligibility, and skill tags.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditing('new'); setForm(EMPTY); }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600"
        >
          <Plus className="w-4 h-4" /> Add Internship
        </button>
      </div>

      {editing !== null && (
        <form onSubmit={save} className="bg-white rounded-2xl border border-skybrand-300 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold">{editing === 'new' ? 'New Internship' : 'Edit Internship'}</h3>
            <button type="button" onClick={() => setEditing(null)}><X className="w-4 h-4" /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <input required placeholder="Domain" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <input required placeholder="Duration" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <input required placeholder="Mode" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
          </div>
          <input required placeholder="Eligibility" value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
          <textarea required rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
          <input placeholder="Skills (comma-separated)" value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
          <div className="flex justify-end">
            <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600">
              <Save className="w-3.5 h-3.5" /> Save Internship
            </button>
          </div>
        </form>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-skybrand-200/80 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700">{item.domain}</span>
                  <h3 className="text-base font-bold text-[#0C4A6E] mt-2">{item.title}</h3>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => openEdit(item)} className="p-2 rounded-lg hover:bg-skybrand-100"><Pencil className="w-4 h-4" /></button>
                  <button type="button" onClick={() => remove(item.id)} className="p-2 rounded-lg hover:bg-slate-200"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <p className="text-xs text-ink-muted mt-2">{item.description}</p>
              <p className="text-xs text-ink-soft mt-3"><strong>Duration:</strong> {item.duration} • <strong>Eligibility:</strong> {item.eligibility}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
