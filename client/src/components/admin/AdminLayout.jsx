import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Briefcase,
  MessageSquare,
  FileText,
  Users,
  FolderKanban,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  GraduationCap,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/internships', label: 'Internships', icon: Briefcase },
  { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
  { to: '/admin/applications', label: 'Applications', icon: FileText },
  { to: '/admin/students', label: 'Students & Progress', icon: Users },
  { to: '/admin/content', label: 'LMS Content', icon: FolderKanban },
  { to: '/admin/settings', label: 'Site Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full bg-white text-[#0C4A6E] border-r border-skybrand-200">
      <div className="h-[68px] px-5 border-b border-skybrand-100 flex items-center justify-between">
        <Link to="/" onClick={() => setDrawerOpen(false)}>
          <BrandLogo variant="light" compact />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-skybrand-50"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-skybrand-100 bg-skybrand-50/70">
        <p className="text-[11px] uppercase tracking-widest text-skybrand-600 font-bold">Admin Console</p>
        <p className="text-xs text-ink-muted truncate mt-0.5">{user?.email}</p>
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
                    ? 'bg-skybrand-500 text-white shadow-sm'
                    : 'text-ink-soft hover:bg-skybrand-50 hover:text-skybrand-700'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-skybrand-500'}`} />
                  {item.label}
                </>
              )}
            </NavLink>
          );
        })}

        <Link
          to="/student"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-skybrand-700 bg-skybrand-50 hover:bg-skybrand-100 border border-skybrand-200 mt-4"
        >
          <GraduationCap className="w-4 h-4 text-skybrand-500" />
          Preview Student LMS
        </Link>
      </nav>

      <div className="p-3 border-t border-skybrand-100 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs text-ink-muted hover:text-[#0C4A6E] hover:bg-skybrand-50"
        >
          <ExternalLink className="w-4 h-4" />
          View Public Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs text-ink-muted hover:text-[#0C4A6E] hover:bg-skybrand-50"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4FAFF] flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen print-hide">
        <Sidebar />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-skybrand-900/30 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            <Sidebar />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[68px] bg-white border-b border-skybrand-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 print-hide">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-skybrand-50 text-[#0C4A6E]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-sm font-bold text-[#0C4A6E]">Ayush Technologies — Management Panel</h1>
          </div>
          <Link
            to="/admin/content"
            className="px-3.5 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600 transition-colors"
          >
            + Add LMS Content
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
