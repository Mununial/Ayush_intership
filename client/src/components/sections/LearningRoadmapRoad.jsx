import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Rocket,
  Layers,
  BrainCircuit,
  GitBranch,
  Trophy,
  Briefcase,
  ChevronRight,
  Play,
  Pause,
  CheckCircle2,
  ArrowRight,
  Flag,
  MapPin,
} from 'lucide-react';

const STOPS = [
  {
    id: 1,
    step: '1',
    days: 'Days 1 – 15',
    title: 'Zero to Foundations',
    shortTitle: 'Foundations',
    icon: Rocket,
    tagline: 'Start from absolute beginner — zero coding background needed.',
    highlights: ['Logic Building', 'Web / Python / Java', 'Git Basics'],
    learn:
      'Build rock-solid programming fundamentals from day one: variables, logic, HTML/CSS/JavaScript or Python/Java core, plus clean coding habits.',
    lmsBenefit:
      'Step-by-step beginner modules with daily targets, mentor doubt support, and guided lab exercises inside the Ayush LMS.',
    opportunity: 'Strong base to move fast into full stack development & AI without confusion.',
    cta: { label: 'Browse Training Courses', href: '#training', type: 'anchor' },
    // Position along desktop S-curve road (viewBox 0 0 1000 440)
    x: 175,
    y: 120,
    row: 1,
  },
  {
    id: 2,
    step: '2',
    days: 'Days 16 – 35',
    title: 'Full Stack Development',
    shortTitle: 'Full Stack',
    icon: Layers,
    tagline: 'Build complete end-to-end web & backend software systems.',
    highlights: ['React.js UI', 'Node & Express APIs', 'MySQL & MongoDB'],
    learn:
      'Understand how real software platforms work: responsive React interfaces, secure REST APIs, authentication, database modeling, and live cloud deployment.',
    lmsBenefit:
      'Dedicated Full Stack / MERN & DBMS practice checklists with official MDN, React, and MySQL references.',
    opportunity: 'Ability to design, build, and deploy full web applications independently.',
    cta: { label: 'See Full Stack Track', href: '#training', type: 'anchor' },
    x: 500,
    y: 120,
    row: 1,
  },
  {
    id: 3,
    step: '3',
    days: 'Days 36 – 55',
    title: 'AI & Deep Learning',
    shortTitle: 'AI & DL',
    icon: BrainCircuit,
    tagline: 'Build faster using AI tools & learn core ML / Deep Learning.',
    highlights: ['AI-Assisted Dev', 'ML Fundamentals', 'Deep Learning Basics'],
    learn:
      'Master practical AI workflows alongside Python data foundations, machine learning concepts, neural networks, deep learning fundamentals, and intelligent app integration.',
    lmsBenefit:
      'Structured Python + AI/ML lessons showing how to integrate smart features cleanly into software applications.',
    opportunity: 'Stand out as a modern developer who builds with both code and AI.',
    cta: { label: 'Explore AI & Python', href: '#training', type: 'anchor' },
    x: 825,
    y: 120,
    row: 1,
  },
  {
    id: 4,
    step: '4',
    days: 'Days 56 – 70',
    title: 'DSA & Problem Solving',
    shortTitle: 'DSA Sheet',
    icon: GitBranch,
    tagline: 'Sharpen algorithmic thinking in parallel with daily targets.',
    highlights: ['190+ Problems', 'LeetCode Linked', 'Streak Tracker'],
    learn:
      'Master core Data Structures & Algorithms across Arrays, Strings, Linked Lists, Trees, Graphs, and Dynamic Programming using our 34-day structured plan.',
    lmsBenefit:
      'Interactive practice sheet with live stopwatch timer, Beginner/Fast-Track targets, personal notes, bookmarks & Solving Streak details.',
    opportunity: 'Confident coding logic for technical rounds, hackathons, and interviews.',
    cta: { label: 'Open Student LMS', href: '/login', type: 'link' },
    x: 825,
    y: 340,
    row: 2,
  },
  {
    id: 5,
    step: '5',
    days: 'Days 71 – 82',
    title: 'Large Software & Hackathons',
    shortTitle: 'Hackathons',
    icon: Trophy,
    tagline: 'Think like a team engineer and compete in real hackathons.',
    highlights: ['System Design', 'Team Git Workflow', 'Hackathon Ready'],
    learn:
      'Learn how larger software systems are planned, modularized, debugged, reviewed, and pitched — preparing you to build end-to-end solutions under time pressure.',
    lmsBenefit:
      'Cohort Study Group leaderboard, mentor code feedback, and structured capstone task milestones.',
    opportunity: 'Real readiness to participate in college, state & national hackathons.',
    cta: { label: 'Meet Our Approach', href: '#why-us', type: 'anchor' },
    x: 500,
    y: 340,
    row: 2,
  },
  {
    id: 6,
    step: '6',
    days: 'Days 83 – 90',
    title: 'Internships & Career Growth',
    shortTitle: 'Internships',
    icon: Briefcase,
    tagline: 'Step into guided internships and apply with confidence.',
    highlights: ['Ayush Internship', 'Certificate', 'Resume Ready'],
    learn:
      'Consolidate your progress logs, polish your technical resume, practice explaining your architecture clearly, and transition into real-world guided internship tracks.',
    lmsBenefit:
      'Verified learning history, downloadable notes vault, completion certificate, and direct internship application access.',
    opportunity: 'Clear pathway to apply for Ayush Technologies internships and entry-level IT roles.',
    cta: { label: 'Apply for Internship', href: '#internships', type: 'anchor' },
    x: 175,
    y: 340,
    row: 2,
  },
];

