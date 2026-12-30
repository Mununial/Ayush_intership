import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Search, Send, KeyRound, TrendingUp } from 'lucide-react';
import { fadeUp, viewportOnce } from '../../lib/motion.js';

const STEPS = [
  {
    number: '01',
    icon: Search,
    title: 'Choose Your Track',
    desc: 'Browse our training courses or internship domains, inspect full syllabus details, duration, and learning mode.',
  },
  {
    number: '02',
    icon: Send,
    title: 'Submit Enquiry or Apply',
    desc: 'Send your course enquiry or internship application (with resume) directly to our Baramunda team. Zero online payment.',
  },
  {
    number: '03',
    icon: KeyRound,
    title: 'Receive LMS Credentials',
    desc: 'After counselling and enrollment, our admin team activates your student account and assigns enrolled courses.',
  },
  {
    number: '04',
    icon: TrendingUp,
    title: 'Learn & Track Progress',
    desc: 'Study subject-wise modules, complete practice prompts and assignments, set daily/weekly targets, and view charts.',
  },
];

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
        {/* 4-Step Flow */}
        <div>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="text-center max-w-2xl mx-auto mb-12"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-600">
              How It Works
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0C4A6E] mt-2 text-balance">
              Simple 4-Step Path From Enquiry to Learning
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewportOnce}
                  className="rounded-2xl border border-skybrand-200/80 bg-white p-6 hover:border-skybrand-400 hover:shadow-card-hover transition-all"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-skybrand-100 text-skybrand-600 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-3xl font-extrabold text-slate-200 select-none">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0C4A6E]">{step.title}</h3>
                  <p className="text-xs sm:text-[13px] text-ink-muted mt-2 leading-relaxed">
                    {step.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Clean FAQ Accordion (QSpiders rhythm) */}
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-600">
              Common Questions
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#0C4A6E] mt-1">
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
                    isOpen ? 'border-skybrand-400 bg-skybrand-50/40' : 'border-skybrand-200/80 bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-[15px] font-semibold text-[#0C4A6E]">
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
