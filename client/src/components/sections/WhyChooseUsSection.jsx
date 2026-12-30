import React from 'react';
import { motion } from 'framer-motion';
import { Code2, Users, LineChart, CheckCircle2, Instagram } from 'lucide-react';
import { fadeUp, viewportOnce } from '../../lib/motion.js';

const PILLARS = [
  {
    icon: Code2,
    title: 'Practical, Syllabus-First Learning',
    description:
      'Every topic moves systematically from core theory to clean code examples, guided lab tasks, and structured assignments.',
  },
  {
    icon: Users,
    title: 'Direct Mentor Access',
    description:
      'Small batches taught by practicing software engineers and data scientists in Bhubaneswar ensure doubts are resolved clearly.',
  },
  {
    icon: LineChart,
    title: 'Dedicated Student LMS Portal',
    description:
      'Track subject-wise progress, mark lessons complete, manage daily and weekly targets, and access study resources anytime.',
  },
];

const SPLIT_ROWS = [
  {
    eyebrow: 'Hands-On Classroom & Hybrid Labs',
    title: 'Structured Guidance Over Passive Lectures',
    body: 'Instead of rushing through slides, sessions focus on writing, debugging, and understanding why systems work — backed by clear code examples and regular practice exercises.',
    points: ['Dedicated offline & hybrid batches', 'Live code walkthroughs', 'Module-wise syllabus checklists'],
    image: '/images/insta/lab-session.jpg',
    alt: 'Students practicing code in the Ayush Technologies computer lab during internship training',
    caption: 'Computer lab internship session',
    aspectClass: 'aspect-[16/9]',
    reverse: false,
  },
  {
    eyebrow: 'Focused Mentorship',
    title: 'Learn From Developers Who Ship Real Systems',
    body: 'Our trainers actively work on software architecture, web platforms, APIs, databases, and applied AI — bringing clear engineering habits directly into the classroom.',
    points: ['Architecture & clean coding habits', 'Code review feedback', 'Clear academic & technical mentoring'],
    image: '/images/insta/award-girls.jpg',
    alt: 'Ayush Technologies mentors recognizing students with certificates in front of the smartboard',
    caption: 'Mentor recognition & certificate session',
    aspectClass: 'aspect-[4/3]',
    reverse: true,
  },
  {
    eyebrow: 'Collaborative Internships',
    title: 'Bridge Theory With Structured Engineering Practice',
    body: 'Our internship tracks emphasize teamwork, Git basics, API integration, and documented progress inside the student portal so learners build genuine confidence.',
    points: ['Domain-specific learning tracks', 'Documented learning history', 'Internship completion certificate'],
    image: '/images/insta/group-certificates.jpg',
    alt: 'Ayush Technologies internship batch students holding completion and winner certificates',
    caption: 'Internship cohort moments',
    aspectClass: 'aspect-[4/3]',
    reverse: false,
  },
];

export default function WhyChooseUsSection() {
  return (
    <section id="why-us" className="py-20 sm:py-24 bg-[#F4FAFF] border-y border-skybrand-200/80/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-20">
        {/* Heading + QSpiders-inspired signature flood-fill hover cards */}
        <div>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="text-center max-w-2xl mx-auto mb-12"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-600">
              Why Choose Us
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0C4A6E] mt-2">
              Designed for Serious Learners &amp; Clear Fundamentals
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flood-card group bg-white rounded-2xl border border-skybrand-200/80 border-b-4 border-b-skybrand-400 p-8 text-center shadow-card transition-colors duration-300"
                >
                  <div className="w-14 h-14 mx-auto rounded-full bg-skybrand-100 text-skybrand-600 flex items-center justify-center mb-5 group-hover:bg-white group-hover:text-skybrand-500 transition-colors duration-300">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0C4A6E] group-hover:text-white transition-colors duration-300">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-ink-muted mt-3 leading-relaxed group-hover:text-skybrand-50 transition-colors duration-300">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3 Alternating 50/50 Editorial Split Rows */}
        <div className="space-y-16">
          {SPLIT_ROWS.map((row) => (
            <motion.div
              key={row.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              <div className={`lg:col-span-6 space-y-4 ${row.reverse ? 'lg:order-2' : ''}`}>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-600">
                  {row.eyebrow}
                </p>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#0C4A6E] leading-tight">
                  {row.title}
                </h3>
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">{row.body}</p>
                <ul className="space-y-2 pt-2">
                  {row.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2.5 text-sm font-medium text-[#0C4A6E]">
                      <CheckCircle2 className="w-4 h-4 text-skybrand-500 shrink-0" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`lg:col-span-6 ${row.reverse ? 'lg:order-1' : ''}`}>
                <figure className="rounded-2xl overflow-hidden border border-skybrand-200/80 bg-white shadow-card">
                  <img
                    src={row.image}
                    alt={row.alt}
                    className={`w-full ${row.aspectClass || 'aspect-[4/3]'} object-cover object-top`}
                  />
                  {row.caption && (
                    <figcaption className="px-4 py-2.5 bg-white border-t border-slate-100 flex items-center justify-between text-[11px] text-ink-muted">
                      <span>{row.caption}</span>
                      <a
                        href="https://www.instagram.com/ayush_technologies/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open on Instagram"
                        title="Instagram"
                        className="w-7 h-7 rounded-full border border-skybrand-200/80 flex items-center justify-center text-skybrand-600 hover:bg-skybrand-500 hover:text-white hover:border-skybrand-500 transition-colors shrink-0 ml-2"
                      >
                        <Instagram className="w-3.5 h-3.5" />
                      </a>
                    </figcaption>
                  )}
                </figure>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