// Normalized progress fractions (0..1) where the sky road trail reaches each stop along the S-curve
const STOP_PROGRESS = [0.08, 0.26, 0.44, 0.61, 0.79, 0.98];

// Compute car coordinates + row + tangent angle cleanly for any stop index (0..5)
function getCarPose(stopIdx) {
  const stop = STOPS[stopIdx] || STOPS[0];
  return {
    x: stop.x,
    y: stop.row === 1 ? 34 : 186,
    row: stop.row,
    rotate: stop.row === 1 ? 0 : 180,
  };
}

function TopDownCar({ rotate = 0 }) {
  return (
    <g transform={`rotate(${rotate})`}>
      {/* Soft warm-sky headlight beam */}
      <polygon points="18,-8 58,-22 58,22 18,8" fill="url(#headlightBeam)" opacity="0.72" />
      {/* Wheels */}
      <rect x="-15" y="-12.5" width="9" height="4" rx="1.5" fill="#1E293B" />
      <rect x="6" y="-12.5" width="9" height="4" rx="1.5" fill="#1E293B" />
      <rect x="-15" y="8.5" width="9" height="4" rx="1.5" fill="#1E293B" />
      <rect x="6" y="8.5" width="9" height="4" rx="1.5" fill="#1E293B" />
      {/* Body */}
      <rect x="-20" y="-10" width="40" height="20" rx="7" fill="#0EA5E9" stroke="#1E293B" strokeWidth="1.8" />
      {/* Windshield & roof */}
      <rect x="-10" y="-7.5" width="21" height="15" rx="4" fill="#E0F2FE" />
      <rect x="-7" y="-5.5" width="12" height="11" rx="2.5" fill="#38BDF8" />
      {/* Headlights */}
      <rect x="17" y="-7" width="3" height="4" rx="1" fill="#FFFFFF" />
      <rect x="17" y="3" width="3" height="4" rx="1" fill="#FFFFFF" />
    </g>
  );
}

