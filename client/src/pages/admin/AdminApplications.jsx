import React, { useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

export default function AdminApplications() {
  const { notify } = useToast();
  const [applications, setApplications] = useState([]);

  const load = () => api.get('/admin/applications').then((r) => setApplications(r.applications || []));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/applications/${id}`, { status });
    notify('Application status updated.', 'success');
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    await api.delete(`/admin/applications/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#0A0A0A]">Internship Applications</h2>
        <p className="text-sm text-ink-muted">Review applicant details and securely download uploaded resumes.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[820px]">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-ink-subtle">
            <tr>
              <th className="px-5 py-3">Applicant</th>
              <th className="px-4 py-3">Domain</th>
              <th className="px-4 py-3">College &amp; Branch</th>
              <th className="px-4 py-3">Resume</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {applications.map((a) => (
              <tr key={a.id} className="align-top hover:bg-skybrand-50/30">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#0A0A0A]">{a.full_name}</p>
                  <p className="text-xs text-ink-muted">{a.email}</p>
                  <p className="text-xs text-ink-muted">{a.phone}</p>
                </td>
                <td className="px-4 py-3.5 text-xs font-semibold text-skybrand-700">{a.preferred_domain}</td>
                <td className="px-4 py-3.5 text-xs text-ink-muted">
                  <p>{a.college}</p>
                  <p>{a.branch} • {a.current_semester}</p>
                </td>
                <td className="px-4 py-3.5">
                  {a.resume_stored_name ? (
                    <a
                      href={api.downloadUrl(`/admin/applications/${a.id}/resume`)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#0A0A0A] text-white hover:bg-skybrand-600"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </a>
                  ) : (
                    <span className="text-xs text-ink-subtle">No file</span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <select
                    value={a.status}
                    onChange={(ev) => updateStatus(a.id, ev.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white font-medium"
                  >
                    <option value="new">New</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button type="button" onClick={() => remove(a.id)} className="p-2 rounded-lg hover:bg-slate-200">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {applications.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sm text-ink-muted">No applications received yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
