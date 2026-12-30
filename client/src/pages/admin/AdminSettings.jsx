import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

export default function AdminSettings() {
  const { notify } = useToast();
  const [company, setCompany] = useState(null);

  useEffect(() => {
    api.get('/admin/settings').then((res) => setCompany(res.company || {}));
  }, []);

  const saveCompany = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/settings/company', company);
      notify('Company & contact settings saved.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (!company) return <div className="py-12 text-center text-sm text-ink-muted">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-[#0C4A6E]">Site Settings</h2>
        <p className="text-sm text-ink-muted">
          Update public hero text, campus address, phone, WhatsApp number, email display, and working hours.
        </p>
      </div>

      <form onSubmit={saveCompany} className="bg-white rounded-2xl border border-skybrand-200/80 p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            ['name', 'Company Name'],
            ['tagline', 'Tagline'],
            ['heroTitleLine1', 'Hero Headline Line 1'],
            ['heroTitleLine2', 'Hero Headline Line 2 (Sky Blue)'],
            ['phone', 'Phone Number'],
            ['whatsapp', 'WhatsApp Number (digits only)'],
            ['email', 'Display Email'],
            ['hours', 'Working Hours'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-semibold mb-1">{label}</label>
              <input
                value={company[key] || ''}
                onChange={(e) => setCompany({ ...company, [key]: e.target.value })}
                className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Office Address</label>
          <input
            value={company.address || ''}
            onChange={(e) => setCompany({ ...company, address: e.target.value })}
            className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">About Summary</label>
          <textarea
            rows={4}
            value={company.aboutSummary || ''}
            onChange={(e) => setCompany({ ...company, aboutSummary: e.target.value })}
            className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600"
        >
          <Save className="w-3.5 h-3.5" /> Save Settings
        </button>
      </form>
    </div>
  );
}
