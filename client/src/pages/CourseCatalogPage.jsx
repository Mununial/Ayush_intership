import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  HelpCircle,
  IndianRupee,
  Laptop,
  Layers,
  Search,
  Sparkles,
  Calendar,
  Award,
  X,
  Compass,
  Info,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import FloatingActions from '../components/layout/FloatingActions.jsx';
import CourseEnquiryModal from '../components/modals/CourseEnquiryModal.jsx';
import TechIcon from '../components/common/TechIcon.jsx';
import { api } from '../lib/api.js';
import {
  OUR_COURSES_MENU,
  OSCIT_PROGRAMS,
  OCOC_CATEGORIES,
  OCOC_COURSES,
  BATCH_SCHEDULE,
  ADMISSION_STEPS,
  ADMISSION_FAQS,
} from '../data/ayushCoursesCatalog.js';

const DETAIL_TABS = [
  { id: 'intro', label: 'Overview' },
  { id: 'eligibility', label: 'Eligibility' },
  { id: 'duration', label: 'Duration' },
  { id: 'exam', label: 'Examination' },
  { id: 'fees', label: 'Fees' },
  { id: 'schedule', label: 'Batch Schedule' },
];

export default function CourseCatalogPage() {
  const { slug = 'oscit' } = useParams();
  const navigate = useNavigate();

  const [site, setSite] = useState(null);
  const [itCourses, setItCourses] = useState([]);
  const [activeTab, setActiveTab] = useState('intro');

  // Optional subjects picker for OS-CIT A (max 1) / OS-CIT A+ (max 3)
  const [pickedSubjects, setPickedSubjects] = useState([]);

  // OCOC catalog filters
  const [ococCat, setOcocCat] = useState('All Categories');
  const [ococHours, setOcocHours] = useState('All');
  const [ococSearch, setOcocSearch] = useState('');
  const [ococDetail, setOcocDetail] = useState(null);

  // Course Selection FAQ + quiz state
  const [openFaq, setOpenFaq] = useState(0);
  const [goalKey, setGoalKey] = useState('beginner');

  // Shared enquiry modal
  const [enquiryModal, setEnquiryModal] = useState({ open: false, course: null, mode: 'course' });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveTab('intro');
    setPickedSubjects([]);
  }, [slug]);

  useEffect(() => {
    Promise.all([api.get('/site'), api.get('/courses')])
      .then(([siteRes, courseRes]) => {
        setSite(siteRes);
        setItCourses(courseRes.courses || []);
      })
      .catch(() => {});
  }, []);

  const openEnquiry = (title, duration = '', mode = 'course') => {
    setEnquiryModal({
      open: true,
      mode,
      course: title ? { id: '', title, duration } : null,
    });
  };

  const toggleOptional = (courseTitle, maxCount) => {
    setPickedSubjects((prev) => {
      if (prev.includes(courseTitle)) return prev.filter((t) => t !== courseTitle);
      if (prev.length >= maxCount) {
        if (maxCount === 1) return [courseTitle];
        return [...prev.slice(1), courseTitle];
      }
      return [...prev, courseTitle];
    });
  };

  const filteredOcoc = useMemo(() => {
    const q = ococSearch.trim().toLowerCase();
    return OCOC_COURSES.filter((c) => {
      if (ococCat !== 'All Categories' && c.category !== ococCat) return false;
      if (ococHours !== 'All' && c.hours !== ococHours) return false;
      if (q && !c.title.toLowerCase().includes(q) && !c.short.toLowerCase().includes(q) && !c.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [ococCat, ococHours, ococSearch]);

  const company = site?.company;
  const program = OSCIT_PROGRAMS[slug] || null;
  const isKnownSlug = Boolean(program) || slug === 'ococ' || slug === 'fees' || slug === 'selection';
  const currentSlug = isKnownSlug ? slug : 'oscit';

  useEffect(() => {
    if (!isKnownSlug) navigate('/courses/oscit', { replace: true });
  }, [isKnownSlug, navigate]);

  const GOALS = [
    {
      key: 'beginner',
      label: 'I am a Beginner / School Student',
      rec: 'oscit',
      title: 'OS-CIT (3 Months)',
      why: 'Start smoothly with 50 sessions covering computer basics, Office tools, internet, email, and digital safety — ₹4,000 total.',
    },
    {
      key: 'one-skill',
      label: 'Basics + 1 Job-Ready Skill',
      rec: 'oscit-a',
      title: 'OS-CIT A (6 Months)',
      why: 'Combine OS-CIT fundamentals with 1 specialized OCOC subject like Tally Prime with GST, Python, Excel, or Graphic Design — ₹9,000 total.',
    },
    {
      key: 'diploma',
      label: 'Complete Multi-Skill Diploma (3 Skills)',
      rec: 'oscit-aplus',
      title: 'OS-CIT A+ (Up to 1 Year)',
      why: 'Study OS-CIT + 3 career electives (e.g., Tally + Design + Python) for maximum versatility and up to 6 track certificates — ₹19,000 total.',
    },
    {
      key: 'single',
      label: 'I Only Want 1 Focused Career Subject',
      rec: 'ococ',
      title: 'OCOC Career Courses (60h / 120h)',
      why: 'Pick directly from 42 focused career electives across Accounting, Programming, Database, Design, Networking & AI/ML.',
    },
  ];
  const recommended = GOALS.find((g) => g.key === goalKey) || GOALS[0];

  return (
    <div className="min-h-screen bg-[#F4FAFF] flex flex-col">
      <Navbar
        company={company}
        courses={itCourses}
        onSelectCourse={(c) => setEnquiryModal({ open: true, course: c, mode: 'course' })}
      />

      {/* Top Hero Banner — Smoked Light-Black Glass + Sky Blue */}
      <section className="pt-[108px] md:pt-[122px] pb-8 bg-gradient-to-br from-[#182230] via-[#1E293B] to-[#0C4A6E] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-skybrand-200">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span>Courses</span>
            <span>/</span>
            <span className="text-white font-semibold">
              {OUR_COURSES_MENU.find((m) => m.slug === currentSlug)?.title || 'OS-CIT'}
            </span>
          </div>

          <div className="max-w-3xl space-y-2.5">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-skybrand-300 bg-white/10 border border-skybrand-400/40 px-3 py-1 rounded-full">
              <GraduationCap className="w-3.5 h-3.5" />
              Ayush Technologies • Baramunda, Bhubaneswar
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">
              {program
                ? program.title
                : currentSlug === 'ococ'
                ? 'OCOC — 42 Career-Oriented Computer Courses'
                : currentSlug === 'fees'
                ? 'All Course Fees & Installment Structure'
                : 'Course Selection — See the Journey Before You Join'}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {program
                ? program.tagline
                : currentSlug === 'ococ'
                ? 'Choose focused 60-hour or 120-hour skill tracks across Accounting, Programming, Database, Design, Networking, Cyber Security, and AI/ML.'
                : currentSlug === 'fees'
                ? 'Transparent fee structure with installment and seat-booking options. Enquiry-only platform — zero online payment is collected here.'
                : 'Compare OS-CIT, OS-CIT A, OS-CIT A+, and OCOC tracks side by side, follow the 8-step journey, and get answers to common admission questions.'}
            </p>
          </div>

          {/* Persistent 6-Option Quick Switcher Bar */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2 pb-1">
            {OUR_COURSES_MENU.map((item) => {
              const active = item.slug === currentSlug;
              return (
                <Link
                  key={item.slug}
                  to={item.path}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                    active
                      ? 'bg-skybrand-400 text-[#1E293B] border-skybrand-300 shadow'
                      : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  }`}
                >
                  {item.title}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* === 1. OS-CIT / OS-CIT A / OS-CIT A+ DETAIL VIEW === */}
        {program && (
          <>
            {/* Quick Stat Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {program.quickStats.map((st) => (
                <div key={st.label} className="bg-white rounded-2xl border border-skybrand-200 p-5 shadow-card">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">{st.label}</p>
                  <p className="text-2xl font-extrabold text-[#1E293B] mt-1">{st.value}</p>
                </div>
              ))}
            </div>

            {/* Section Tabs + CTA */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-white p-1.5 rounded-xl border border-slate-200">
                {DETAIL_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      activeTab === t.id
                        ? 'bg-[#1E293B] text-white'
                        : 'text-ink-muted hover:text-[#1E293B] hover:bg-skybrand-50'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const extra = pickedSubjects.length ? ` + ${pickedSubjects.join(', ')}` : '';
                  openEnquiry(`${program.code}${extra}`, program.duration);
                }}
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-skybrand-500 text-white px-5 py-2.5 text-sm font-bold hover:bg-skybrand-600 shadow-sm"
              >
                Enquire / Register <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Tab Content Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-6">
              {activeTab === 'intro' && (
                <div className="grid lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-7 space-y-4">
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-skybrand-100 text-skybrand-700">
                      {program.badge}
                    </span>
                    <h2 className="text-2xl font-bold text-[#1E293B]">About {program.code} at Ayush Technologies</h2>
                    {program.overview.map((p, i) => (
                      <p key={i} className="text-sm text-ink-muted leading-relaxed">{p}</p>
                    ))}
                    <div className="pt-2 space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-skybrand-700">Key Highlights</p>
                      <ul className="grid sm:grid-cols-2 gap-2.5">
                        {program.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2 text-xs text-[#1E293B] font-medium">
                            <CheckCircle2 className="w-4 h-4 text-skybrand-500 shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="lg:col-span-5 space-y-4">
                    <div className="rounded-2xl bg-[#1E293B] text-white p-6 space-y-3 border-b-4 border-skybrand-400">
                      <p className="text-[11px] uppercase tracking-widest text-skybrand-300 font-semibold">Program Snapshot</p>
                      {[
                        ['Duration', program.duration],
                        ['Learning Hours', program.totalHours],
                        ['Subjects', program.subjectsLabel],
                        ['Total Marks', program.totalMarks],
                        ['Certificates', program.certificatesLabel],
                        ['Total Fee', `${program.fee} (All Incl.)`],
                      ].map(([k, v]) => (
                        <div key={k} className="flex items-center justify-between text-xs border-b border-white/10 pb-2">
                          <span className="text-slate-300">{k}</span>
                          <span className="font-bold text-white">{v}</span>
                        </div>
                      ))}
                      <p className="text-[11px] text-skybrand-200 pt-1">
                        Enquiry-only website — zero online payment is collected.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'eligibility' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#1E293B]">Who Can Join {program.code}?</h2>
                    <p className="text-sm text-ink-muted mt-1">{program.eligibility.summary}</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {program.eligibility.groups.map((g) => (
                      <div key={g} className="rounded-xl border border-skybrand-200 bg-skybrand-50/70 px-4 py-3 text-xs font-semibold text-[#1E293B] flex items-center gap-2">
                        <Check className="w-4 h-4 text-skybrand-600 shrink-0" />
                        <span>{g}</span>
                      </div>
                    ))}
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                    {program.eligibility.categories.map((cat) => (
                      <div key={cat.num} className="rounded-xl border border-slate-200 p-4 bg-white">
                        <span className="inline-flex w-7 h-7 rounded-full bg-skybrand-500 text-white text-xs font-bold items-center justify-center mb-2">
                          {cat.num}
                        </span>
                        <h3 className="text-sm font-bold text-[#1E293B]">{cat.name}</h3>
                        <p className="text-xs text-ink-muted mt-1 leading-relaxed">{cat.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <span className="text-xs font-bold text-[#1E293B]">Learning Mediums:</span>
                    {program.eligibility.mediums.map((m) => (
                      <span key={m} className="text-xs font-semibold px-3 py-1 rounded-full bg-skybrand-100 text-skybrand-700">{m}</span>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'duration' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#1E293B]">Learning Breakdown — {program.totalHours}</h2>
                    <p className="text-sm text-ink-muted mt-1">Structured theory, hands-on practical lab tasks, and revision milestones.</p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    {program.breakdown.map((b) => (
                      <div key={b.type} className="rounded-2xl border border-skybrand-200 bg-skybrand-50/50 p-5">
                        <Laptop className="w-6 h-6 text-skybrand-600 mb-3" />
                        <p className="text-2xl font-extrabold text-[#1E293B]">{b.hours}</p>
                        <p className="text-sm font-bold text-skybrand-700 mt-0.5">{b.type}</p>
                        <p className="text-xs text-ink-muted mt-1.5">{b.mode}</p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#1E293B]">System Requirements</p>
                    <ul className="space-y-1.5 text-xs text-ink-muted">
                      {program.requirements.map((r) => (
                        <li key={r} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-skybrand-500 shrink-0" />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'exam' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-bold text-[#1E293B]">Examination Structure</h2>
                    <p className="text-sm text-ink-muted mt-1">{program.exam.summary}</p>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-sm min-w-[540px]">
                      <thead className="bg-[#1E293B] text-white text-xs uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-3">Component</th>
                          <th className="px-4 py-3">Marks / Policy</th>
                          <th className="px-4 py-3">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                        {program.exam.rows.map((row) => (
                          <tr key={row.part} className="even:bg-skybrand-50/40">
                            <td className="px-4 py-3 font-bold text-[#1E293B]">{row.part}</td>
                            <td className="px-4 py-3 font-semibold text-skybrand-700 whitespace-nowrap">{row.marks}</td>
                            <td className="px-4 py-3 text-ink-muted">{row.detail}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'fees' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#1E293B]">{program.code} Fee Structure</h2>
                    <p className="text-sm text-ink-muted mt-1">Transparent pricing — enquire to confirm current batch schedule &amp; certification option.</p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="rounded-2xl bg-[#1E293B] text-white p-6 border-b-4 border-skybrand-400">
                      <p className="text-xs uppercase tracking-wider text-skybrand-300 font-semibold">{program.fullPlan.label}</p>
                      <p className="text-3xl font-extrabold mt-2">{program.fullPlan.amount}</p>
                      <p className="text-xs text-slate-300 mt-2">{program.fullPlan.detail}</p>
                    </div>
                    <div className="rounded-2xl border border-skybrand-300 bg-skybrand-50/70 p-6">
                      <p className="text-xs uppercase tracking-wider text-skybrand-700 font-semibold">{program.installmentPlan.label}</p>
                      <p className="text-xl font-extrabold text-[#1E293B] mt-2">{program.installmentPlan.amount}</p>
                      <p className="text-xs text-ink-muted mt-2">{program.installmentPlan.detail}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-6">
                      <p className="text-xs uppercase tracking-wider text-ink-subtle font-semibold">Seat Booking Option</p>
                      <p className="text-2xl font-extrabold text-[#1E293B] mt-2">{program.seatBooking.bookingAmount}</p>
                      <p className="text-xs text-ink-muted mt-2">
                        {program.seatBooking.window}. Balance: {program.seatBooking.balance}.
                      </p>
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {program.included.map((inc) => (
                      <div key={inc} className="flex items-center gap-2 text-xs font-medium text-[#1E293B]">
                        <CheckCircle2 className="w-4 h-4 text-skybrand-500 shrink-0" />
                        {inc}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-skybrand-50 border border-skybrand-200 px-4 py-3 text-xs text-[#1E293B]">
                    <Info className="w-4 h-4 text-skybrand-600 shrink-0" />
                    <span>No online payment is collected on this website. All fee confirmations happen at our Baramunda, Bhubaneswar campus.</span>
                  </div>
                </div>
              )}

              {activeTab === 'schedule' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#1E293B]">Monthly Batch Schedule</h2>
                    <p className="text-sm text-ink-muted mt-1">New batches open every month — join any day and begin from Session 1.</p>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs min-w-[600px]">
                      <thead className="bg-[#1E293B] text-white uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-2.5">Batch Month</th>
                          <th className="px-4 py-2.5">Admission Window</th>
                          <th className="px-4 py-2.5">{slug === 'oscit' ? 'Final Exam' : 'Normal Completion'}</th>
                          <th className="px-4 py-2.5">{slug === 'oscit' ? 'Certificate' : 'Early Exam Eligibility'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {BATCH_SCHEDULE.map((row) => (
                          <tr key={row.month} className="even:bg-skybrand-50/40">
                            <td className="px-4 py-2.5 font-bold text-[#1E293B]">{row.month}</td>
                            <td className="px-4 py-2.5 text-ink-muted">{row.window}</td>
                            <td className="px-4 py-2.5 font-medium text-[#1E293B]">
                              {slug === 'oscit' ? row.oscitExam : slug === 'oscit-a' ? row.normal6m : row.normal12m}
                            </td>
                            <td className="px-4 py-2.5 text-skybrand-700 font-semibold">
                              {slug === 'oscit' ? row.cert : row.earlyExam}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Optional Subject Picker for OS-CIT A (1) and OS-CIT A+ (3) */}
            {program.optionalCount > 0 && (
              <div className="bg-white rounded-2xl border border-skybrand-300 p-6 sm:p-8 shadow-card space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-[#1E293B]">
                      Choose {program.optionalCount === 1 ? '1 Optional' : 'Up to 3 Optional'} OCOC Subject{program.optionalCount > 1 ? 's' : ''}
                    </h2>
                    <p className="text-xs text-ink-muted mt-1">
                      Selected: <strong className="text-skybrand-700">{pickedSubjects.length}/{program.optionalCount}</strong>
                      {pickedSubjects.length > 0 && ` — ${pickedSubjects.join(', ')}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiry(
                        `${program.code}${pickedSubjects.length ? ` (${pickedSubjects.join(' + ')})` : ''}`,
                        program.duration
                      )
                    }
                    className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#1E293B] text-white px-5 py-2.5 text-xs font-bold hover:bg-skybrand-600"
                  >
                    Enquire With Selection <ArrowRight className="w-4 h-4 text-skybrand-300" />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
                  {OCOC_COURSES.map((c) => {
                    const selected = pickedSubjects.includes(c.title);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleOptional(c.title, program.optionalCount)}
                        className={`text-left rounded-xl border p-3.5 transition-all flex items-start justify-between gap-2 ${
                          selected
                            ? 'bg-skybrand-50 border-skybrand-500 ring-1 ring-skybrand-300'
                            : 'bg-white border-slate-200 hover:border-skybrand-300'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E293B] truncate">{c.title}</p>
                          <p className="text-[11px] text-ink-subtle mt-0.5">{c.category} • {c.hours}</p>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center mt-0.5 ${
                            selected ? 'bg-skybrand-500 border-skybrand-500 text-white' : 'border-slate-300'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* === 2. OCOC — 42 CAREER-ORIENTED COURSES === */}
        {currentSlug === 'ococ' && (
          <div className="space-y-6">
            {/* Search & Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[210px]">
                  <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="ococ-search"
                    name="ococ-search"
                    type="search"
                    value={ococSearch}
                    onChange={(e) => setOcocSearch(e.target.value)}
                    placeholder="Search 42 career courses (Tally, Python, Photoshop, AutoCAD...)"
                    className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
                <select
                  aria-label="Filter by duration"
                  value={ococHours}
                  onChange={(e) => setOcocHours(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#1E293B]"
                >
                  <option value="All">All Durations</option>
                  <option value="60 Hours">60 Hours</option>
                  <option value="120 Hours">120 Hours</option>
                </select>
                <span className="text-xs font-bold text-skybrand-700 bg-skybrand-100 px-3 py-1.5 rounded-full">
                  {filteredOcoc.length} courses
                </span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {OCOC_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setOcocCat(cat)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors border ${
                      ococCat === cat
                        ? 'bg-[#1E293B] text-white border-[#1E293B]'
                        : 'bg-skybrand-50/70 text-[#1E293B] border-skybrand-200 hover:border-skybrand-400'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid of all 42 OCOC Courses */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredOcoc.map((c) => (
                <article
                  key={c.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between hover:border-skybrand-400 hover:shadow-card-hover transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span className="w-10 h-10 rounded-xl bg-[#1E293B] text-skybrand-300 flex items-center justify-center shrink-0">
                        <TechIcon name={`${c.title} ${c.category}`} className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700 whitespace-nowrap">
                        {c.hours}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-skybrand-600">{c.category}</p>
                    <h2 className="text-base font-bold text-[#1E293B] mt-0.5">{c.title}</h2>
                    <p className="text-xs text-ink-muted mt-2 leading-relaxed">{c.short}</p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setOcocDetail(c)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 py-2 text-xs font-semibold text-[#1E293B] hover:border-skybrand-500 hover:text-skybrand-700"
                    >
                      <BookOpen className="w-3.5 h-3.5" /> Details
                    </button>
                    <button
                      type="button"
                      onClick={() => openEnquiry(`OCOC — ${c.title}`, c.hours)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1E293B] py-2 text-xs font-semibold text-white hover:bg-skybrand-600"
                    >
                      Enquire <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* === 3. ALL COURSE FEES COMPARISON === */}
        {currentSlug === 'fees' && (
          <div className="space-y-8">
            <div className="grid md:grid-cols-3 gap-6">
              {Object.values(OSCIT_PROGRAMS).map((p) => (
                <div
                  key={p.slug}
                  className={`rounded-2xl border p-6 flex flex-col justify-between ${
                    p.slug === 'oscit-a'
                      ? 'bg-[#1E293B] text-white border-skybrand-400 border-b-4 shadow-xl'
                      : 'bg-white text-[#1E293B] border-slate-200 shadow-card'
                  }`}
                >
                  <div className="space-y-3">
                    <span className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      p.slug === 'oscit-a' ? 'bg-skybrand-400 text-[#1E293B]' : 'bg-skybrand-100 text-skybrand-700'
                    }`}>
                      {p.duration} • {p.totalHours}
                    </span>
                    <h2 className="text-2xl font-extrabold">{p.code}</h2>
                    <p className={`text-4xl font-extrabold ${p.slug === 'oscit-a' ? 'text-skybrand-300' : 'text-skybrand-600'}`}>
                      {p.fee}
                    </p>
                    <p className={`text-xs ${p.slug === 'oscit-a' ? 'text-slate-300' : 'text-ink-muted'}`}>
                      Installment: <strong>{p.installmentPlan.amount}</strong>
                    </p>
                    <p className={`text-xs ${p.slug === 'oscit-a' ? 'text-slate-300' : 'text-ink-muted'}`}>
                      Seat Booking: <strong>{p.seatBooking.bookingAmount}</strong> ({p.seatBooking.window})
                    </p>
                    <ul className="space-y-2 pt-3 border-t border-current/10">
                      {p.included.map((inc) => (
                        <li key={inc} className="flex items-start gap-2 text-xs">
                          <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${p.slug === 'oscit-a' ? 'text-skybrand-300' : 'text-skybrand-500'}`} />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-6 space-y-2">
                    <button
                      type="button"
                      onClick={() => openEnquiry(p.code, p.duration)}
                      className={`w-full rounded-xl py-2.5 text-xs font-bold transition-colors ${
                        p.slug === 'oscit-a'
                          ? 'bg-skybrand-400 text-[#1E293B] hover:bg-skybrand-300'
                          : 'bg-[#1E293B] text-white hover:bg-skybrand-600'
                      }`}
                    >
                      Enquire for {p.code}
                    </button>
                    <Link
                      to={`/courses/${p.slug}`}
                      className={`block w-full text-center text-xs font-semibold py-1.5 hover:underline ${
                        p.slug === 'oscit-a' ? 'text-skybrand-300' : 'text-skybrand-600'
                      }`}
                    >
                      View full syllabus &amp; details →
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Side-by-Side Comparison Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-card">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-skybrand-600" />
                <h3 className="text-base font-bold text-[#1E293B]">Side-by-Side Comparison</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm min-w-[680px]">
                  <thead className="bg-[#1E293B] text-white">
                    <tr>
                      <th className="px-5 py-3">Feature</th>
                      <th className="px-5 py-3">OS-CIT</th>
                      <th className="px-5 py-3">OS-CIT A</th>
                      <th className="px-5 py-3">OS-CIT A+</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ['Duration', '3 Months', '6 Months (min 3m)', 'Up to 1 Year (min 3m)'],
                      ['Total Hours', '144 Hours', '264 Hours', '504 Hours'],
                      ['Subjects', '1 (OS-CIT Core)', '2 (Core + 1 Optional)', '4 (Core + 3 Optionals)'],
                      ['Optional Electives', 'None', 'Any 1 of 42 OCOC', 'Any 3 of 42 OCOC'],
                      ['Total Marks', '100 (50+50)', '200 (100/subject)', '400 (100/subject)'],
                      ['Final Exam', '1 hr MCQ (pass 20/50)', '1 hr MCQ / subject', '1 hr MCQ / subject'],
                      ['Re-Exam Fee', '₹250 (if needed)', '₹250 / subject', '₹250 / subject'],
                      ['Total Fee', '₹4,000', '₹9,000', '₹19,000'],
                    ].map(([feat, a, b, c]) => (
                      <tr key={feat} className="even:bg-skybrand-50/40">
                        <td className="px-5 py-3 font-bold text-[#1E293B]">{feat}</td>
                        <td className="px-5 py-3 text-ink-muted">{a}</td>
                        <td className="px-5 py-3 font-medium text-[#1E293B]">{b}</td>
                        <td className="px-5 py-3 text-ink-muted">{c}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl bg-skybrand-50 border border-skybrand-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#1E293B]">Looking for a Single OCOC Course or IT Training Track?</h3>
                <p className="text-xs text-ink-muted mt-1">
                  Enquire for single 60h/120h OCOC subject fees or our Full Stack, Python, Java, DSA &amp; AI/ML courses. No online payment collected here.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openEnquiry('OCOC / Course Fee Enquiry', '')}
                className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#1E293B] text-white px-5 py-2.5 text-xs font-bold hover:bg-skybrand-600"
              >
                Ask About Fees <ArrowRight className="w-4 h-4 text-skybrand-300" />
              </button>
            </div>
          </div>
        )}

        {/* === 4. COURSE SELECTION — JOURNEY & FAQs === */}
        {currentSlug === 'selection' && (
          <div className="space-y-10">
            {/* Quick Interactive Recommender */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-5">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-skybrand-600" />
                <h2 className="text-xl font-bold text-[#1E293B]">Which Course Fits You Best?</h2>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {GOALS.map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => setGoalKey(g.key)}
                    className={`rounded-xl border p-4 text-left text-xs font-semibold transition-all ${
                      goalKey === g.key
                        ? 'bg-[#1E293B] text-white border-[#1E293B]'
                        : 'bg-skybrand-50/60 text-[#1E293B] border-skybrand-200 hover:border-skybrand-400'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-skybrand-50 border border-skybrand-300 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-skybrand-700 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> Recommended Track
                  </p>
                  <h3 className="text-lg font-extrabold text-[#1E293B] mt-0.5">{recommended.title}</h3>
                  <p className="text-xs text-ink-muted mt-1">{recommended.why}</p>
                </div>
                <Link
                  to={`/courses/${recommended.rec}`}
                  className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-skybrand-500 text-white px-5 py-2.5 text-xs font-bold hover:bg-skybrand-600"
                >
                  Explore {recommended.title.split(' (')[0]} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* 8-Step Admission-to-Certificate Journey */}
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-[#1E293B]">8-Step Journey: From Enquiry to Certificate</h2>
                <p className="text-sm text-ink-muted mt-1">Clear, transparent process followed for every Ayush Technologies batch.</p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {ADMISSION_STEPS.map((st) => (
                  <div key={st.step} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-sm hover:border-skybrand-400 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="w-8 h-8 rounded-full bg-[#1E293B] text-skybrand-300 text-xs font-extrabold flex items-center justify-center">
                        {st.step}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700">
                        {st.time}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#1E293B] pt-1">{st.title}</h3>
                    <p className="text-xs text-ink-muted leading-relaxed">{st.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 10 Admission FAQs */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-skybrand-600" />
                <h2 className="text-2xl font-bold text-[#1E293B]">Admission FAQs</h2>
              </div>
              <div className="space-y-2.5">
                {ADMISSION_FAQS.map((faq, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={faq.q} className={`rounded-xl border bg-white ${open ? 'border-skybrand-400' : 'border-slate-200'}`}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? -1 : idx)}
                        className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left"
                      >
                        <span className="text-sm font-semibold text-[#1E293B]">{faq.q}</span>
                        <ChevronDown className={`w-4 h-4 text-skybrand-600 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <p className="px-5 pb-4 text-xs sm:text-sm text-ink-muted leading-relaxed">{faq.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* OCOC Course Detail Modal */}
      {ococDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182230]/50 backdrop-blur-md">
          <div className="bg-white rounded-2xl w-full max-w-lg border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#1E293B] text-white px-5 py-4 flex items-start justify-between gap-3 border-b-4 border-skybrand-400">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-skybrand-300 font-semibold">{ococDetail.category}</p>
                <h3 className="text-lg font-bold mt-0.5">{ococDetail.title}</h3>
              </div>
              <button type="button" onClick={() => setOcocDetail(null)} className="p-1.5 rounded hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-skybrand-100 text-skybrand-700 font-bold">
                  <Clock className="w-3.5 h-3.5" /> {ococDetail.hours}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-[#1E293B] font-medium">
                  <Award className="w-3.5 h-3.5 text-skybrand-600" /> Certificate Track
                </span>
              </div>
              <p className="text-sm text-ink-muted leading-relaxed">{ococDetail.short}</p>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1E293B] mb-2">Key Topics Covered</p>
                <ul className="space-y-1.5">
                  {ococDetail.topics.map((t) => (
                    <li key={t} className="flex items-center gap-2 text-xs text-ink-soft">
                      <CheckCircle2 className="w-3.5 h-3.5 text-skybrand-500 shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <button type="button" onClick={() => setOcocDetail(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-[#1E293B]">
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const c = ococDetail;
                    setOcocDetail(null);
                    openEnquiry(`OCOC — ${c.title}`, c.hours);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#1E293B] text-white text-xs font-bold hover:bg-skybrand-600"
                >
                  Enquire / Register <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer company={company} courses={itCourses} />
      <FloatingActions
        company={company}
        onOpenCallback={() => openEnquiry('', '', 'callback')}
      />
      <CourseEnquiryModal
        open={enquiryModal.open}
        course={enquiryModal.course}
        courses={itCourses}
        company={company}
        mode={enquiryModal.mode}
        onClose={() => setEnquiryModal((p) => ({ ...p, open: false }))}
      />
    </div>
  );
}
