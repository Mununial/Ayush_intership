import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Mail, LogIn, CheckCircle2, AlertCircle } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/common/Toast.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      notify(`Welcome back, ${user.full_name}!`, 'success');
      if (user.role === 'admin') {
        navigate(from && from.startsWith('/admin') ? from : '/admin', { replace: true });
      } else {
        navigate(from && from.startsWith('/student') ? from : '/student', { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-white">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-skybrand-500 text-white flex-col justify-between p-12 relative overflow-hidden">
        <div
          className="absolute -bottom-28 -left-24 w-80 h-80 rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: '#38BDF8' }}
        />
        <div className="relative z-10">
          <Link to="/" aria-label="Back to Ayush Technologies home">
            <BrandLogo variant="dark" />
          </Link>
          <div className="mt-16 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-skybrand-100">
              Learning &amp; Administration Portal
            </p>
            <h1 className="text-4xl font-bold leading-tight">
              Continue Your Structured Learning Journey.
            </h1>
            <p className="text-sm text-skybrand-50 leading-relaxed max-w-md">
              Access subject-wise modules across Web Development, DSA, and DBMS, mark lessons complete, track daily and weekly targets, and review assignments.
            </p>
          </div>
          <ul className="mt-10 space-y-3 text-sm text-white">
            {[
              'Subject-wise interactive learning workspaces',
              'Daily & weekly goal tracking with visual charts',
              'Secure role-based Student & Admin access',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-skybrand-100 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative z-10 text-xs text-skybrand-100">
          BDA Market Complex, Block-A, Baramunda, Bhubaneswar
        </p>
      </div>

      {/* Right Login Card */}
      <div className="lg:col-span-7 flex flex-col justify-center px-6 sm:px-12 py-12 bg-[#F4FAFF]">
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center justify-between mb-8">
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
            <h2 className="text-2xl font-bold text-[#0C4A6E]">Sign In</h2>
            <p className="text-sm text-ink-muted mt-1">
              Log in with your Student or Admin credentials.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-skybrand-500 text-white px-4 py-3 text-xs">
                <AlertCircle className="w-4 h-4 text-skybrand-100 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@ayushtechnologies.in"
                    autoComplete="email"
                    className="w-full rounded-lg border border-skybrand-300/80 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    name="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-skybrand-300/80 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-skybrand-500 text-white py-3 text-sm font-semibold hover:bg-skybrand-600 disabled:opacity-60 transition-colors"
              >
                <LogIn className="w-4 h-4" />
                {submitting ? 'Signing in...' : 'Sign In to Portal'}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-ink-muted">
              New student at Ayush Technologies?{' '}
              <Link to="/register" className="font-semibold text-skybrand-600 hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
