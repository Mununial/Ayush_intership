import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, GraduationCap, MapPin } from 'lucide-react';
import { easeOutSmooth } from '../../lib/motion.js';
import TechIcon from '../common/TechIcon.jsx';

const ROTATING_LINES = [
  'Skills That Scale.',
  'Full Stack Web Apps.',
  'Java, Python & DSA.',
  'AI & Data Foundations.',
  'Practical IT Careers.',
];

const TECH_ITEMS = [
  'HTML5',
  'CSS3',
  'JavaScript',
  'React.js',
  'Node.js',
  'Express.js',
  'MongoDB',
  'Java Programming',
  'Python',
  'Data Structures & Algorithms',
  'MySQL & DBMS',
  'AI & Machine Learning',
  'Android Development',
];

export default function HeroSection({ company, onOpenEnquiry }) {
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setLineIdx((prev) => (prev + 1) % ROTATING_LINES.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const marqueeList = [...TECH_ITEMS, ...TECH_ITEMS];

  return (
    <section
      id="home"
      className="relative min-h-[88vh] flex flex-col justify-between bg-[#182230] overflow-hidden"
    >
      {/* Full-bleed looping background video (code typing + synced backlit keyboard) on BOTH desktop AND mobile */}
      <div className="absolute inset-0 overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/images/hero-poster.jpg"
          aria-hidden="true"
          className="h-full w-full object-cover object-center opacity-85 scale-[1.01] blur-[1px]"
        >
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
        </video>

        {/* Soft light-black frosted glass scrim — video stays crisp while readability pops */}
        <div
          className="absolute inset-0 backdrop-blur-[2px]"
          style={{
            background:
              'linear-gradient(100deg, rgba(24,34,48,0.72) 0%, rgba(30,41,59,0.52) 48%, rgba(30,41,59,0.28) 100%)',
          }}
        />
        <div
          className="absolute inset-0 sm:hidden"
          style={{ background: 'rgba(24,34,48,0.22)' }}
        />
      </div>

      {/* Foreground Hero Content with Continuous Rotating Headline Motion */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-36 sm:pt-44 pb-16 flex-1 flex items-center">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easeOutSmooth }}
            className="inline-flex items-center gap-2 rounded-full border border-skybrand-400/50 bg-[#182230]/60 backdrop-blur-sm px-4 py-1.5 text-xs font-medium tracking-wide text-skybrand-200 mb-6"
          >
            <MapPin className="w-3.5 h-3.5 text-skybrand-300" />
            {company?.heroEyebrow || 'Baramunda, Bhubaneswar • IT Training & Internship'}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: easeOutSmooth }}
            className="text-[31px] sm:text-5xl lg:text-[58px] font-bold leading-[1.13] tracking-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]"
          >
            {company?.heroTitleLine1 || 'Build Real Engineering'}
            <span className="block relative h-[1.24em] overflow-hidden mt-1.5">
              <AnimatePresence mode="wait">
                <motion.span
                  key={lineIdx}
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  exit={{ y: '-100%', opacity: 0 }}
                  transition={{ duration: 0.45, ease: easeOutSmooth }}
                  className="block text-skybrand-300 whitespace-nowrap"
                >
                  {ROTATING_LINES[lineIdx]}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: easeOutSmooth }}
            className="mt-5 text-sm sm:text-lg text-slate-100 max-w-xl leading-relaxed font-normal drop-shadow-[0_1px_12px_rgba(0,0,0,0.75)]"
          >
            {company?.heroSubtitle ||
              'Structured classroom and hybrid training in Full Stack, Java, Python, DSA, AI/ML, DBMS, and Android — paired with hands-on internship tracks and a personal student learning workspace.'}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: easeOutSmooth }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <a
              href="#training"
              className="inline-flex items-center gap-2 rounded-lg bg-skybrand-400 text-[#1E293B] px-5 sm:px-6 py-3 sm:py-3.5 text-sm sm:text-[15px] font-semibold hover:bg-skybrand-300 transition-colors shadow-lg"
            >
              Explore Training Programs
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onOpenEnquiry}
              className="inline-flex items-center gap-2 rounded-lg bg-white text-[#1E293B] px-5 sm:px-6 py-3 sm:py-3.5 text-sm sm:text-[15px] font-semibold hover:bg-skybrand-100 transition-colors shadow-lg"
            >
              Submit Enquiry
            </button>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg border border-white/35 bg-[#182230]/50 backdrop-blur-sm text-white px-4 sm:px-5 py-3 sm:py-3.5 text-sm sm:text-[15px] font-medium hover:border-skybrand-300 hover:text-skybrand-200 transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-skybrand-300" />
              Student Portal
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Continuous smooth tech marquee strip at bottom edge — smoked glass */}
      <div className="relative z-10 border-t border-white/15 bg-[#182230]/70 backdrop-blur-md py-3.5 overflow-hidden">
        <div className="hero-marquee-track">
          {marqueeList.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-2 px-5 text-xs sm:text-[13px] font-medium tracking-wide text-slate-200 whitespace-nowrap"
            >
              <TechIcon name={item} className="w-4 h-4 text-skybrand-300 shrink-0" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
