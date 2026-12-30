import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Clock, Layers, CheckCircle2, ArrowRight, BookOpen } from 'lucide-react';

export default function CourseDetailsModal({ course, onClose, onSelectCourse }) {
  useEffect(() => {
    if (!course) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [course, onClose]);

  return (
    <AnimatePresence>
      {course && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-skybrand-900/35 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-3xl max-h-[88vh] bg-white rounded-2xl shadow-2xl border border-skybrand-200/80 flex flex-col overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-detail-title"
          >
            {/* Header */}
            <div className="bg-skybrand-500 text-white px-6 py-5 flex items-start justify-between gap-4 border-b-4 border-skybrand-400">
              <div>
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-skybrand-100 mb-1">
                  {course.category}
                </span>
                <h3 id="course-detail-title" className="text-xl sm:text-2xl font-bold leading-snug">
                  {course.title}
                </h3>
                <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-full">
                    <Clock className="w-3.5 h-3.5 text-skybrand-100" />
                    {course.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-full capitalize">
                    <Layers className="w-3.5 h-3.5 text-skybrand-100" />
                    {course.mode} Mode
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-full">
                    <BookOpen className="w-3.5 h-3.5 text-skybrand-100" />
                    {course.level}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-skybrand-600 mb-2">
                  Program Overview
                </h4>
                <p className="text-sm text-ink-soft leading-relaxed">{course.full_description}</p>
              </div>

              {Array.isArray(course.highlights) && course.highlights.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-skybrand-600 mb-3">
                    Key Learning Highlights
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {course.highlights.map((h) => (
                      <div
                        key={h}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-skybrand-50/70 border border-skybrand-100 text-sm text-[#0C4A6E]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-skybrand-600 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-skybrand-600 mb-3">
                    Structured Syllabus
                  </h4>
                  <div className="space-y-3">
                    {course.syllabus.map((mod, idx) => (
                      <div key={mod.module} className="rounded-xl border border-skybrand-200/80 p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-skybrand-500 text-white text-xs font-semibold shrink-0">
                            {idx + 1}
                          </span>
                          <h5 className="font-semibold text-sm text-[#0C4A6E]">{mod.module}</h5>
                        </div>
                        <ul className="pl-9 grid sm:grid-cols-2 gap-1.5 text-xs text-ink-muted list-disc">
                          {(mod.topics || []).map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-skybrand-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-subtle font-medium">
                  Fee Information
                </p>
                <p className="text-sm font-semibold text-[#0C4A6E]">
                  {course.fee_display || 'Contact for Fee Structure'}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-lg border border-skybrand-300/80 text-sm font-medium text-[#0C4A6E] hover:bg-white transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectCourse(course);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-skybrand-500 text-white text-sm font-semibold hover:bg-skybrand-600 transition-colors"
                >
                  Select Course <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
