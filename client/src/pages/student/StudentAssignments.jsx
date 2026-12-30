import React, { useEffect, useState } from 'react';
import { ClipboardList, Send, CheckCircle2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

export default function StudentAssignments() {
  const { notify } = useToast();
  const [assignments, setAssignments] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    api
      .get('/student/assignments')
      .then((res) => setAssignments(res.assignments || []))
      .catch((e) => notify(e.message, 'error'));
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e, id) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/student/assignments/${id}/submit`, {
        submission_text: submissionText,
        submission_url: submissionUrl,
      });
      notify('Assignment submitted!', 'success');
      setActiveId(null);
      setSubmissionText('');
      setSubmissionUrl('');
      load();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0C4A6E]">Assignments</h1>
        <p className="text-sm text-ink-muted mt-1">
          Track pending tasks and submit your solution summaries or code repository links.
        </p>
      </div>

      <div className="space-y-4">
        {assignments.map((a) => {
          const status = a.submission?.status || 'pending';
          const isOpen = activeId === a.id;
          return (
            <div key={a.id} className="bg-white rounded-2xl border border-skybrand-200/80 p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700">
                      {a.subject_title}
                    </span>
                    <span className="text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0C4A6E]">
                      {status}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#0C4A6E]">{a.title}</h2>
                  <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">{a.description}</p>
                  <p className="text-xs text-ink-subtle mt-2">
                    Due: {a.due_date || 'Self-paced'} • Max Score: {a.max_score}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveId(isOpen ? null : a.id);
                    setSubmissionText(a.submission?.submission_text || '');
                    setSubmissionUrl(a.submission?.submission_url || '');
                  }}
                  className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600"
                >
                  {status === 'submitted' ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-skybrand-100" /> Update Submission
                    </>
                  ) : (
                    <>
                      <ClipboardList className="w-3.5 h-3.5 text-skybrand-100" /> Submit Task
                    </>
                  )}
                </button>
              </div>

              {isOpen && (
                <form onSubmit={(e) => submit(e, a.id)} className="mt-5 pt-5 border-t border-slate-100 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Solution Summary / Notes *</label>
                    <textarea
                      required
                      rows={4}
                      value={submissionText}
                      onChange={(e) => setSubmissionText(e.target.value)}
                      placeholder="Summarize your approach, complexity, or notes..."
                      className="w-full rounded-lg border border-skybrand-300/80 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">GitHub / Reference URL (optional)</label>
                    <input
                      value={submissionUrl}
                      onChange={(e) => setSubmissionUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600 disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" /> {submitting ? 'Submitting...' : 'Submit Assignment'}
                  </button>
                </form>
              )}
            </div>
          );
        })}
        {assignments.length === 0 && (
          <div className="bg-white rounded-2xl border border-skybrand-200/80 p-10 text-center text-sm text-ink-muted">
            No assignments posted yet.
          </div>
        )}
      </div>
    </div>
  );
}
