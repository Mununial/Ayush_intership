import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, MessageCircle, ExternalLink, Send, CheckCircle2, AlertCircle, Instagram, Linkedin } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../common/Toast.jsx';
import { fadeUp, viewportOnce } from '../../lib/motion.js';

export default function ContactSection({ company, courses = [] }) {
  const { notify } = useToast();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    mobile: '',
    selected_course_title: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const whatsappNum = (company?.whatsapp || '919938914282').replace(/[^\d]/g, '');
  const waHref = `https://wa.me/${whatsappNum}?text=${encodeURIComponent(
    'Hello Ayush Technologies, I have a question regarding training or internships.'
  )}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await api.post('/enquiries', {
        ...form,
        enquiry_type: 'general',
      });
      setFeedback({ type: 'success', text: res.message });
      notify(res.message, 'success');
      setForm({ full_name: '', email: '', mobile: '', selected_course_title: '', message: '' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-24 bg-[#F0F9FF]/70 border-t border-skybrand-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-skybrand-600">
            Contact / Enquiry
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0C4A6E] mt-2">
            Speak With Our Bhubaneswar Campus Team
          </h2>
          <p className="text-sm sm:text-base text-ink-muted mt-3">
            Visit us at Baramunda, send a message on WhatsApp, or submit an enquiry for batch schedules and internship details.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Contact Details — Crisp Sky Blue Card (zero black!) */}
          <div className="lg:col-span-5 bg-skybrand-500 text-white rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-card">
            <div>
              <h3 className="text-xl font-bold">Ayush Technologies</h3>
              <p className="text-xs text-skybrand-100 mt-1 uppercase tracking-widest font-medium">
                {company?.tagline || 'Innovate. Integrate. Elevate.'}
              </p>
            </div>

            <div className="space-y-4 text-sm text-skybrand-50">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-white shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Office Address</p>
                  <p className="text-skybrand-50 text-xs mt-0.5 leading-relaxed">
                    {company?.address || 'BDA Market Complex, Block-A, Baramunda, Bhubaneswar, Odisha 751003'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-white shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Phone</p>
                  <a
                    href={`tel:${(company?.phone || '+919938914282').replace(/\s+/g, '')}`}
                    className="text-skybrand-50 text-xs mt-0.5 hover:text-white underline-offset-2 hover:underline block"
                  >
                    {company?.phone || '+91 99389 14282'}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-white shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Official Email</p>
                  <a
                    href={`mailto:${company?.email || 'hr@ayushtechnologies.in'}`}
                    className="text-skybrand-50 text-xs mt-0.5 hover:text-white underline-offset-2 hover:underline block"
                  >
                    {company?.email || 'hr@ayushtechnologies.in'}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-white shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Working Hours</p>
                  <p className="text-skybrand-50 text-xs mt-0.5">
                    {company?.hours || 'Mon – Sat, 10:00 AM – 7:00 PM'}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/25 flex flex-wrap gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-white text-[#0C4A6E] px-4 py-2.5 text-xs font-semibold hover:bg-skybrand-50 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-skybrand-500" />
                Chat on WhatsApp
              </a>
              <a
                href={company?.instagramUrl || 'https://www.instagram.com/ayush_technologies/'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="w-10 h-10 rounded-lg border border-white/40 bg-white/10 text-white inline-flex items-center justify-center hover:bg-white hover:text-skybrand-600 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={company?.linkedinUrl || 'https://www.linkedin.com/company/ayush-technologies/'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="w-10 h-10 rounded-lg border border-white/40 bg-white/10 text-white inline-flex items-center justify-center hover:bg-white hover:text-skybrand-600 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={company?.mapsUrl || 'https://maps.app.goo.gl/nV2UCb6P7jcDq5yS7?g_st=ac'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/40 bg-white/10 text-white px-4 py-2.5 text-xs font-medium hover:bg-white hover:text-skybrand-600 transition-colors"
              >
                Directions <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-skybrand-200/80 p-7 sm:p-8 shadow-card">
            <h3 className="text-xl font-bold text-[#0C4A6E]">Send an Enquiry</h3>
            <p className="text-xs text-ink-muted mt-1 mb-6">
              All enquiries are forwarded directly to our official email desk.
            </p>

            {feedback && (
              <div
                className={`mb-5 flex items-start gap-2.5 rounded-xl p-3.5 text-sm border ${
                  feedback.type === 'success'
                    ? 'bg-skybrand-50 border-skybrand-300 text-[#0C4A6E]'
                    : 'bg-skybrand-600 border-white/20 text-white'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-skybrand-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-skybrand-100 shrink-0 mt-0.5" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    name="full_name"
                    required
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    placeholder="Your full name"
                    className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
                <div>
                  <label htmlFor="contact-mobile" className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    id="contact-mobile"
                    name="mobile"
                    type="tel"
                    required
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    placeholder="+91 9XXXXXXXXX"
                    className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  />
                </div>
                <div>
                  <label htmlFor="contact-course" className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                    Program of Interest
                  </label>
                  <select
                    id="contact-course"
                    name="selected_course_title"
                    value={form.selected_course_title}
                    onChange={(e) => setForm({ ...form, selected_course_title: e.target.value })}
                    className="w-full rounded-lg border border-skybrand-300/80 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                  >
                    <option value="">General Enquiry / Internship</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us about your preferred course, internship domain, or batch timing..."
                  className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-skybrand-500 text-white px-7 py-3 text-sm font-semibold hover:bg-skybrand-600 disabled:opacity-60 transition-colors"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Submit Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
