import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Upload, Send, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../common/Toast.jsx';

export default function InternshipApplyModal({ open, internship, internships = [], onClose }) {
  const { notify } = useToast();
  const [form, setForm] = useState({
    internship_id: '',
    preferred_domain: '',
    full_name: '',
    email: '',
    phone: '',
    college: '',
    branch: '',
    current_semester: '',
    message: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (open) {
      setFeedback(null);
      setResumeFile(null);
      setForm({
        internship_id: internship?.id || '',
        preferred_domain: internship?.domain || internship?.title || '',
        full_name: '',
        email: '',
        phone: '',
        college: '',
        branch: '',
        current_semester: '',
        message: '',
      });
    }
  }, [open, internship]);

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
    if (name === 'internship_id') {
      const match = internships.find((i) => String(i.id) === String(value));
      setForm((prev) => ({
        ...prev,
        internship_id: value,
        preferred_domain: match ? match.domain : prev.preferred_domain,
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
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (resumeFile) fd.append('resume', resumeFile);
      const res = await api.upload('/internships/apply', fd);
      setFeedback({ type: 'success', text: res.message });
      notify(res.message, 'success');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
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
            className="absolute inset-0 bg-skybrand-900/35 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-skybrand-200/80 flex flex-col overflow-hidden"
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-skybrand-500 text-white px-6 py-5 flex items-start justify-between gap-4 border-b-4 border-skybrand-400">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-skybrand-100">
                  Internship Application
                </p>
                <h3 className="text-xl font-bold mt-0.5">
                  {internship?.title || 'Apply for an Internship'}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Submit your details and resume to our Baramunda campus team.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-white/75 hover:text-white hover:bg-white/10"
                aria-label="Close application form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              {feedback && (
                <div
                  className={`flex items-start gap-2.5 rounded-xl p-3.5 text-sm border ${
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

              {feedback?.type === 'success' ? (
                <div className="py-6 text-center space-y-3">
                  <p className="text-sm text-ink-muted">
                    We have received your application for{' '}
                    <span className="font-semibold text-[#0C4A6E]">{form.preferred_domain}</span>. Our team will reach out to you soon.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-2.5 rounded-lg bg-skybrand-500 text-white text-sm font-semibold hover:bg-skybrand-600 transition-colors"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                        Internship Track
                      </label>
                      <select
                        name="internship_id"
                        value={form.internship_id}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-skybrand-300/80 bg-skybrand-50/50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      >
                        <option value="">Select domain track</option>
                        {internships.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                        Preferred Internship Domain *
                      </label>
                      <input
                        name="preferred_domain"
                        required
                        value={form.preferred_domain}
                        onChange={handleChange}
                        placeholder="e.g., Web Development"
                        className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        name="full_name"
                        required
                        placeholder="Enter your full name"
                        value={form.full_name}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        placeholder="+91 9XXXXXXXXX"
                        value={form.phone}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                        Current Semester *
                      </label>
                      <input
                        name="current_semester"
                        required
                        value={form.current_semester}
                        onChange={handleChange}
                        placeholder="e.g., 6th Semester"
                        className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                        College *
                      </label>
                      <input
                        name="college"
                        required
                        placeholder="Your college or university"
                        value={form.college}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                        Branch *
                      </label>
                      <input
                        name="branch"
                        required
                        value={form.branch}
                        onChange={handleChange}
                        placeholder="e.g., CSE / IT / ECE"
                        className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                      Resume Upload (Optional — PDF, DOC, DOCX, Max 5 MB)
                    </label>
                    <label className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-skybrand-400 bg-skybrand-50/50 px-4 py-3.5 cursor-pointer hover:bg-skybrand-50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-white border border-skybrand-200 flex items-center justify-center shrink-0">
                          {resumeFile ? (
                            <FileText className="w-4 h-4 text-skybrand-600" />
                          ) : (
                            <Upload className="w-4 h-4 text-skybrand-600" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#0C4A6E] truncate">
                            {resumeFile ? resumeFile.name : 'Choose your resume file'}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {resumeFile
                              ? `${(resumeFile.size / 1024).toFixed(0)} KB selected`
                              : 'Accepted formats: .pdf, .doc, .docx'}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-skybrand-500 text-white shrink-0">
                        Browse
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0C4A6E] mb-1.5">
                      Message (Optional)
                    </label>
                    <textarea
                      name="message"
                      rows={3}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Share your learning goals or preferred duration..."
                      className="w-full rounded-lg border border-skybrand-300/80 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400 resize-none"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-lg border border-skybrand-300/80 text-sm font-medium text-[#0C4A6E] hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-skybrand-500 text-white text-sm font-semibold hover:bg-skybrand-600 disabled:opacity-60 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      {submitting ? 'Submitting...' : 'Submit Application'}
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