function StationCard({ stop, active, reached, onSelect, compact = false }) {
  const Icon = stop.icon;
  return (
    <button
      type="button"
      onClick={() => onSelect(stop.id - 1)}
      className={`group w-full text-left rounded-2xl overflow-hidden transition-all duration-200 border ${
        active
          ? 'bg-white border-skybrand-400 shadow-lg ring-2 ring-skybrand-200 -translate-y-0.5'
          : reached
          ? 'bg-white border-skybrand-200 shadow-sm hover:border-skybrand-400'
          : 'bg-white/85 border-slate-200 hover:border-skybrand-300 hover:bg-white'
      }`}
    >
      {/* House-roof header matching screenshot's iconic station look (Sky Blue + Smoked Slate) */}
      <div
        className={`px-3.5 py-2 flex items-center justify-between gap-2 transition-colors ${
          active
            ? 'bg-gradient-to-r from-skybrand-500 to-skybrand-600 text-white'
            : reached
            ? 'bg-skybrand-100 text-[#1E293B]'
            : 'bg-slate-200/80 text-[#334155] group-hover:bg-skybrand-50'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold truncate">
          <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-skybrand-600'}`} />
          <span className="truncate">
            {stop.step} · {stop.shortTitle}
          </span>
        </span>
        <span
          className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full shrink-0 ${
            active
              ? 'bg-white/25 text-white'
              : reached
              ? 'bg-white text-skybrand-700'
              : 'bg-white/70 text-slate-500'
          }`}
        >
          {stop.days}
        </span>
      </div>

      {/* Card body */}
      <div className={compact ? 'p-3.5 space-y-2' : 'p-3 space-y-2'}>
        <p className="text-xs font-bold text-[#1E293B] leading-snug">{stop.title}</p>
        <p className="text-[11px] text-ink-muted leading-snug line-clamp-2">{stop.tagline}</p>
        <div className="flex flex-wrap gap-1 pt-0.5">
          {stop.highlights.map((h) => (
            <span
              key={h}
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                active
                  ? 'bg-skybrand-500 text-white'
                  : reached
                  ? 'bg-skybrand-50 text-skybrand-700 border border-skybrand-200'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {h}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}

export default function LearningRoadmapRoad() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay) return undefined;
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % STOPS.length);
    }, 3200);
    return () => clearInterval(id);
  }, [autoPlay]);

  const activeStop = STOPS[activeIdx];
  const progress = STOP_PROGRESS[activeIdx];
  const carPose = getCarPose(activeIdx);

  return (
    <div
      className="rounded-3xl border border-skybrand-200/80 bg-[#F4FAFF] overflow-hidden shadow-card"
      style={{
        backgroundImage: 'radial-gradient(rgba(14, 165, 233, 0.16) 1.15px, transparent 1.15px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* Top Header Bar + Mini Floating Progress Card (like reference screenshot!) */}
      <div className="px-5 sm:px-8 pt-7 pb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-skybrand-600 bg-white/90 border border-skybrand-200 px-3 py-1 rounded-full">
            <MapPin className="w-3.5 h-3.5" />
            Beginner-to-Industry Fast-Track Roadmap
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1E293B] mt-3 leading-tight">
            From Beginner to <span className="text-skybrand-600">AI + Full Stack Ready</span> in 90 Days
          </h2>
          <p className="text-sm text-ink-muted mt-2 leading-relaxed">
            Click any stop along the road to see what you learn, how our LMS helps you practice daily, and the opportunities unlocked at Ayush Technologies.
          </p>
        </div>

        {/* Mini Live Journey Status Card */}
        <div className="shrink-0 bg-white/95 backdrop-blur-md rounded-2xl border border-skybrand-200 p-4 shadow-sm w-full lg:w-[270px] space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-[#1E293B]">Ayush 90-Day Journey</p>
              <p className="text-[11px] font-semibold text-skybrand-600 mt-0.5">
                Stop {activeStop.step}: {activeStop.shortTitle}
              </p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700 whitespace-nowrap">
              {activeStop.days}
            </span>
          </div>

          <div className="grid grid-cols-6 gap-1">
            {STOPS.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Jump to stop ${st.step}`}
                className={`h-1.5 rounded-full transition-colors ${
                  idx <= activeIdx ? 'bg-skybrand-500' : 'bg-skybrand-100'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[11px] text-ink-subtle font-medium">
              {activeIdx + 1} of {STOPS.length} stops
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-skybrand-200 bg-skybrand-50 text-[11px] font-semibold text-[#1E293B] hover:bg-skybrand-100"
              >
                {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {autoPlay ? 'Pause' : 'Drive'}
              </button>
              <button
                type="button"
                onClick={() => setActiveIdx((p) => (p + 1) % STOPS.length)}
                className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg bg-[#1E293B] text-white text-[11px] font-semibold hover:bg-skybrand-600"
              >
                Next <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* DESKTOP: Interactive Winding S-Curve Highway + Station Cards */}
      <div className="hidden lg:block px-8 pb-6">
        <div className="relative mx-auto max-w-[1060px] pt-2">
          {/* Row 1 Station Houses (Stops 1 -> 2 -> 3) */}
          <div className="grid grid-cols-3 gap-6 px-6 mb-2 relative z-10">
            {STOPS.slice(0, 3).map((stop, idx) => (
              <div key={stop.id} className="relative">
                <StationCard
                  stop={stop}
                  active={activeIdx === idx}
                  reached={idx <= activeIdx}
                  onSelect={setActiveIdx}
                />
                {/* Vertical connector stub down to highway */}
                <div
                  className={`w-2.5 h-5 mx-auto rounded-b-sm transition-colors ${
                    idx <= activeIdx ? 'bg-skybrand-500' : 'bg-slate-300'
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Center Winding S-Curve SVG Highway + Animated Car */}
          <div className="relative -my-2 select-none">
            <svg
              viewBox="0 0 1000 220"
              className="w-full h-auto overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="skyRoadActive" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="55%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#1E293B" />
                </linearGradient>
                <linearGradient id="headlightBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Soft outer asphalt shoulder */}
              <path
                d="M 55 34 L 845 34 C 958 34 958 186 845 186 L 145 186"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="36"
                strokeLinecap="round"
              />
              {/* Main road surface */}
              <path
                d="M 55 34 L 845 34 C 958 34 958 186 845 186 L 145 186"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="28"
                strokeLinecap="round"
              />
              {/* Active sky-blue progress road */}
              <motion.path
                d="M 55 34 L 845 34 C 958 34 958 186 845 186 L 145 186"
                fill="none"
                stroke="url(#skyRoadActive)"
                strokeWidth="28"
                strokeLinecap="round"
                initial={false}
                animate={{ pathLength: progress }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              />
              {/* Dashed center lane markings */}
              <path
                d="M 55 34 L 845 34 C 958 34 958 186 845 186 L 145 186"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeDasharray="10 10"
                opacity="0.85"
              />

              {/* Start Flag Node */}
              <g transform="translate(55, 34)">
                <circle r="13" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2.5" />
                <foreignObject x="-7" y="-7" width="14" height="14">
                  <div xmlns="http://www.w3.org/1999/xhtml" className="flex items-center justify-center w-full h-full">
                    <Flag className="w-3.5 h-3.5 text-skybrand-600" />
                  </div>
                </foreignObject>
                <text x="0" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
                  START
                </text>
              </g>

              {/* Finish Flag Node */}
              <g transform="translate(145, 186)">
                <circle r="13" fill={activeIdx === 5 ? '#1E293B' : '#FFFFFF'} stroke="#0EA5E9" strokeWidth="2.5" />
                <foreignObject x="-7" y="-7" width="14" height="14">
                  <div xmlns="http://www.w3.org/1999/xhtml" className="flex items-center justify-center w-full h-full">
                    <Trophy className={`w-3.5 h-3.5 ${activeIdx === 5 ? 'text-skybrand-300' : 'text-skybrand-600'}`} />
                  </div>
                </foreignObject>
              </g>

              {/* Animated Car smoothly driving to the selected stop */}
              <motion.g
                initial={false}
                animate={{
                  x: carPose.x,
                  y: carPose.y,
                }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                <TopDownCar rotate={carPose.rotate} />
              </motion.g>
            </svg>
          </div>

          {/* Row 2 Station Houses (Stops 6 <- 5 <- 4, matching highway U-turn flow!) */}
          <div className="grid grid-cols-3 gap-6 px-6 mt-2 relative z-10">
            {[STOPS[5], STOPS[4], STOPS[3]].map((stop) => {
              const idx = stop.id - 1;
              return (
                <div key={stop.id} className="relative">
                  <div
                    className={`w-2.5 h-5 mx-auto rounded-t-sm transition-colors ${
                      idx <= activeIdx ? 'bg-skybrand-500' : 'bg-slate-300'
                    }`}
                  />
                  <StationCard
                    stop={stop}
                    active={activeIdx === idx}
                    reached={idx <= activeIdx}
                    onSelect={setActiveIdx}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET: Crisp Vertical Road Timeline (zero horizontal overflow!) */}
      <div className="lg:hidden px-4 sm:px-6 pb-5">
        <div className="relative pl-9 space-y-4">
          {/* Vertical dashed road line */}
          <div className="absolute left-3.5 top-2 bottom-2 w-2 rounded-full bg-slate-200 overflow-hidden">
            <motion.div
              className="w-full bg-skybrand-500 rounded-full"
              initial={false}
              animate={{ height: `${((activeIdx + 1) / STOPS.length) * 100}%` }}
              transition={{ duration: 0.45 }}
            />
          </div>

          {STOPS.map((stop, idx) => {
            const reached = idx <= activeIdx;
            const active = activeIdx === idx;
            return (
              <div key={stop.id} className="relative">
                <span
                  className={`absolute -left-[30px] top-4 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[9px] font-extrabold transition-colors ${
                    active
                      ? 'bg-[#1E293B] border-skybrand-400 text-white scale-110'
                      : reached
                      ? 'bg-skybrand-500 border-white text-white'
                      : 'bg-white border-slate-300 text-slate-500'
                  }`}
                >
                  {stop.step}
                </span>
                <StationCard
                  stop={stop}
                  active={active}
                  reached={reached}
                  onSelect={setActiveIdx}
                  compact
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Stop Detailed Benefit Panel */}
      <div className="border-t border-skybrand-200 bg-white/95 backdrop-blur-md px-5 sm:px-8 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStop.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="grid lg:grid-cols-12 gap-5 items-center"
          >
            <div className="lg:col-span-9 grid sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-skybrand-50/70 border border-skybrand-200 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-skybrand-700 mb-1.5">
                  What You Learn
                </p>
                <p className="text-xs text-[#1E293B] leading-relaxed">{activeStop.learn}</p>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-skybrand-700 mb-1.5">
                  How You Practice in LMS
                </p>
                <p className="text-xs text-ink-muted leading-relaxed">{activeStop.lmsBenefit}</p>
              </div>
              <div className="rounded-xl bg-[#1E293B]/92 text-white p-4 flex flex-col justify-between">
                <p className="text-[10px] font-bold uppercase tracking-wider text-skybrand-300 mb-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Opportunity Unlocked
                </p>
                <p className="text-xs text-slate-100 leading-relaxed">{activeStop.opportunity}</p>
              </div>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-2">
              {activeStop.cta.type === 'link' ? (
                <Link
                  to={activeStop.cta.href}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-skybrand-500 text-white px-4 py-3 text-xs font-bold hover:bg-skybrand-600 transition-colors shadow-sm"
                >
                  {activeStop.cta.label} <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <a
                  href={activeStop.cta.href}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-skybrand-500 text-white px-4 py-3 text-xs font-bold hover:bg-skybrand-600 transition-colors shadow-sm"
                >
                  {activeStop.cta.label} <ArrowRight className="w-4 h-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setActiveIdx((p) => (p + 1) % STOPS.length)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#1E293B] hover:border-skybrand-400 hover:bg-skybrand-50"
              >
                {activeIdx === STOPS.length - 1 ? 'Restart Road' : `Go to Stop ${activeIdx + 2}`}
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
