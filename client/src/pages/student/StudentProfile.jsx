import React, { useState } from 'react';
import { Save, Lock } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';

export default function StudentProfile() {
  const { user, setUser } = useAuth();
  const { notify } = useToast();

  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    college: user?.college || '',
    branch: user?.branch || '',
    semester: user?.semester || '',
    address: user?.address || '',
  });
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '' });

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patch('/auth/profile', profile);
      setUser(res.user);
      notify('Profile updated.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/auth/password', passwords);
      setPasswords({ current_password: '', new_password: '' });
      notify('Password updated successfully.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-[#0C4A6E]">My Profile</h1>
        <p className="text-sm text-ink-muted mt-1">{user?.email}</p>
      </div>

      <form onSubmit={saveProfile} className="bg-white rounded-2xl border border-skybrand-200/80 p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0C4A6E]">Academic &amp; Contact Details</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            ['full_name', 'Full Name'],
            ['phone', 'Mobile Number'],
            ['college', 'College Name'],
            ['branch', 'Branch'],
            ['semester', 'Current Semester'],
            ['address', 'Address'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-semibold mb-1">{label}</label>
              <input
                value={profile[key]}
                onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
              />
            </div>
          ))}
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600"
        >
          <Save className="w-3.5 h-3.5" /> Save Changes
        </button>
      </form>

      <form onSubmit={changePassword} className="bg-white rounded-2xl border border-skybrand-200/80 p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0C4A6E] flex items-center gap-2">
          <Lock className="w-4 h-4 text-skybrand-600" /> Change Password
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Current Password</label>
            <input
              type="password"
              required
              value={passwords.current_password}
              onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
              className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">New Password (min 6 chars)</label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.new_password}
              onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
              className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-skybrand-500 text-[#0C4A6E] text-xs font-semibold hover:bg-skybrand-600 hover:text-white transition-colors"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
