import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

export default function AdminContent() {
  const { notify } = useToast();
  const [content, setContent] = useState({ subjects: [], modules: [], lessons: [], assignments: [], resources: [] });
  const [sheetData, setSheetData] = useState({ sheets: [], problems: [] });
  const [tab, setTab] = useState('practice');
  const [probForm, setProbForm] = useState({
    sheet_id: '',
    topic: '',
    day_number: 1,
    title: '',
    difficulty: 'Easy',
    platform: 'LeetCode',
    practice_url: '',
    duration_minutes: 20,
    article_content: '',
  });

  const [subjectForm, setSubjectForm] = useState({ title: '', description: '', icon_name: 'BookOpen' });
  const [moduleForm, setModuleForm] = useState({ subject_id: '', title: '', description: '' });
  const [lessonForm, setLessonForm] = useState({
    subject_id: '',
    module_id: '',
    title: '',
    lesson_type: 'reading',
    duration_minutes: 30,
    difficulty: 'Beginner',
    content_markdown: '',
    code_example: '',
    practice_prompt: '',
  });
  const [assignForm, setAssignForm] = useState({ subject_id: '', title: '', description: '', due_date: '', max_score: 100 });
  const [resForm, setResForm] = useState({ subject_id: '', title: '', description: '', resource_type: 'pdf', external_url: '' });
  const [resFile, setResFile] = useState(null);

  const load = () => {
    api.get('/admin/content').then((r) => {
      setContent(r);
      if (r.subjects?.length && !moduleForm.subject_id) {
        const sid = String(r.subjects[0].id);
        setModuleForm((p) => ({ ...p, subject_id: sid }));
        setLessonForm((p) => ({ ...p, subject_id: sid }));
        setAssignForm((p) => ({ ...p, subject_id: sid }));
        setResForm((p) => ({ ...p, subject_id: sid }));
      }
    });
    api.get('/admin/sheets').then((s) => {
      setSheetData(s);
      if (s.sheets?.length && !probForm.sheet_id) {
        setProbForm((p) => ({ ...p, sheet_id: String(s.sheets[0].id) }));
      }
    });
  };

  const addProblem = async (e) => {
    e.preventDefault();
    await api.post('/admin/problems', {
      ...probForm,
      sheet_id: Number(probForm.sheet_id),
      day_number: Number(probForm.day_number),
      duration_minutes: Number(probForm.duration_minutes),
    });
    setProbForm((p) => ({ ...p, title: '', practice_url: '', article_content: '' }));
    notify('Practice problem added!', 'success');
    load();
  };

  useEffect(() => { load(); }, []);

  const filteredModules = content.modules.filter((m) => String(m.subject_id) === String(lessonForm.subject_id));

  const addSubject = async (e) => {
    e.preventDefault();
    await api.post('/admin/subjects', subjectForm);
    setSubjectForm({ title: '', description: '', icon_name: 'BookOpen' });
    notify('Subject added.', 'success');
    load();
  };

  const addModule = async (e) => {
    e.preventDefault();
    await api.post('/admin/modules', { ...moduleForm, subject_id: Number(moduleForm.subject_id) });
    setModuleForm((p) => ({ ...p, title: '', description: '' }));
    notify('Module added.', 'success');
    load();
  };

  const addLesson = async (e) => {
    e.preventDefault();
    await api.post('/admin/lessons', {
      ...lessonForm,
      subject_id: Number(lessonForm.subject_id),
      module_id: Number(lessonForm.module_id),
      duration_minutes: Number(lessonForm.duration_minutes),
    });
    setLessonForm((p) => ({ ...p, title: '', content_markdown: '', code_example: '', practice_prompt: '' }));
    notify('Lesson added to workspace.', 'success');
    load();
  };

  const addAssignment = async (e) => {
    e.preventDefault();
    await api.post('/admin/assignments', {
      ...assignForm,
      subject_id: Number(assignForm.subject_id),
      max_score: Number(assignForm.max_score),
    });
    setAssignForm((p) => ({ ...p, title: '', description: '', due_date: '' }));
    notify('Assignment created.', 'success');
    load();
  };

  const addResource = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(resForm).forEach(([k, v]) => fd.append(k, v));
    if (resFile) fd.append('file', resFile);
    await api.upload('/admin/resources', fd);
    setResForm((p) => ({ ...p, title: '', description: '', external_url: '' }));
    setResFile(null);
    notify('Resource uploaded.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#0C4A6E]">LMS Content Management</h2>
        <p className="text-sm text-ink-muted">
          Add subjects, modules, lessons, assignments, and upload notes/resources without modifying source code.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ['practice', `Practice Sheets (${sheetData.problems.length})`],
          ['subjects', `Subjects (${content.subjects.length})`],
          ['modules', `Modules (${content.modules.length})`],
          ['lessons', `Lessons (${content.lessons.length})`],
          ['assignments', `Assignments (${content.assignments.length})`],
          ['resources', `Notes & Resources (${content.resources.length})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              tab === key ? 'bg-skybrand-500 text-white' : 'bg-white border border-skybrand-200/80 text-ink-soft hover:bg-skybrand-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'practice' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addProblem} className="lg:col-span-5 bg-white rounded-2xl border border-skybrand-200/80 p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm">Add Practice Problem (LeetCode / Docs)</h3>
            <select required value={probForm.sheet_id} onChange={(e) => setProbForm({ ...probForm, sheet_id: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm bg-white">
              {sheetData.sheets.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
            <input required placeholder="Topic (e.g., Day 1 : Arrays Fundamentals)" value={probForm.topic} onChange={(e) => setProbForm({ ...probForm, topic: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <input required placeholder="Problem Title" value={probForm.title} onChange={(e) => setProbForm({ ...probForm, title: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <select value={probForm.difficulty} onChange={(e) => setProbForm({ ...probForm, difficulty: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-2 py-2 text-xs bg-white">
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
              <input placeholder="Platform" value={probForm.platform} onChange={(e) => setProbForm({ ...probForm, platform: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-2 py-2 text-xs" />
              <input type="number" min={5} value={probForm.duration_minutes} onChange={(e) => setProbForm({ ...probForm, duration_minutes: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-2 py-2 text-xs" placeholder="Min" />
            </div>
            <input placeholder="LeetCode / Docs URL (https://leetcode.com/problems/...)" value={probForm.practice_url} onChange={(e) => setProbForm({ ...probForm, practice_url: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <textarea rows={3} placeholder="Short approach & complexity guide..." value={probForm.article_content} onChange={(e) => setProbForm({ ...probForm, article_content: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600">
              <Plus className="w-3.5 h-3.5" /> Add Problem
            </button>
          </form>
          <div className="lg:col-span-7 bg-white rounded-2xl border border-skybrand-200/80 divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
            {sheetData.problems.map((p) => (
              <div key={p.id} className="p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{p.title}</p>
                  <p className="text-[11px] text-ink-muted truncate">
                    {sheetData.sheets.find((s) => s.id === p.sheet_id)?.title} • {p.topic} • {p.difficulty}
                  </p>
                </div>
                <button type="button" onClick={() => api.delete(`/admin/problems/${p.id}`).then(load)} className="p-2 hover:bg-slate-100 rounded-lg shrink-0" aria-label={`Delete problem ${p.title}`}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'subjects' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addSubject} className="lg:col-span-5 bg-white rounded-2xl border border-skybrand-200/80 p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm">Add Subject</h3>
            <input required placeholder="Subject Title (e.g., Java Programming)" value={subjectForm.title} onChange={(e) => setSubjectForm({ ...subjectForm, title: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <textarea rows={3} placeholder="Short description" value={subjectForm.description} onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold">
              <Plus className="w-3.5 h-3.5" /> Add Subject
            </button>
          </form>
          <div className="lg:col-span-7 bg-white rounded-2xl border border-skybrand-200/80 divide-y divide-slate-100">
            {content.subjects.map((s) => (
              <div key={s.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{s.title}</p>
                  <p className="text-xs text-ink-muted">{s.description}</p>
                </div>
                <button type="button" onClick={() => api.delete(`/admin/subjects/${s.id}`).then(load)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'modules' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addModule} className="lg:col-span-5 bg-white rounded-2xl border border-skybrand-200/80 p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm">Add Module</h3>
            <select required value={moduleForm.subject_id} onChange={(e) => setModuleForm({ ...moduleForm, subject_id: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm bg-white">
              {content.subjects.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
            <input required placeholder="Module Title" value={moduleForm.title} onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <input placeholder="Short description" value={moduleForm.description} onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold">
              <Plus className="w-3.5 h-3.5" /> Add Module
            </button>
          </form>
          <div className="lg:col-span-7 bg-white rounded-2xl border border-skybrand-200/80 divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
            {content.modules.map((m) => (
              <div key={m.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{m.title}</p>
                  <p className="text-xs text-ink-muted">{content.subjects.find((s) => s.id === m.subject_id)?.title}</p>
                </div>
                <button type="button" onClick={() => api.delete(`/admin/modules/${m.id}`).then(load)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'lessons' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addLesson} className="lg:col-span-6 bg-white rounded-2xl border border-skybrand-200/80 p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm">Add Learning Lesson</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="lesson-subject" className="block text-[11px] font-semibold mb-1">Subject</label>
                <select id="lesson-subject" name="subject_id" required value={lessonForm.subject_id} onChange={(e) => setLessonForm({ ...lessonForm, subject_id: e.target.value, module_id: '' })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm bg-white">
                  {content.subjects.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="lesson-module" className="block text-[11px] font-semibold mb-1">Module</label>
                <select id="lesson-module" name="module_id" required value={lessonForm.module_id} onChange={(e) => setLessonForm({ ...lessonForm, module_id: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm bg-white">
                  <option value="">Select Module</option>
                  {filteredModules.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="lesson-title" className="block text-[11px] font-semibold mb-1">Lesson Title</label>
              <input id="lesson-title" name="title" required placeholder="Lesson Title" value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="lesson-type" className="block text-[11px] font-semibold mb-1">Type</label>
                <select id="lesson-type" name="lesson_type" value={lessonForm.lesson_type} onChange={(e) => setLessonForm({ ...lessonForm, lesson_type: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-2.5 py-2 text-xs bg-white">
                  <option value="reading">Reading</option>
                  <option value="code">Code</option>
                  <option value="practice">Practice</option>
                  <option value="video">Video</option>
                </select>
              </div>
              <div>
                <label htmlFor="lesson-difficulty" className="block text-[11px] font-semibold mb-1">Difficulty</label>
                <select id="lesson-difficulty" name="difficulty" value={lessonForm.difficulty} onChange={(e) => setLessonForm({ ...lessonForm, difficulty: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-2.5 py-2 text-xs bg-white">
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label htmlFor="lesson-duration" className="block text-[11px] font-semibold mb-1">Duration (Min)</label>
                <input id="lesson-duration" name="duration_minutes" type="number" min={5} value={lessonForm.duration_minutes} onChange={(e) => setLessonForm({ ...lessonForm, duration_minutes: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-2.5 py-2 text-xs" placeholder="30" />
              </div>
            </div>
            <textarea required rows={4} placeholder="Lesson explanation..." value={lessonForm.content_markdown} onChange={(e) => setLessonForm({ ...lessonForm, content_markdown: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <textarea rows={3} placeholder="Code example (optional)" value={lessonForm.code_example} onChange={(e) => setLessonForm({ ...lessonForm, code_example: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-xs font-mono" />
            <textarea rows={2} placeholder="Practice challenge prompt (optional)" value={lessonForm.practice_prompt} onChange={(e) => setLessonForm({ ...lessonForm, practice_prompt: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-xs" />
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600">
              <Plus className="w-3.5 h-3.5" /> Add Lesson
            </button>
          </form>
          <div className="lg:col-span-6 bg-white rounded-2xl border border-skybrand-200/80 divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
            {content.lessons.map((l) => (
              <div key={l.id} className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{l.title}</p>
                  <p className="text-[11px] text-ink-muted">
                    {content.subjects.find((s) => s.id === l.subject_id)?.title} • {l.lesson_type} • {l.difficulty}
                  </p>
                </div>
                <button type="button" onClick={() => api.delete(`/admin/lessons/${l.id}`).then(load)} className="p-2 hover:bg-slate-100 rounded-lg shrink-0" aria-label={`Delete lesson ${l.title}`}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'assignments' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addAssignment} className="lg:col-span-5 bg-white rounded-2xl border border-skybrand-200/80 p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm">Post Assignment</h3>
            <select required value={assignForm.subject_id} onChange={(e) => setAssignForm({ ...assignForm, subject_id: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm bg-white">
              {content.subjects.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
            <input required placeholder="Assignment Title" value={assignForm.title} onChange={(e) => setAssignForm({ ...assignForm, title: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <textarea required rows={3} placeholder="Instructions..." value={assignForm.description} onChange={(e) => setAssignForm({ ...assignForm, description: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={assignForm.due_date} onChange={(e) => setAssignForm({ ...assignForm, due_date: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
              <input type="number" placeholder="Max Score" value={assignForm.max_score} onChange={(e) => setAssignForm({ ...assignForm, max_score: e.target.value })} className="rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold">
              <Plus className="w-3.5 h-3.5" /> Post Assignment
            </button>
          </form>
          <div className="lg:col-span-7 bg-white rounded-2xl border border-skybrand-200/80 divide-y divide-slate-100">
            {content.assignments.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{a.title}</p>
                  <p className="text-xs text-ink-muted">{content.subjects.find((s) => s.id === a.subject_id)?.title} • Due: {a.due_date || 'Self-paced'}</p>
                </div>
                <button type="button" onClick={() => api.delete(`/admin/assignments/${a.id}`).then(load)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'resources' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addResource} className="lg:col-span-5 bg-white rounded-2xl border border-skybrand-200/80 p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm">Upload Notes / Resource</h3>
            <select required value={resForm.subject_id} onChange={(e) => setResForm({ ...resForm, subject_id: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm bg-white">
              {content.subjects.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
            <input required placeholder="Resource Title" value={resForm.title} onChange={(e) => setResForm({ ...resForm, title: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <input placeholder="Short description" value={resForm.description} onChange={(e) => setResForm({ ...resForm, description: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <select value={resForm.resource_type} onChange={(e) => setResForm({ ...resForm, resource_type: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm bg-white">
              <option value="pdf">PDF</option>
              <option value="notes">Notes</option>
              <option value="slides">Slides</option>
              <option value="doc">Document</option>
              <option value="link">External Link</option>
            </select>
            <input placeholder="External URL (optional if uploading file)" value={resForm.external_url} onChange={(e) => setResForm({ ...resForm, external_url: e.target.value })} className="w-full rounded-lg border border-skybrand-300/80 px-3 py-2 text-sm" />
            <label className="flex items-center gap-2 border border-dashed border-skybrand-400 bg-skybrand-50/50 rounded-lg px-3 py-2.5 text-xs cursor-pointer">
              <Upload className="w-4 h-4 text-skybrand-600" />
              <span className="truncate">{resFile ? resFile.name : 'Choose PDF / DOC / PPT / Notes file'}</span>
              <input type="file" onChange={(e) => setResFile(e.target.files?.[0] || null)} className="sr-only" />
            </label>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold">
              <Upload className="w-3.5 h-3.5" /> Save Resource
            </button>
          </form>
          <div className="lg:col-span-7 bg-white rounded-2xl border border-skybrand-200/80 divide-y divide-slate-100">
            {content.resources.map((r) => (
              <div key={r.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{r.title}</p>
                  <p className="text-xs text-ink-muted">
                    {content.subjects.find((s) => s.id === r.subject_id)?.title} • {r.file_original_name || r.external_url}
                  </p>
                </div>
                <button type="button" onClick={() => api.delete(`/admin/resources/${r.id}`).then(load)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
