import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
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
  ChevronDown,
  Flame,
  Bookmark,
  FileText,
  CalendarDays,
  Code2,
  Terminal,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo.jsx';
import TechIcon from '../common/TechIcon.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';

const SHEET_LINKS = [
  { slug: 'dsa-sheet', label: 'DSA Sheet' },
  { slug: 'dp-sheet', label: 'DP Sheet' },
  { slug: 'mern-sheet', label: 'Full Stack / MERN' },
  { slug: 'python-sheet', label: 'Python Sheet' },
  { slug: 'dbms-sql-sheet', label: 'DBMS & SQL' },
  { slug: 'java-sheet', label: 'Java Sheet' },
];

export default function LmsLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [sheetsOpen, setSheetsOpen] = useState(true);
  const [meta, setMeta] = useState({ streak: 0, savedCount: 0 });

  useEffect(() => {
    api
      .get('/student/sheets')
      .then((res) => setMeta({ streak: res.streak || 0, savedCount: res.savedCount || 0 }))
      .catch(() => {});
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = (user?.full_name || 'S')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full">
      <div className="h-[64px] px-4 border-b border-slate-200 flex items-center justify-between gap-2">
        {(!collapsed || isMobile) && (
          <Link to="/" onClick={() => setDrawerOpen(false)}>
            <BrandLogo variant="light" compact />
          </Link>
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-1.5 rounded-lg hover:bg-slate-100"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-skybrand-50 hover:text-[#1E293B] mx-auto"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
        {/* Expandable Sheets Group — exact Apna College style! */}
        <div>
          <button
            type="button"
            onClick={() => {
              if (collapsed && !isMobile) setCollapsed(false);
              setSheetsOpen((o) => !o);
            }}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              location.pathname.startsWith('/student/sheets')
                ? 'bg-skybrand-100 text-skybrand-700'
                : 'text-[#1E293B] hover:bg-skybrand-50'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Code2 className="w-4 h-4 text-skybrand-600 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">Practice Sheets</span>}
            </span>
            {(!collapsed || isMobile) && (
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${sheetsOpen ? 'rotate-180' : ''}`} />
            )}
          </button>

          {sheetsOpen && (!collapsed || isMobile) && (
            <div className="mt-1 ml-3 pl-2.5 border-l border-skybrand-200 space-y-0.5">
              {SHEET_LINKS.map((sh) => (
                <NavLink
                  key={sh.slug}
                  to={`/student/sheets/${sh.slug}`}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                      isActive
                        ? 'bg-[#1E293B] text-white font-semibold'
                        : 'text-ink-soft hover:bg-skybrand-50 hover:text-skybrand-700 font-medium'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <TechIcon
                        name={sh.label}
                        className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-skybrand-300' : 'text-skybrand-600'}`}
                      />
                      <span className="truncate">{sh.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          )}
        </div>

        <div className="pt-2 space-y-0.5">
          {[
            { to: '/student/compiler', label: 'Code Terminal (IDE)', icon: Terminal },
            { to: '/student/roadmap', label: 'Day-Wise Roadmap', icon: CalendarDays },
            { to: '/student/saved', label: `Saved Questions`, icon: Bookmark, badge: meta.savedCount || null },
            { to: '/student/notes', label: 'Downloadable Notes', icon: FileText },
            { to: '/student/dashboard', label: 'Progress Dashboard', icon: LayoutDashboard },
            { to: '/student/subjects', label: 'Subject Lessons', icon: BookOpen },
            { to: '/student/targets', label: 'Daily Targets', icon: Target },
            { to: '/student/assignments', label: 'Assignments', icon: ClipboardList },
            { to: '/student/profile', label: 'Profile & Settings', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                title={item.label}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#1E293B] text-white'
                      : 'text-ink-soft hover:bg-skybrand-50 hover:text-skybrand-700'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-skybrand-300' : 'text-slate-400'}`} />
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </span>
                    {(!collapsed || isMobile) && item.badge ? (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                          isActive ? 'bg-skybrand-400 text-[#1E293B]' : 'bg-skybrand-100 text-skybrand-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {user?.role === 'admin' && (!collapsed || isMobile) && (
          <Link
            to="/admin"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-skybrand-700 bg-skybrand-50 hover:bg-skybrand-100 border border-skybrand-200 mt-3"
          >
            <ShieldCheck className="w-4 h-4" />
            Admin Panel
          </Link>
        )}
      </nav>

      <div className="p-2.5 border-t border-slate-200 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-ink-muted hover:text-[#1E293B] hover:bg-slate-50"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && 'Public Website'}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-ink-muted hover:text-[#1E293B] hover:bg-slate-100"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && 'Sign Out'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#182230]/40 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full shadow-2xl">
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[64px] bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-4 text-xs font-semibold text-ink-soft">
              {[
                { to: '/student/sheets/dsa-sheet', label: 'DSA' },
                { to: '/student/sheets/mern-sheet', label: 'MERN Stack' },
                { to: '/student/sheets/python-sheet', label: 'Python' },
                { to: '/student/sheets/dbms-sql-sheet', label: 'DBMS & SQL' },
                { to: '/student/sheets/java-sheet', label: 'Java' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="inline-flex items-center gap-1.5 hover:text-skybrand-600 transition-colors whitespace-nowrap"
                >
                  <TechIcon name={link.label} className="w-3.5 h-3.5 text-skybrand-600 shrink-0" />
                  <span>{link.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/student/compiler"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1E293B] text-white px-3 py-1.5 text-xs font-semibold hover:bg-skybrand-600 transition-colors"
              title="Open Multi-Language Code Terminal"
            >
              <Terminal className="w-3.5 h-3.5 text-skybrand-300" />
              <span className="hidden sm:inline">Code IDE</span>
            </Link>
            <Link
              to="/student/roadmap"
              className="inline-flex items-center gap-1.5 rounded-full bg-skybrand-50 border border-skybrand-200 px-3 py-1.5 text-xs font-bold text-[#1E293B] hover:bg-skybrand-100 transition-colors"
              title="Daily practice streak"
            >
              <Flame className="w-3.5 h-3.5 text-skybrand-500" />
              <span>{meta.streak} day{meta.streak === 1 ? '' : 's'}</span>
            </Link>
            <Link
              to="/student/profile"
              className="w-8 h-8 rounded-full bg-[#1E293B] text-skybrand-300 text-xs font-bold flex items-center justify-center shrink-0"
              title={user?.full_name}
            >
              {initials}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-5 lg:p-6 max-w-[1560px] w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
