import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, GraduationCap, MapPin } from 'lucide-react';
import { easeOutSmooth } from '../../lib/motion.js';

export default function HeroSection({ company, onOpenEnquiry }) {
  return (
    <section id="home" className="relative min-h-[84vh] flex items-center bg-[#0A0A0A] overflow-hidden">
      {/* Full-bleed photography with crisp dark readability scrim */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-campus.jpg"
          alt="Modern software engineering workspace at Ayush Technologies"
          className="h-full w-full object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(10,10,10,0.96) 0%, rgba(10,10,10,0.86) 46%, rgba(10,10,10,0.52) 100%)',
          }}
        />
        {/* Subtle sky-blue light accent glow — restrained, editorial */}
        <div
          className="absolute -bottom-24 right-0 w-[420px] h-[420px] rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: '#38BDF8' }}
        />
      </div>

      {/* Main hero content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-36 sm:pt-40 pb-20">
        <div className="max-w-3xl">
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
            className="text-4xl sm:text-5xl lg:text-[58px] font-bold leading-[1.12] tracking-tight text-white"
          >
            {company?.heroTitleLine1 || 'Build Real Engineering'}
            <span className="block text-skybrand-300 mt-1">
              {company?.heroTitleLine2 || 'Skills That Scale.'}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: easeOutSmooth }}
            className="mt-6 text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed font-normal"
          >
            {company?.heroSubtitle ||
              'Structured classroom and hybrid training in Full Stack, Java, Python, DSA, AI/ML, DBMS, and Android — paired with hands-on internship tracks and a personal student learning workspace.'}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: easeOutSmooth }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <a
              href="#training"
              className="inline-flex items-center gap-2 rounded-lg bg-skybrand-400 text-[#0A0A0A] px-6 py-3.5 text-sm sm:text-[15px] font-semibold hover:bg-skybrand-300 transition-colors"
            >
              Explore Training Programs
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onOpenEnquiry}
              className="inline-flex items-center gap-2 rounded-lg bg-white text-[#0A0A0A] px-6 py-3.5 text-sm sm:text-[15px] font-semibold hover:bg-skybrand-100 transition-colors"
            >
              Submit Enquiry
            </button>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/5 backdrop-blur-sm text-white px-5 py-3.5 text-sm sm:text-[15px] font-medium hover:border-skybrand-300 hover:text-skybrand-200 transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-skybrand-300" />
              Student Portal
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
