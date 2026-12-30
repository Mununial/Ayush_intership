import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Cpu, Database, BookOpen, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api.js';

const ICON_MAP = { Globe, Cpu, Database, BookOpen };

export default function SubjectsCatalog() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/subjects')
      .then((res) => setSubjects(res.subjects || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-16 text-center text-sm text-ink-muted">Loading subjects...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A0A0A]">Subject-Wise Learning Workspaces</h1>
        <p className="text-sm text-ink-muted mt-1">
          Select any subject to open its module tree, lessons, code examples, practice prompts, notes, and assignments.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((sub) => {
          const Icon = ICON_MAP[sub.icon_name] || BookOpen;
          return (
            <div
              key={sub.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-skybrand-400 hover:shadow-card-hover transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#0A0A0A] text-skybrand-300 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-skybrand-100 text-skybrand-700">
                    {sub.progressPercent}% Complete
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#0A0A0A]">{sub.title}</h2>
                <p className="text-xs text-ink-muted mt-2 leading-relaxed">{sub.description}</p>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-ink-subtle font-medium">
                  <span>{sub.moduleCount} Modules</span>
                  <span>
                    {sub.completedLessons} / {sub.totalLessons} Lessons Done
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-skybrand-500 transition-all"
                    style={{ width: `${sub.progressPercent}%` }}
                  />
                </div>
                <Link
                  to={`/student/subjects/${sub.slug}`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0A0A0A] text-white py-2.5 text-xs font-semibold hover:bg-skybrand-600 transition-colors"
                >
                  Open Learning Workspace <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
