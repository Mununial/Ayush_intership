import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

export default function AdminEnquiries() {
  const { notify } = useToast();
  const [enquiries, setEnquiries] = useState([]);

  const load = () => api.get('/admin/enquiries').then((r) => setEnquiries(r.enquiries || []));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/enquiries/${id}`, { status });
    notify('Status updated.', 'success');
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    await api.delete(`/admin/enquiries/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#0A0A0A]">Course &amp; Contact Enquiries</h2>
        <p className="text-sm text-ink-muted">Track incoming student enquiries and callback requests.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[820px]">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-ink-subtle">
            <tr>
              <th className="px-5 py-3">Student</th>
              <th className="px-4 py-3">Course / Type</th>
              <th className="px-4 py-3">Academic Info</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {enquiries.map((e) => (
              <tr key={e.id} className="align-top hover:bg-skybrand-50/30">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#0A0A0A]">{e.full_name}</p>
                  <p className="text-xs text-ink-muted">{e.email}</p>
                  <p className="text-xs text-ink-muted">{e.mobile}</p>
                </td>
                <td className="px-4 py-3.5 text-xs">
                  <p className="font-semibold text-[#0A0A0A]">{e.selected_course_title || 'General'}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded bg-skybrand-100 text-skybrand-700 capitalize text-[10px] font-semibold">
                    {e.enquiry_type}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-xs text-ink-muted">
                  <p>{e.college_name || '—'}</p>
                  <p>{e.current_year_semester}</p>
                  <p>{e.address}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-ink-muted max-w-[200px]">{e.message || '—'}</td>
                <td className="px-4 py-3.5">
                  <select
                    value={e.status}
                    onChange={(ev) => updateStatus(e.id, ev.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white font-medium"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="enrolled">Enrolled</option>
                    <option value="closed">Closed</option>
                  </select>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button type="button" onClick={() => remove(e.id)} className="p-2 rounded-lg hover:bg-slate-200" aria-label="Delete enquiry">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {enquiries.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sm text-ink-muted">No enquiries submitted yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
