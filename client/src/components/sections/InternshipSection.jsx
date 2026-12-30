import React from 'react';
import { motion } from 'framer-motion';
import { Clock, GraduationCap, ArrowRight, MapPin } from 'lucide-react';
import { fadeUp, staggerContainer, viewportOnce } from '../../lib/motion.js';
import TechIcon from '../common/TechIcon.jsx';

export default function InternshipSection({ internships = [], onApply }) {
  return (
    <section id="internships" className="py-20 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-600">
              Internship Programs
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0C4A6E] mt-2">
              Domain-Focused Internships With Mentor Guidance
            </h2>
            <p className="text-sm sm:text-base text-ink-muted mt-3">
              Structured short- and medium-term internship tracks at Baramunda, Bhubaneswar covering web engineering, Python, data analytics, AI, and drone R&amp;D.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onApply(null)}
            className="self-start md:self-auto inline-flex items-center gap-2 rounded-lg border border-skybrand-500 px-5 py-2.5 text-sm font-semibold text-[#0C4A6E] hover:bg-skybrand-600 hover:text-white transition-colors"
          >
            Open Application Form <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {internships.map((item) => (
            <motion.article
              key={item.id}
              variants={fadeUp}
              className="group rounded-2xl border border-skybrand-200/80 bg-white overflow-hidden flex flex-col justify-between hover:border-skybrand-400 hover:shadow-card-hover transition-all duration-200"
            >
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-skybrand-100 text-skybrand-600 flex items-center justify-center shrink-0 group-hover:bg-skybrand-500 group-hover:text-white transition-colors">
                      <TechIcon name={`${item.domain} ${item.title}`} className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-skybrand-50 text-skybrand-700 border border-skybrand-200 truncate">
                      {item.domain}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-subtle shrink-0">
                    <Clock className="w-3.5 h-3.5 text-skybrand-600" />
                    {item.duration}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#0C4A6E] leading-snug">{item.title}</h3>
                <p className="text-xs sm:text-[13px] text-ink-muted mt-2.5 leading-relaxed">
                  {item.description}
                </p>

                <div className="mt-4 space-y-2 text-xs text-ink-soft">
                  <p className="flex items-start gap-2">
                    <GraduationCap className="w-4 h-4 text-skybrand-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#0C4A6E]">Eligibility:</strong> {item.eligibility}
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-skybrand-600 shrink-0 mt-0.5" />
                    <span>{item.mode}</span>
                  </p>
                </div>

                {Array.isArray(item.skills) && item.skills.length > 0 && (
                  <div className="mt-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle mb-2">
                      Skills You Will Learn
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.skills.map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-slate-100 text-[#0C4A6E]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 bg-skybrand-50/50 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-[11px] text-ink-muted leading-snug">
                  {item.note || 'Guided mentoring & certificate'}
                </span>
                <button
                  type="button"
                  onClick={() => onApply(item)}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-skybrand-500 text-white px-4 py-2 text-xs font-semibold hover:bg-skybrand-600 transition-colors"
                >
                  Apply Now <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.article>
          ))}

          {/* Balanced slot card when grid has 5 items */}
          {internships.length % 3 === 2 && (
            <motion.article
              variants={fadeUp}
              className="rounded-2xl border border-dashed border-skybrand-300 bg-skybrand-50/60 p-6 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white text-skybrand-700 border border-skybrand-200">
                  Custom Domain
                </span>
                <h3 className="text-lg font-bold text-[#0C4A6E] leading-snug">
                  Looking for Another Internship Track?
                </h3>
                <p className="text-xs sm:text-[13px] text-ink-muted leading-relaxed">
                  Tell us your branch, semester, and preferred technical area. Our Baramunda team can guide you toward the right upcoming cohort.
                </p>
              </div>
              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => onApply(null)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-skybrand-500 text-white px-4 py-2.5 text-xs font-semibold hover:bg-skybrand-600 transition-colors"
                >
                  Submit General Application <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.article>
          )}
        </motion.div>
      </div>
    </section>
  );
}
