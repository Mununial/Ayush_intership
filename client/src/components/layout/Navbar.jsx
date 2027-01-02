import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  ArrowRight,
  UserCircle2,
  ShieldCheck,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo.jsx';
import TechIcon from '../common/TechIcon.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { OUR_COURSES_MENU } from '../../data/ayushCoursesCatalog.js';

const NAV_LINKS = [
  { label: 'Courses', href: '/courses/oscit', hasCoursesMenu: true },
  { label: 'Training', href: '#training', hasMega: true },
  { label: 'Internships', href: '#internships' },
  { label: 'Why Us', href: '#why-us' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ company, courses = [], onSelectCourse }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [coursesMenuOpen, setCoursesMenuOpen] = useState(false);
  const [activeCat, setActiveCat] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCoursesOpen, setMobileCoursesOpen] = useState(false);
  const [mobileTrainingOpen, setMobileTrainingOpen] = useState(false);
  const megaRef = useRef(null);
  const coursesHoverRef = useRef(false);

  const categories = Array.from(new Set(courses.map((c) => c.category)));

  useEffect(() => {
    if (!activeCat && categories.length) {
      setActiveCat(categories[0]);
    }
  }, [categories.join('|'), activeCat]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
        setCoursesMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const filteredMegaCourses = courses.filter((c) => c.category === activeCat);
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/student';

  const scrollToSection = (href) => {
    setMobileOpen(false);
    setMegaOpen(false);
    setCoursesMenuOpen(false);
    const id = href.replace('#', '');
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else navigate(`/${href}`);
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 transition-all duration-300">
        {/* Top utility bar (desktop) */}
        <div
          className={`hidden md:block text-[11px] transition-all duration-300 ${
            scrolled
              ? 'h-0 overflow-hidden opacity-0 border-0'
              : 'h-8 opacity-100 bg-[#182230]/75 text-white/90 backdrop-blur-md border-b border-white/10'
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
            <div className="flex items-center gap-5">
              <a
                href={`tel:${(company?.phone || '+919938914282').replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 hover:text-skybrand-300 transition-colors"
              >
                <Phone className="w-3 h-3 text-skybrand-300" />
                {company?.phone || '+91 99389 14282'}
              </a>
              <a
                href={`mailto:${company?.email || 'hr@ayushtechnologies.in'}`}
                className="inline-flex items-center gap-1.5 hover:text-skybrand-300 transition-colors"
              >
                <Mail className="w-3 h-3 text-skybrand-300" />
                {company?.email || 'hr@ayushtechnologies.in'}
              </a>
            </div>
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-skybrand-300" />
                Baramunda, Bhubaneswar
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-skybrand-300" />
                {company?.hours || 'Mon – Sat, 10:00 AM – 7:00 PM'}
              </span>
            </div>
          </div>
        </div>

        {/* Main navigation bar */}
        <div
          ref={megaRef}
          className={`transition-all duration-300 ${
            scrolled
              ? 'bg-white text-[#1E293B] shadow-nav border-b border-slate-200/80'
              : 'bg-[#182230]/50 text-white backdrop-blur-lg border-b border-white/15'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[70px] flex items-center justify-between gap-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#home');
              }}
              aria-label="Ayush Technologies Home"
            >
              <BrandLogo variant={scrolled ? 'light' : 'dark'} />
            </a>

            {/* Desktop Nav */}
            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1">
              {NAV_LINKS.map((item) =>
                item.hasCoursesMenu ? (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => {
                      if (!coursesMenuOpen) coursesHoverRef.current = true;
                      setCoursesMenuOpen(true);
                      setMegaOpen(false);
                    }}
                    onMouseLeave={() => {
                      coursesHoverRef.current = false;
                      setCoursesMenuOpen(false);
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (coursesMenuOpen && coursesHoverRef.current) {
                          // Opened right before click by hover — keep open instead of snapping shut!
                          coursesHoverRef.current = false;
                          return;
                        }
                        coursesHoverRef.current = false;
                        setMegaOpen(false);
                        setCoursesMenuOpen((o) => !o);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 xl:px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                        coursesMenuOpen
                          ? scrolled
                            ? 'bg-skybrand-50 text-skybrand-700'
                            : 'bg-skybrand-500/30 text-white'
                          : scrolled
                          ? 'text-[#1E293B] hover:text-skybrand-600 hover:bg-skybrand-50'
                          : 'text-white/95 hover:text-skybrand-300 hover:bg-white/10'
                      }`}
                      aria-expanded={coursesMenuOpen}
                    >
                      {item.label}
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          coursesMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {/* Screenshot-inspired OUR COURSES dropdown (strictly Sky Blue + White + Smoked Charcoal) */}
                    <AnimatePresence>
                      {coursesMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.16 }}
                          className="absolute left-0 top-full pt-2 z-50 w-[300px]"
                        >
                          <div className="bg-white rounded-2xl shadow-2xl border border-skybrand-200 overflow-hidden">
                            <div className="bg-gradient-to-r from-[#1E293B] to-skybrand-600 px-5 py-3">
                              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                                Our Courses
                              </p>
                            </div>
                            <div className="divide-y divide-slate-100">
                              {OUR_COURSES_MENU.map((row) => (
                                <Link
                                  key={row.slug}
                                  to={row.path}
                                  onClick={() => setCoursesMenuOpen(false)}
                                  className="group flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-skybrand-50 transition-colors"
                                >
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-[#1E293B] group-hover:text-skybrand-700 leading-snug">
                                      {row.title}
                                    </p>
                                    <p className="text-xs text-skybrand-600/90 mt-0.5 truncate">
                                      {row.subtitle}
                                    </p>
                                  </div>
                                  <ChevronRight className="w-4 h-4 text-skybrand-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : item.hasMega ? (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => {
                      setMegaOpen(true);
                      setCoursesMenuOpen(false);
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => scrollToSection('#training')}
                      className={`inline-flex items-center gap-1 px-2.5 xl:px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                        scrolled
                          ? 'text-[#1E293B] hover:text-skybrand-600 hover:bg-skybrand-50'
                          : 'text-white/95 hover:text-skybrand-300 hover:bg-white/10'
                      }`}
                      aria-expanded={megaOpen}
                    >
                      {item.label}
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          megaOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>
                ) : (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.href);
                    }}
                    className={`px-2.5 xl:px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                      scrolled
                        ? 'text-[#1E293B] hover:text-skybrand-600 hover:bg-skybrand-50'
                        : 'text-white/95 hover:text-skybrand-300 hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </a>
                )
              )}
            </nav>

            {/* Auth Actions */}
            <div className="hidden lg:flex items-center gap-2.5">
              {user ? (
                <Link
                  to={dashboardPath}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    scrolled
                      ? 'bg-[#1E293B] text-white hover:bg-skybrand-600'
                      : 'bg-skybrand-400 text-[#1E293B] hover:bg-skybrand-300'
                  }`}
                >
                  {user.role === 'admin' ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : (
                    <UserCircle2 className="w-4 h-4" />
                  )}
                  {user.role === 'admin' ? 'Admin Panel' : 'Student Portal'}
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
                      scrolled
                        ? 'border-slate-300 text-[#1E293B] hover:border-skybrand-500 hover:text-skybrand-600'
                        : 'border-white/30 text-white hover:bg-white/10'
                    }`}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      scrolled
                        ? 'bg-[#1E293B] text-white hover:bg-skybrand-600'
                        : 'bg-skybrand-400 text-[#1E293B] hover:bg-skybrand-300'
                    }`}
                  >
                    Register
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className={`lg:hidden p-2 rounded-lg transition-colors ${
                scrolled
                  ? 'text-[#1E293B] hover:bg-slate-100'
                  : 'text-white hover:bg-white/10'
              }`}
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

          {/* Mega-menu dropdown — flex-centered across full header width so it never clips on any screen */}
          <AnimatePresence>
            {megaOpen && categories.length > 0 && (
              <div className="hidden lg:flex justify-center absolute left-0 right-0 top-full px-6 pt-2 pointer-events-none">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                  onMouseLeave={() => setMegaOpen(false)}
                  className="pointer-events-auto w-full max-w-[920px]"
                >
                  <div className="bg-white text-[#1E293B] rounded-2xl shadow-2xl border border-slate-200 overflow-hidden grid grid-cols-12">
                    <div className="col-span-5 min-w-0 bg-skybrand-50/70 border-r border-slate-200/80 p-3 max-h-[380px] overflow-y-auto">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle px-3 py-1.5">
                        Training Categories
                      </p>
                      {categories.map((cat) => {
                        const isActive = cat === activeCat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onMouseEnter={() => setActiveCat(cat)}
                            onClick={() => setActiveCat(cat)}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-left text-sm leading-snug transition-colors ${
                              isActive
                                ? 'bg-[#1E293B] text-white font-medium'
                                : 'text-ink-soft hover:bg-white'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <TechIcon
                                name={cat}
                                className={`w-4 h-4 shrink-0 ${isActive ? 'text-skybrand-300' : 'text-skybrand-600'}`}
                              />
                              <span>{cat}</span>
                            </span>
                            <ChevronRight className={`w-4 h-4 shrink-0 ${isActive ? 'text-skybrand-300' : 'text-slate-400'}`} />
                          </button>
                        );
                      })}
                    </div>
                    <div className="col-span-7 min-w-0 p-5 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-skybrand-600 mb-3">
                        {activeCat}
                      </p>
                      <div className="space-y-3">
                        {filteredMegaCourses.map((course) => (
                          <div
                            key={course.id}
                            className="p-3.5 rounded-xl border border-slate-200 hover:border-skybrand-400 hover:bg-skybrand-50/40 transition-all"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h4 className="font-semibold text-sm text-[#1E293B]">{course.title}</h4>
                                <p className="text-xs text-ink-muted mt-1 line-clamp-2">
                                  {course.short_description}
                                </p>
                              </div>
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700 shrink-0">
                                {course.duration}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setMegaOpen(false);
                                  onSelectCourse?.(course);
                                }}
                                className="text-xs font-semibold text-white bg-[#1E293B] hover:bg-skybrand-600 px-3 py-1.5 rounded-md transition-colors"
                              >
                                Select Course
                              </button>
                              <button
                                type="button"
                                onClick={() => scrollToSection('#training')}
                                className="text-xs font-medium text-skybrand-600 hover:underline"
                              >
                                View in catalog
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-ink-muted">
                      <span>Classroom &amp; hybrid cohorts in Bhubaneswar</span>
                      <button
                        type="button"
                        onClick={() => scrollToSection('#training')}
                        className="font-semibold text-[#1E293B] hover:text-skybrand-600 inline-flex items-center gap-1"
                      >
                        Browse all programs <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Mobile slide-out drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[90] bg-[#182230]/40 backdrop-blur-sm backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-[95] w-[85vw] max-w-[320px] bg-white shadow-2xl flex flex-col lg:hidden"
            >
              <div className="px-5 h-[70px] border-b border-slate-200 flex items-center justify-between">
                <BrandLogo variant="light" compact />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-lg text-[#1E293B] hover:bg-slate-100"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
                {NAV_LINKS.map((item) =>
                  item.hasCoursesMenu ? (
                    <div key={item.label} className="rounded-lg">
                      <button
                        type="button"
                        onClick={() => setMobileCoursesOpen((o) => !o)}
                        className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold text-[#1E293B] hover:bg-skybrand-50 rounded-lg"
                      >
                        <span>Courses</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${mobileCoursesOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {mobileCoursesOpen && (
                        <div className="pl-3 pb-2 space-y-1">
                          {OUR_COURSES_MENU.map((row) => (
                            <Link
                              key={row.slug}
                              to={row.path}
                              onClick={() => setMobileOpen(false)}
                              className="block px-3 py-2 rounded-lg hover:bg-skybrand-50"
                            >
                              <p className="text-xs font-bold text-[#1E293B]">{row.title}</p>
                              <p className="text-[11px] text-skybrand-600">{row.subtitle}</p>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : item.hasMega ? (
                    <div key={item.label} className="rounded-lg">
                      <button
                        type="button"
                        onClick={() => setMobileTrainingOpen((o) => !o)}
                        className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium text-[#1E293B] hover:bg-skybrand-50 rounded-lg"
                      >
                        <span>Training Programs</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${mobileTrainingOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {mobileTrainingOpen && (
                        <div className="pl-4 pb-2 space-y-1">
                          <button
                            type="button"
                            onClick={() => scrollToSection('#training')}
                            className="block w-full text-left px-3 py-2 text-xs font-semibold text-skybrand-600 rounded-md hover:bg-skybrand-50"
                          >
                            All Courses
                          </button>
                          {categories.map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => scrollToSection('#training')}
                              className="flex items-center gap-2 w-full text-left px-3 py-1.5 text-xs text-ink-muted hover:text-[#1E293B] rounded-md"
                            >
                              <TechIcon name={cat} className="w-3.5 h-3.5 text-skybrand-600 shrink-0" />
                              <span>{cat}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => scrollToSection(item.href)}
                      className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#1E293B] hover:bg-skybrand-50 rounded-lg"
                    >
                      {item.label}
                    </button>
                  )
                )}
              </div>
              <div className="p-4 border-t border-slate-200 space-y-2.5 bg-skybrand-50/50">
                {user ? (
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className="block w-full text-center py-2.5 rounded-lg bg-[#1E293B] text-white text-sm font-semibold"
                  >
                    Go to {user.role === 'admin' ? 'Admin Panel' : 'Student Portal'}
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full text-center py-2.5 rounded-lg border border-slate-300 bg-white text-[#1E293B] text-sm font-medium"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full text-center py-2.5 rounded-lg bg-[#1E293B] text-white text-sm font-semibold"
                    >
                      Create Student Account
                    </Link>
                  </>
                )}
                <p className="text-[11px] text-ink-subtle text-center pt-1">
                  {company?.phone || '+91 99389 14282'}
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
