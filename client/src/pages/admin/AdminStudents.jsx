import React, { useEffect, useState } from 'react';
import { UserPlus, KeyRound, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

export default function AdminStudents() {
  const { notify } = useToast();
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    college: '',
    branch: '',
    semester: '',
    course_ids: [],
  });
  const [resetModal, setResetModal] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const load = () => {
    Promise.all([api.get('/admin/students'), api.get('/admin/courses')]).then(([s, c]) => {
      setStudents(s.students || []);
      setCourses(c.courses || []);
    });
  };

  useEffect(() => { load(); }, []);

  const createStudent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/students', form);
      notify('Student account created with assigned credentials.', 'success');
      setShowAdd(false);
      setForm({ full_name: '', email: '', password: '', phone: '', college: '', branch: '', semester: '', course_ids: [] });
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/admin/students/${resetModal.id}`, { new_password: newPassword });
      notify('Password updated.', 'success');
      setResetModal(null);
      setNewPassword('');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const toggleActive = async (s) => {
    await api.patch(`/admin/students/${s.id}`, { is_active: !s.is_active });
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this student account and progress data?')) return;
    await api.delete(`/admin/students/${id}`);
    notify('Student removed.', 'success');
    load();
  };

  const toggleCourse = (cid) => {
    setForm((prev) => ({
      ...prev,
      course_ids: prev.course_ids.includes(cid)
        ? prev.course_ids.filter((x) => x !== cid)
        : [...prev.course_ids, cid],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#0C4A6E]">Students &amp; Progress Monitoring</h2>
          <p className="text-sm text-ink-muted">Assign login credentials, enroll courses, and track LMS completion.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((o) => !o)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600"
        >
          <UserPlus className="w-4 h-4" /> Create Student Account
        </button>
      </div>

      {showAdd && (
        <form onSubmit={createStudent} className="bg-white rounded-2xl border border-skybrand-300 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-base">Assign New Student Credentials</h3>
            <button type="button" onClick={() => setShowAdd(false)}><X className="w-4 h-4" /></button>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <input required placeholder="Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <input required type="email" placeholder="Login Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <input required minLength={6} placeholder="Initial Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <input placeholder="College" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <input placeholder="Branch / Semester" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
          </div>
          <div>
            <p className="text-xs font-semibold mb-2">Assign Enrolled Courses</p>
            <div className="flex flex-wrap gap-2">
              {courses.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => toggleCourse(c.id)}
                  className={`text-xs px-3 py-1.5 rounded-full border ${
                    form.course_ids.includes(c.id)
                      ? 'bg-skybrand-500 text-white border-skybrand-500'
                      : 'bg-white text-ink-soft border-skybrand-300/80'
                  }`}
                >
                  {c.category}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600">
            Create Account
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-skybrand-200/80 overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[780px]">
          <thead className="bg-slate-50 border-b border-skybrand-200/80 text-xs uppercase text-ink-subtle">
            <tr>
              <th className="px-5 py-3">Student</th>
              <th className="px-4 py-3">Enrolled Courses</th>
              <th className="px-4 py-3">LMS Progress</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map((s) => (
              <tr key={s.id} className="hover:bg-skybrand-50/30">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#0C4A6E]">{s.full_name}</p>
                  <p className="text-xs text-ink-muted">{s.email}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-ink-soft">
                  {s.enrollments?.length
                    ? s.enrollments.map((e) => e.title).join(', ')
                    : 'All workspaces open'}
                </td>
                <td className="px-4 py-3.5">
                  <div className="w-36">
                    <div className="flex justify-between text-[11px] font-semibold mb-1">
                      <span>{s.completedLessons}/{s.totalLessons}</span>
                      <span>{s.progressPercent}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-skybrand-500" style={{ width: `${s.progressPercent}%` }} />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleActive(s)}
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${s.is_active ? 'bg-skybrand-100 text-skybrand-700' : 'bg-slate-200 text-ink-subtle'}`}
                  >
                    {s.is_active ? 'Active' : 'Disabled'}
                  </button>
                </td>
                <td className="px-4 py-3.5 text-right space-x-1">
                  <button
                    type="button"
                    onClick={() => { setResetModal(s); setNewPassword(''); }}
                    className="p-2 rounded-lg hover:bg-skybrand-100"
                    title="Reset Password"
                  >
                    <KeyRound className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(s.id)}
                    className="p-2 rounded-lg hover:bg-slate-200"
                    aria-label={`Delete student ${s.full_name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {resetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-skybrand-900/30">
          <form onSubmit={resetPassword} className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4">
            <h3 className="font-bold text-base">Reset Password</h3>
            <p className="text-xs text-ink-muted">Assign a new temporary password for {resetModal.email}.</p>
            <input
              required
              minLength={6}
              type="text"
              placeholder="New password (min 6 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setResetModal(null)} className="px-4 py-2 rounded-lg border text-xs font-medium">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
