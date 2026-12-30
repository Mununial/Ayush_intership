import React, { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Copy,
  Check,
  FileText,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Download,
  ClipboardList,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

function renderInlineFormatted(text) {
  const tokens = String(text).split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length >= 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-skybrand-50 border border-skybrand-200 text-[#0C4A6E] font-mono text-[12px]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-[#0C4A6E]">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

function LessonContent({ markdown }) {
  const lines = String(markdown || '').split('\n');
  const blocks = [];
  let listBuf = [];

  const flushList = () => {
    if (listBuf.length) {
      blocks.push({ type: 'ul', items: listBuf });
      listBuf = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (line.startsWith('- ')) {
      listBuf.push(line.slice(2));
    } else {
      flushList();
      blocks.push({ type: 'p', text: line });
    }
  }
  flushList();

  return (
    <div className="space-y-3 text-sm text-ink-soft leading-relaxed">
      {blocks.map((block, idx) =>
        block.type === 'ul' ? (
          <ul key={idx} className="list-disc pl-5 space-y-1.5">
            {block.items.map((item, j) => (
              <li key={j}>{renderInlineFormatted(item)}</li>
            ))}
          </ul>
        ) : (
          <p key={idx}>{renderInlineFormatted(block.text)}</p>
        )
      )}
    </div>
  );
}

export default function SubjectWorkspace() {
  const { slug } = useParams();
  const { notify } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [activeTab, setActiveTab] = useState('lesson');
  const [openModules, setOpenModules] = useState({});
  const [copied, setCopied] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async (preserveLesson = true) => {
    try {
      const res = await api.get(`/student/subjects/${slug}`);
      setData(res);
      const firstMod = res.modules?.[0];
      if (!preserveLesson || !activeLessonId) {
        if (firstMod) {
          setOpenModules({ [firstMod.id]: true });
          if (firstMod.lessons?.[0]) setActiveLessonId(firstMod.lessons[0].id);
        }
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setActiveLessonId(null);
    load(false);
  }, [slug]);

  const flatLessons = useMemo(
    () => (data?.modules || []).flatMap((m) => m.lessons.map((l) => ({ ...l, moduleTitle: m.title, moduleId: m.id }))),
    [data]
  );

  const activeLesson = flatLessons.find((l) => l.id === activeLessonId) || flatLessons[0];
  const activeIdx = flatLessons.findIndex((l) => l.id === activeLesson?.id);

  useEffect(() => {
    setNotesDraft(activeLesson?.progress?.notes || '');
  }, [activeLesson?.id]);

  const toggleStatus = async (lesson, targetStatus) => {
    setSaving(true);
    try {
      await api.post(`/student/lessons/${lesson.id}/progress`, {
        status: targetStatus,
        time_spent_minutes: targetStatus === 'completed' ? lesson.duration_minutes : 0,
        notes: notesDraft,
      });
      notify(targetStatus === 'completed' ? 'Lesson marked as completed!' : 'Marked as pending.', 'success');
      await load(true);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveNotes = async () => {
    if (!activeLesson) return;
    setSaving(true);
    try {
      await api.post(`/student/lessons/${activeLesson.id}/progress`, {
        status: activeLesson.progress?.status || 'in_progress',
        notes: notesDraft,
      });
      notify('Notes saved to your workspace.', 'success');
      await load(true);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const copyCode = () => {
    if (!activeLesson?.code_example) return;
    navigator.clipboard.writeText(activeLesson.code_example);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (loading || !data) {
    return <div className="py-16 text-center text-sm text-ink-muted">Loading workspace...</div>;
  }

  const { subject, modules, assignments, resources } = data;
  const isCompleted = activeLesson?.progress?.status === 'completed';

  return (
    <div className="space-y-5">
      {/* Subject Header */}
      <div className="bg-white rounded-2xl border border-skybrand-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/student/subjects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-skybrand-600 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All Subjects
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0C4A6E]">{subject.title}</h1>
          <p className="text-xs text-ink-muted">{subject.description}</p>
        </div>
        <div className="w-full sm:w-56 shrink-0">
          <div className="flex justify-between text-xs font-semibold mb-1.5">
            <span className="text-ink-muted">Progress</span>
            <span className="text-[#0C4A6E]">
              {subject.completedLessons}/{subject.totalLessons} ({subject.progressPercent}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-skybrand-500 transition-all duration-300"
              style={{ width: `${subject.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Split-pane LMS workspace (LeetCode meets structured LMS) */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Left Module Tree */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-skybrand-200/80 overflow-hidden lg:sticky lg:top-[88px] max-h-[75vh] flex flex-col">
          <div className="px-4 py-3 border-b border-skybrand-200/80 bg-skybrand-50/50">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0C4A6E]">
              Curriculum Modules ({modules.length})
            </h2>
          </div>
          <div className="overflow-y-auto divide-y divide-slate-100">
            {modules.map((mod) => {
              const isOpen = Boolean(openModules[mod.id]);
              return (
                <div key={mod.id}>
                  <button
                    type="button"
                    onClick={() => setOpenModules((p) => ({ ...p, [mod.id]: !p[mod.id] }))}
                    className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0C4A6E] truncate">{mod.title}</p>
                      <p className="text-[11px] text-ink-subtle">
                        {mod.completedCount}/{mod.totalCount} completed
                      </p>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-2 px-2 space-y-1">
                      {mod.lessons.map((les) => {
                        const selected = les.id === activeLesson?.id && activeTab === 'lesson';
                        const done = les.progress?.status === 'completed';
                        return (
                          <button
                            key={les.id}
                            type="button"
                            onClick={() => {
                              setActiveLessonId(les.id);
                              setActiveTab('lesson');
                            }}
                            className={`w-full flex items-start gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                              selected
                                ? 'bg-skybrand-500 text-white'
                                : 'text-ink-soft hover:bg-skybrand-50'
                            }`}
                          >
                            {done ? (
                              <CheckCircle2
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  selected ? 'text-skybrand-100' : 'text-skybrand-500'
                                }`}
                              />
                            ) : (
                              <Circle
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  selected ? 'text-slate-500' : 'text-slate-300'
                                }`}
                              />
                            )}
                            <span className="flex-1 min-w-0 leading-snug">{les.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right Content & Practice Pane */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-skybrand-200/80 overflow-hidden">
          {/* Tabs */}
          <div className="px-4 border-b border-skybrand-200/80 flex items-center gap-1 overflow-x-auto bg-slate-50/70">
            {[
              { id: 'lesson', label: 'Lesson & Code', icon: BookOpen },
              { id: 'notes', label: 'My Notes', icon: FileText },
              { id: 'resources', label: `Resources (${resources.length})`, icon: Download },
              { id: 'assignments', label: `Assignments (${assignments.length})`, icon: ClipboardList },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-3 text-xs font-semibold border-b-2 transition-colors ${
                    active
                      ? 'border-skybrand-500 text-[#0C4A6E] bg-white'
                      : 'border-transparent text-ink-muted hover:text-skybrand-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-6">
            {activeTab === 'lesson' && activeLesson && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700 font-semibold">
                        {activeLesson.moduleTitle}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-ink-soft font-medium">
                        {activeLesson.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1 text-ink-subtle">
                        <Clock className="w-3 h-3" /> {activeLesson.duration_minutes} min
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-[#0C4A6E]">{activeLesson.title}</h2>
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => toggleStatus(activeLesson, isCompleted ? 'pending' : 'completed')}
                    className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                      isCompleted
                        ? 'bg-skybrand-100 text-skybrand-700 border border-skybrand-300 hover:bg-skybrand-200'
                        : 'bg-skybrand-500 text-white hover:bg-skybrand-600'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isCompleted ? 'Completed ✓' : 'Mark as Completed'}
                  </button>
                </div>

                {/* Lesson content */}
                <LessonContent markdown={activeLesson.content_markdown} />

                {/* Code Block — Crisp Light Sky + White */}
                {activeLesson.code_example && (
                  <div className="rounded-xl overflow-hidden bg-[#F0F9FF] border border-skybrand-300">
                    <div className="px-4 py-2.5 bg-skybrand-100 border-b border-skybrand-200 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0C4A6E]">
                        <Code2 className="w-3.5 h-3.5 text-skybrand-600" /> Code Example
                      </span>
                      <button
                        type="button"
                        onClick={copyCode}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-skybrand-700 hover:text-[#0C4A6E]"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-skybrand-600" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre className="p-4 overflow-x-auto text-xs font-mono text-[#0C4A6E] leading-relaxed">
                      <code>{activeLesson.code_example}</code>
                    </pre>
                  </div>
                )}

                {/* Practice Prompt */}
                {activeLesson.practice_prompt && (
                  <div className="rounded-xl bg-skybrand-50/80 border border-skybrand-200 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-skybrand-700 mb-1.5">
                      Practice Challenge
                    </p>
                    <p className="text-sm text-[#0C4A6E] leading-relaxed">{activeLesson.practice_prompt}</p>
                  </div>
                )}

                {/* External reference */}
                {activeLesson.external_url && (
                  <a
                    href={activeLesson.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-skybrand-600 hover:underline"
                  >
                    Open Additional Reference <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                {/* Prev / Next Navigation */}
                <div className="pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={activeIdx <= 0}
                    onClick={() => {
                      const prev = flatLessons[activeIdx - 1];
                      if (prev) {
                        setOpenModules((p) => ({ ...p, [prev.moduleId]: true }));
                        setActiveLessonId(prev.id);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-skybrand-300/80 text-xs font-medium text-[#0C4A6E] disabled:opacity-40 hover:bg-slate-50"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous Lesson
                  </button>
                  <button
                    type="button"
                    disabled={activeIdx >= flatLessons.length - 1}
                    onClick={() => {
                      const next = flatLessons[activeIdx + 1];
                      if (next) {
                        setOpenModules((p) => ({ ...p, [next.moduleId]: true }));
                        setActiveLessonId(next.id);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold disabled:opacity-40 hover:bg-skybrand-600"
                  >
                    Next Lesson <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="space-y-4">
                <p className="text-xs text-ink-muted">
                  Personal study notes for <strong className="text-[#0C4A6E]">{activeLesson?.title}</strong>
                </p>
                <textarea
                  rows={8}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Write down key formulas, edge cases, or questions to ask your mentor..."
                  className="w-full rounded-xl border border-skybrand-300/80 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-skybrand-400"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={saveNotes}
                  className="px-5 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            )}

            {activeTab === 'resources' && (
              <div className="space-y-3">
                {resources.length === 0 ? (
                  <p className="text-sm text-ink-muted">No notes or resources uploaded for this subject yet.</p>
                ) : (
                  resources.map((res) => (
                    <div
                      key={res.id}
                      className="p-4 rounded-xl border border-skybrand-200/80 flex items-start justify-between gap-4"
                    >
                      <div>
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-skybrand-100 text-skybrand-700">
                          {res.resource_type}
                        </span>
                        <h4 className="font-semibold text-sm text-[#0C4A6E] mt-1.5">{res.title}</h4>
                        <p className="text-xs text-ink-muted mt-0.5">{res.description}</p>
                      </div>
                      {res.file_stored_name ? (
                        <a
                          href={api.downloadUrl(`/student/resources/${res.id}/download`)}
                          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600"
                        >
                          <Download className="w-3.5 h-3.5" /> Download
                        </a>
                      ) : (
                        res.external_url && (
                          <a
                            href={res.external_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-skybrand-300/80 text-xs font-semibold text-[#0C4A6E] hover:border-skybrand-500"
                          >
                            Open <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'assignments' && (
              <div className="space-y-4">
                {assignments.length === 0 ? (
                  <p className="text-sm text-ink-muted">No assignments posted for this subject yet.</p>
                ) : (
                  assignments.map((a) => (
                    <div key={a.id} className="p-4 rounded-xl border border-skybrand-200/80 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-sm text-[#0C4A6E]">{a.title}</h4>
                        <span className="text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700">
                          {a.submission?.status || 'pending'}
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted leading-relaxed">{a.description}</p>
                      <div className="flex items-center justify-between pt-2 text-[11px] text-ink-subtle">
                        <span>Due: {a.due_date || 'Self-paced'} • Max Score: {a.max_score}</span>
                        <Link to="/student/assignments" className="font-semibold text-skybrand-600 hover:underline">
                          Submit in Assignments →
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
