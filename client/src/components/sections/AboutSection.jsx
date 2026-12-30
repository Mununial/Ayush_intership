import React from 'react';
import { motion } from 'framer-motion';
import { Monitor, Users, LayoutDashboard, MapPin, Target, Compass } from 'lucide-react';
import { fadeUp, staggerContainer, viewportOnce } from '../../lib/motion.js';

const INFRA_ICONS = [Monitor, Users, LayoutDashboard, MapPin];

export default function AboutSection({ company, trainers = [], infrastructure = [] }) {
  return (
    <section id="about" className="py-20 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-20">
        {/* Company Overview */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="lg:col-span-6 space-y-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-600">
              About Ayush Technologies
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0C4A6E] leading-tight">
              A Software Company Built for Practical Engineering Education
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {company?.aboutSummary ||
                'Founded in 2022 in Baramunda, Bhubaneswar, Ayush Technologies is a software development, IT training, and technology solutions company. Our programs bridge academic fundamentals with modern engineering workflows through mentor-led labs, structured curriculum, and dedicated learning progress tracking.'}
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl bg-skybrand-50/80 border border-skybrand-100 p-4">
                <div className="flex items-center gap-2 text-[#0C4A6E] font-semibold text-sm mb-1.5">
                  <Target className="w-4 h-4 text-skybrand-600" />
                  Our Mission
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {company?.mission ||
                    'Deliver practical, industry-aligned software education and structured internship mentorship where every learner builds strong technical fundamentals.'}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-skybrand-200/80 p-4">
                <div className="flex items-center gap-2 text-[#0C4A6E] font-semibold text-sm mb-1.5">
                  <Compass className="w-4 h-4 text-skybrand-600" />
                  Our Vision
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {company?.vision ||
                    'Make enterprise-grade technical training, modern tooling, and structured learning workspaces accessible to ambitious students across Odisha.'}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="lg:col-span-6 relative"
          >
            <div className="rounded-2xl overflow-hidden border border-skybrand-200/80 shadow-card">
              <img
                src="/images/coding-desk.jpg"
                alt="Structured coding environment at Ayush Technologies"
                className="w-full h-[340px] sm:h-[400px] object-cover"
              />
            </div>
            <div className="hidden sm:flex items-center gap-3.5 absolute -bottom-5 -left-5 bg-skybrand-500 text-white px-5 py-3.5 rounded-xl shadow-xl border-b-2 border-skybrand-400">
              <span className="text-2xl font-extrabold text-skybrand-100">Est. 2022</span>
              <span className="text-xs text-slate-300 leading-tight">
                Baramunda, Bhubaneswar
                <br />
                Odisha — 751003
              </span>
            </div>
          </motion.div>
        </div>

        {/* Trainers & Leadership */}
        <div>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-600">
                Leadership &amp; Trainers
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#0C4A6E] mt-1">
                Learn Directly From Practicing Technologists
              </h3>
            </div>
            <p className="text-sm text-ink-muted max-w-md">
              Guidance rooted in real software engineering, data science, and full-stack architecture experience.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4"
          >
            {trainers.map((t) => {
              const nameParts = t.name
                .replace(/^(Dr\.?|Mr\.?|Ms\.?|Mrs\.?|Prof\.?)\s+/i, '')
                .split(/[\s.]+/)
                .filter(Boolean);
              const initials = (
                nameParts.length >= 2
                  ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
                  : nameParts[0]?.slice(0, 2) || 'AT'
              ).toUpperCase();
              return (
                <motion.div
                  key={t.name}
                  variants={fadeUp}
                  className="group rounded-xl border border-skybrand-200/80 bg-white p-5 hover:border-skybrand-400 hover:shadow-card-hover transition-all duration-300"
                >
                  <div className="w-11 h-11 rounded-full bg-skybrand-100 text-skybrand-600 flex items-center justify-center font-bold text-sm mb-4 group-hover:bg-skybrand-500 group-hover:text-white transition-colors">
                    {initials}
                  </div>
                  <h4 className="font-bold text-sm text-[#0C4A6E]">{t.name}</h4>
                  <p className="text-xs font-medium text-skybrand-600 mt-0.5">{t.role}</p>
                  <p className="text-[11px] font-semibold text-ink-subtle mt-2">{t.experience}</p>
                  <p className="text-xs text-ink-muted mt-2 leading-relaxed">{t.focus}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Learning Infrastructure */}
        <div className="rounded-2xl bg-skybrand-50/70 border border-skybrand-100 p-6 sm:p-10">
          <div className="max-w-xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-600">
              Infrastructure
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#0C4A6E] mt-1">
              Environment Built for Focused Technical Practice
            </h3>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {infrastructure.map((item, i) => {
              const Icon = INFRA_ICONS[i % INFRA_ICONS.length];
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-xl p-5 border border-skybrand-200/80/80 hover:border-skybrand-400 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-skybrand-100 text-skybrand-600 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-semibold text-sm text-[#0C4A6E] mb-1.5">{item.title}</h4>
                  <p className="text-xs text-ink-muted leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
