import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Send, Phone, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../common/Toast.jsx';

export default function CourseEnquiryModal({ open, course, courses = [], company, mode = 'course', onClose }) {
  const { notify } = useToast();
  const isCallback = mode === 'callback';

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    mobile: '',
    address: '',
    college_name: '',
    current_year_semester: '',
    selected_course_title: '',
    course_id: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (open) {
      setFeedback(null);
      setForm({
        full_name: '',
        email: '',
        mobile: '',
        address: '',
        college_name: '',
        current_year_semester: '',
        selected_course_title: course?.title || '',
        course_id: course?.id || '',
        message: '',
      });
    }
  }, [open, course]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'course_id') {
      const match = courses.find((c) => String(c.id) === String(value));
      setForm((prev) => ({
        ...prev,
        course_id: value,
        selected_course_title: match?.title || '',
      }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await api.post('/enquiries', {
        ...form,
        course_id: form.course_id ? Number(form.course_id) : null,
        enquiry_type: isCallback ? 'callback' : 'course',
      });
      setFeedback({ type: 'success', text: res.message });
      notify(res.message, 'success');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToContact = () => {
    onClose();
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#182230]/50 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-[#1E293B] text-white px-6 py-5 flex items-start justify-between gap-4 border-b-4 border-skybrand-400">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-skybrand-300">
                  {isCallback ? 'Quick Callback' : 'Course Registration / Enquiry'}
                </p>
                <h3 className="text-xl font-bold mt-0.5">
                  {isCallback
                    ? 'Request a Call From Our Team'
                    : form.selected_course_title || 'Enquire About a Training Program'}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Enquiry only — no online payment is collected on this website.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-white/75 hover:text-white hover:bg-white/10"
                aria-label="Close form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              {feedback && (
                <div
                  className={`flex items-start gap-2.5 rounded-xl p-3.5 text-sm border ${
                    feedback.type === 'success'
                      ? 'bg-skybrand-50 border-skybrand-300 text-[#1E293B]'
                      : 'bg-[#1E293B] border-white/20 text-white'
                  }`}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-skybrand-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-skybrand-300 shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              {feedback?.type === 'success' ? (
                <div className="py-6 text-center space-y-3">
                  <p className="text-sm text-ink-muted">
                    Our counselling desk at Baramunda, Bhubaneswar will contact you at{' '}
                    <span className="font-semibold text-[#1E293B]">{form.mobile}</span> or{' '}
                    <span className="font-semibold text-[#1E293B]">{form.email}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-2.5 rounded-lg bg-[#1E293B] text-white text-sm font-semibold hover:bg-skybrand-600 transition-colors"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                      Selected Course
                    </label>
                    {form.selected_course_title && !form.course_id ? (
                      <input
                        name="selected_course_title"
                        readOnly
                        value={form.selected_course_title}
                        className="w-full rounded-lg border border-skybrand-300 bg-skybrand-50 px-3.5 py-2.5 text-sm font-semibold text-[#1E293B] focus:outline-none"
                      />
                    ) : (
                      <select
                        name="course_id"
                        value={form.course_id}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-300 bg-skybrand-50/50 px-3.5 py-2.5 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      >
                        <option value="">General Training Enquiry</option>
                        {courses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title} ({c.duration})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        name="full_name"
                        required
                        value={form.full_name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        name="mobile"
                        required
                        value={form.mobile}
                        onChange={handleChange}
                        placeholder="+91 9XXXXXXXXX"
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                        Current Year / Semester {!isCallback && '*'}
                      </label>
                      <input
                        name="current_year_semester"
                        required={!isCallback}
                        value={form.current_year_semester}
                        onChange={handleChange}
                        placeholder="e.g., 3rd Year / 6th Sem"
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      />
                    </div>
                  </div>

                  {!isCallback && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                          College Name *
                        </label>
                        <input
                          name="college_name"
                          required
                          value={form.college_name}
                          onChange={handleChange}
                          placeholder="Your college or university name"
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                          Address *
                        </label>
                        <input
                          name="address"
                          required
                          value={form.address}
                          onChange={handleChange}
                          placeholder="City, locality, or full address"
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                      Message (Optional)
                    </label>
                    <textarea
                      name="message"
                      rows={3}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Preferred batch timing, mode, or any questions..."
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400 resize-none"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={scrollToContact}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-[#1E293B] hover:border-skybrand-500 hover:text-skybrand-600 transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      Contact Us ({company?.phone || '+91 99389 14282'})
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#1E293B] text-white text-sm font-semibold hover:bg-skybrand-600 disabled:opacity-60 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      {submitting ? 'Submitting...' : 'Submit Enquiry'}
                    </button>
                  </div>
                </>
              )}
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
