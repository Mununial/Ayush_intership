import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Target,
  ClipboardList,
  User,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const LINKS = [
  { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/student/subjects', label: 'My Subjects', icon: BookOpen },
  { to: '/student/targets', label: 'Targets & History', icon: Target },
  { to: '/student/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/student/profile', label: 'Profile', icon: User },
];

export default function LmsLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = (user?.full_name || 'S')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-[68px] px-5 border-b border-slate-200 flex items-center justify-between">
        <Link to="/" onClick={() => setDrawerOpen(false)}>
          <BrandLogo variant="light" compact />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-4 border-b border-slate-100">
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-skybrand-50/80 border border-skybrand-100">
          <div className="w-9 h-9 rounded-full bg-[#0A0A0A] text-skybrand-300 flex items-center justify-center font-bold text-xs shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0A0A0A] truncate">{user?.full_name}</p>
            <p className="text-[11px] text-ink-muted truncate">{user?.branch || 'Student Portal'}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#0A0A0A] text-white'
                    : 'text-ink-soft hover:bg-skybrand-50 hover:text-skybrand-700'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4 h-4 ${isActive ? 'text-skybrand-300' : 'text-slate-400'}`} />
                  {item.label}
                </>
              )}
            </NavLink>
          );
        })}

        {user?.role === 'admin' && (
          <Link
            to="/admin"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-skybrand-700 bg-skybrand-50 hover:bg-skybrand-100 mt-4"
          >
            <ShieldCheck className="w-4 h-4" />
            Switch to Admin Panel
          </Link>
        )}
      </nav>

      <div className="p-3 border-t border-slate-200 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs font-medium text-ink-muted hover:text-[#0A0A0A] hover:bg-slate-50"
        >
          <ExternalLink className="w-4 h-4" />
          Public Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs font-medium text-ink-muted hover:text-[#0A0A0A] hover:bg-slate-100"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[68px] bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-skybrand-600">
                Ayush Technologies LMS
              </p>
              <p className="text-xs text-ink-muted hidden sm:block">
                Structured Learning &amp; Practice Workspace
              </p>
            </div>
          </div>
          <Link
            to="/student/subjects"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A0A0A] text-white text-xs font-semibold hover:bg-skybrand-600 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-skybrand-300" />
            Open Subjects
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
