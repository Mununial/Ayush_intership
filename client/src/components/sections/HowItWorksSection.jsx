import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { fadeUp, viewportOnce } from '../../lib/motion.js';
import LearningRoadmapRoad from './LearningRoadmapRoad.jsx';

const FAQS = [
  {
    q: 'Do I need to pay anything online while submitting an enquiry?',
    a: 'No. This website is strictly an enquiry and registration platform. There is no online payment gateway or checkout process.',
  },
  {
    q: 'Are classes conducted offline, online, or hybrid?',
    a: 'Ayush Technologies offers offline classroom sessions at our Baramunda, Bhubaneswar campus alongside online and hybrid batches depending on the course.',
  },
  {
    q: 'How do I get access to the Student Learning Portal (LMS)?',
    a: 'You can create a student account on the Register page or receive login credentials directly from our admin team after enrolling in a course or internship.',
  },
  {
    q: 'What file formats are accepted for internship resumes?',
    a: 'You can upload your resume in PDF, DOC, or DOCX format (up to 5 MB) inside the Internship Application form.',
  },
  {
    q: 'Can beginners apply for training or internship programs?',
    a: 'Yes. Each course clearly lists its level, and our foundational tracks in Web Development, Python, Java, and DBMS start from core concepts.',
  },
];

export default function HowItWorksSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section id="how-it-works" className="py-20 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-20">
        {/* Interactive Beginner -> AI + Full Stack + DSA -> Hackathon -> Internship Winding Road */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <LearningRoadmapRoad />
        </motion.div>

        {/* Clean FAQ Accordion (QSpiders rhythm) */}
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-600">
              Common Questions
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#1E293B] mt-1">
              Frequently Asked Questions
            </h3>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={faq.q}
                  className={`rounded-xl border transition-colors ${
                    isOpen ? 'border-skybrand-400 bg-skybrand-50/40' : 'border-slate-200 bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-[15px] font-semibold text-[#1E293B]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-skybrand-600 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-4 text-sm text-ink-muted leading-relaxed">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
