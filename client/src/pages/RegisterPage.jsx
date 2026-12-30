import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/common/Toast.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    college: '',
    branch: '',
    semester: '',
    address: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await register(form);
      notify(`Account created! Welcome, ${user.full_name}.`, 'success');
      navigate('/student', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-white">
      <div className="hidden lg:flex lg:col-span-5 bg-skybrand-500 text-white flex-col justify-between p-12 relative overflow-hidden">
        <div
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: '#38BDF8' }}
        />
        <div className="relative z-10">
          <Link to="/">
            <BrandLogo variant="dark" />
          </Link>
          <div className="mt-16 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-skybrand-100">
              Student Registration
            </p>
            <h1 className="text-4xl font-bold leading-tight">
              Set Up Your Personal Learning Workspace.
            </h1>
            <p className="text-sm text-skybrand-50 leading-relaxed max-w-md">
              Create your free student account to explore Web Development, DSA, and DBMS workspaces, save study notes, and track weekly targets. No payment is required.
            </p>
          </div>
          <ul className="mt-10 space-y-3 text-sm text-white">
            {[
              'Track completed & pending topics cleanly',
              'Manage personal daily & weekly study targets',
              'Receive mentor-uploaded notes & assignments',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-skybrand-100 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative z-10 text-xs text-skybrand-100">
          Enrolled students can also sign in using admin-assigned credentials.
        </p>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-6 sm:px-12 py-12 bg-[#F4FAFF]">
        <div className="w-full max-w-xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-skybrand-700"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Website
            </Link>
            <div className="lg:hidden">
              <BrandLogo variant="light" compact />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-skybrand-200/80 shadow-card p-8">
            <h2 className="text-2xl font-bold text-[#0C4A6E]">Create Student Account</h2>
            <p className="text-sm text-ink-muted mt-1">
              Fill in your basic details to access the learning portal.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-skybrand-500 text-white px-4 py-3 text-xs">
                <AlertCircle className="w-4 h-4 text-skybrand-100 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    name="full_name"
                    required
                    value={form.full_name}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    Password (min 6 chars) *
                  </label>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    College Name
                  </label>
                  <input
                    name="college"
                    value={form.college}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    Semester
                  </label>
                  <input
                    name="semester"
                    value={form.semester}
                    onChange={handleChange}
                    placeholder="6th Sem"
                    className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    Branch / Stream
                  </label>
                  <input
                    name="branch"
                    value={form.branch}
                    onChange={handleChange}
                    placeholder="CSE / IT / BCA / MCA"
                    className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    Address / City
                  </label>
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Bhubaneswar"
                    className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-skybrand-500 text-white py-3 text-sm font-semibold hover:bg-skybrand-600 disabled:opacity-60 transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                {submitting ? 'Creating Account...' : 'Register & Open Student Portal'}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-ink-muted">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-skybrand-600 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
