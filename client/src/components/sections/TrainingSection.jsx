import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Layers, ChevronRight, BookOpen, ArrowRight, CheckCircle2 } from 'lucide-react';
import { fadeUp, viewportOnce } from '../../lib/motion.js';
import TechIcon from '../common/TechIcon.jsx';
import { OUR_COURSES_MENU } from '../../data/ayushCoursesCatalog.js';

const MODES = [
  { key: 'all', label: 'All Modes' },
  { key: 'offline', label: 'Offline' },
  { key: 'online', label: 'Online' },
  { key: 'hybrid', label: 'Hybrid' },
];

export default function TrainingSection({ courses = [], onViewDetails, onSelectCourse }) {
  const [selectedMode, setSelectedMode] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(courses.map((c) => c.category)))],
    [courses]
  );

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      const catOk = selectedCategory === 'All' || c.category === selectedCategory;
      const modeOk =
        selectedMode === 'all' || c.mode === selectedMode || (selectedMode !== 'hybrid' && c.mode === 'hybrid');
      return catOk && modeOk;
    });
  }, [courses, selectedCategory, selectedMode]);

  return (
    <section id="training" className="py-20 sm:py-24 bg-[#F8FAFC] border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Centered Header + Segmented Pill Toggle (QSpiders rhythm) */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="text-center max-w-2xl mx-auto"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-600">
            Training Programs
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1E293B] mt-2">
            Explore Our Structured IT Courses
          </h2>
          <p className="text-sm sm:text-base text-ink-muted mt-3">
            Select any program to inspect the complete syllabus or submit a registration enquiry. No online payment required.
          </p>

          <div
            role="tablist"
            aria-label="Filter training mode"
            className="inline-flex items-center p-1 mt-7 rounded-full bg-white border border-slate-200 shadow-sm"
          >
            {MODES.map((m) => {
              const active = selectedMode === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedMode(m.key)}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                    active
                      ? 'bg-[#1E293B] text-white shadow-sm'
                      : 'text-ink-muted hover:text-[#1E293B]'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Quick Access Strip to Certification & Career Courses (OS-CIT, OS-CIT A, A+, 42 OCOC, Fees) */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {OUR_COURSES_MENU.map((item) => (
            <Link
              key={item.slug}
              to={item.path}
              className="inline-flex items-center gap-1.5 rounded-full border border-skybrand-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E293B] hover:border-skybrand-500 hover:bg-skybrand-50 hover:text-skybrand-700 transition-colors shadow-sm"
            >
              <span>{item.title}</span>
              <ArrowRight className="w-3 h-3 text-skybrand-500" />
            </Link>
          ))}
        </div>

        {/* Left Category Sidebar + Right 3-Column Card Grid */}
        <div className="mt-8 grid lg:grid-cols-12 gap-8 items-start">
          {/* Category Sidebar (min-w-0 prevents mobile horizontal blowout!) */}
          <aside className="min-w-0 max-w-full lg:col-span-3 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-slate-200 p-2.5 shadow-sm overflow-hidden">
              <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                Categories ({categories.length - 1})
              </p>
              <div className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar lg:overflow-visible pb-0.5 lg:pb-0">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`shrink-0 lg:shrink lg:w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-[13px] transition-all whitespace-nowrap lg:whitespace-normal leading-snug ${
                        active
                          ? 'bg-[#1E293B] text-white font-semibold'
                          : 'text-ink-soft hover:bg-skybrand-50 hover:text-skybrand-700 font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <TechIcon
                          name={cat}
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-skybrand-300' : 'text-skybrand-600'
                          }`}
                        />
                        <span>{cat}</span>
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 hidden lg:block ${
                          active ? 'text-skybrand-300' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Course Card Grid */}
          <div className="min-w-0 lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <p className="text-sm font-medium text-[#1E293B]">
                  No training programs match the selected filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedMode('all');
                  }}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#1E293B] text-white text-xs font-semibold hover:bg-skybrand-600"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((course) => (
                  <article
                    key={course.id}
                    className="group bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#1E293B] text-skybrand-300 flex items-center justify-center shrink-0 group-hover:bg-skybrand-500 group-hover:text-white transition-colors">
                          <TechIcon name={course.category} className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-medium capitalize px-2.5 py-0.5 rounded-full bg-skybrand-50 text-skybrand-700 border border-skybrand-200 shrink-0">
                          {course.mode}
                        </span>
                      </div>

                      <p className="text-[11px] font-semibold text-skybrand-600 mb-1 leading-tight">
                        {course.category}
                      </p>

                      <h3 className="font-bold text-base text-[#1E293B] leading-snug group-hover:text-skybrand-600 transition-colors">
                        {course.title}
                      </h3>

                      <p className="text-xs text-ink-muted mt-2.5 leading-relaxed line-clamp-3">
                        {course.short_description}
                      </p>

                      <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs text-ink-soft">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Clock className="w-3.5 h-3.5 text-skybrand-600" />
                          {course.duration}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-skybrand-600" />
                          {(course.syllabus || []).length} Modules
                        </span>
                      </div>

                      {course.highlights?.[0] && (
                        <p className="mt-2.5 flex items-start gap-1.5 text-[11px] text-ink-muted">
                          <CheckCircle2 className="w-3.5 h-3.5 text-skybrand-500 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{course.highlights[0]}</span>
                        </p>
                      )}
                    </div>

                    <div className="mt-5 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-ink-subtle font-medium">Fee Details</span>
                        <span className="font-semibold text-[#1E293B]">
                          {course.fee_display || 'Contact for Fees'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onViewDetails(course)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 py-2 text-xs font-semibold text-[#1E293B] hover:border-skybrand-500 hover:text-skybrand-700 transition-colors"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          Syllabus
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectCourse(course)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1E293B] py-2 text-xs font-semibold text-white hover:bg-skybrand-600 transition-colors"
                        >
                          Select
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
