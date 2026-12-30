import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, GraduationCap, MapPin } from 'lucide-react';
import { easeOutSmooth } from '../../lib/motion.js';
import HeroCodeBackdrop from './HeroCodeBackdrop.jsx';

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
      className="relative min-h-[88vh] flex flex-col justify-between bg-[#0A0A0A] overflow-hidden"
    >
      {/* Slowly drifting photographic backdrop with dark readability scrim */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="/images/hero-campus.jpg"
          alt="Modern software engineering workspace at Ayush Technologies"
          className="h-full w-full object-cover object-center opacity-25 hero-pan"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(10,10,10,0.97) 0%, rgba(10,10,10,0.90) 46%, rgba(5,8,15,0.72) 100%)',
          }}
        />
        <div
          className="absolute -bottom-24 right-10 w-[460px] h-[460px] rounded-full opacity-15 blur-3xl pointer-events-none"
          style={{ background: '#38BDF8' }}
        />
      </div>

      {/* Main hero content — crisp 2-column grid guarantees zero overlap at 1024px–1920px */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-32 sm:pt-36 lg:pt-40 pb-14 flex-1 flex items-center">
        <div className="w-full grid lg:grid-cols-12 gap-10 xl:gap-12 items-center">
          <div className="lg:col-span-6 min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: easeOutSmooth }}
              className="inline-flex items-center gap-2 rounded-full border border-skybrand-400/40 bg-skybrand-400/10 px-4 py-1.5 text-xs font-medium tracking-wide text-skybrand-200 mb-6"
            >
              <MapPin className="w-3.5 h-3.5 text-skybrand-300" />
              {company?.heroEyebrow || 'Baramunda, Bhubaneswar • IT Training & Internship'}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: easeOutSmooth }}
              className="text-[31px] sm:text-5xl lg:text-[48px] xl:text-[52px] font-bold leading-[1.14] tracking-tight text-white"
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
              className="mt-5 text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed font-normal"
            >
              {company?.heroSubtitle ||
                'Structured classroom and hybrid training in Full Stack, Java, Python, DSA, AI/ML, DBMS, and Android — paired with hands-on internship tracks and a personal student learning workspace.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: easeOutSmooth }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <a
                href="#training"
                className="inline-flex items-center gap-2 rounded-lg bg-skybrand-400 text-[#0A0A0A] px-5 sm:px-6 py-3 text-sm font-semibold hover:bg-skybrand-300 transition-colors"
              >
                Explore Training Programs
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onOpenEnquiry}
                className="inline-flex items-center gap-2 rounded-lg bg-white text-[#0A0A0A] px-5 sm:px-6 py-3 text-sm font-semibold hover:bg-skybrand-100 transition-colors"
              >
                Submit Enquiry
              </button>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/5 backdrop-blur-sm text-white px-4 sm:px-5 py-3 text-sm font-medium hover:border-skybrand-300 hover:text-skybrand-200 transition-colors"
              >
                <GraduationCap className="w-4 h-4 text-skybrand-300" />
                Student Portal
              </Link>
            </motion.div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <HeroCodeBackdrop />
          </div>
        </div>
      </div>

      {/* Continuous smooth tech marquee strip — QSpiders bottom-fold rhythm, strictly Sky Blue + Black + White */}
      <div className="relative z-10 border-t border-white/10 bg-[#05080F]/90 backdrop-blur-sm py-3.5 overflow-hidden">
        <div className="hero-marquee-track">
          {marqueeList.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-4 px-5 text-xs sm:text-[13px] font-medium tracking-wide text-slate-300 whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-skybrand-400 shrink-0" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
