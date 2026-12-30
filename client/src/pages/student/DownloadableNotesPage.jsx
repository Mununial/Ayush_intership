import React, { useEffect, useMemo, useState } from 'react';
import { FileText, Download, ExternalLink, Search, LayoutGrid, List } from 'lucide-react';
import { api } from '../../lib/api.js';
import TechIcon from '../../components/common/TechIcon.jsx';

export default function DownloadableNotesPage() {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [view, setView] = useState('grid');

  useEffect(() => {
    api.get('/student/notes').then((r) => setResources(r.resources || []));
  }, []);

  const subjects = useMemo(
    () => ['All', ...Array.from(new Set(resources.map((r) => r.subject_title)))],
    [resources]
  );

  const filtered = resources.filter((r) => {
    if (subjectFilter !== 'All' && r.subject_title !== subjectFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.subject_title.toLowerCase().includes(q) ||
      (r.description || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0C4A6E]">Downloadable Notes &amp; Resources</h1>
          <p className="text-sm text-ink-muted mt-1">
            Cheat sheets, PDF notes, and official documentation curated by Ayush Technologies mentors.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="notes-search"
              name="notes-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="w-full rounded-lg border border-skybrand-300/80 pl-9 pr-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-skybrand-400"
            />
          </div>
          <div className="inline-flex rounded-lg border border-skybrand-300/80 bg-white p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-md ${view === 'grid' ? 'bg-skybrand-500 text-white' : 'text-ink-muted hover:text-skybrand-700'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              aria-label="List view"
              className={`p-1.5 rounded-md ${view === 'list' ? 'bg-skybrand-500 text-white' : 'text-ink-muted hover:text-skybrand-700'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Subject Filter Chips */}
      {subjects.length > 2 && (
        <div className="flex flex-wrap gap-2">
          {subjects.map((sub) => {
            const active = subjectFilter === sub;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-skybrand-500 text-white border-skybrand-500'
                    : 'bg-white text-ink-soft border-skybrand-300/80 hover:border-skybrand-500'
                }`}
              >
                {sub !== 'All' && (
                  <TechIcon name={sub} className={`w-3.5 h-3.5 ${active ? 'text-skybrand-100' : 'text-skybrand-600'}`} />
                )}
                {sub}
              </button>
            );
          })}
        </div>
      )}

      {view === 'grid' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((res) => (
            <div
              key={res.id}
              className="bg-white rounded-2xl border border-skybrand-200/80 p-5 flex flex-col justify-between hover:border-skybrand-400 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="w-10 h-10 rounded-xl bg-skybrand-100 text-skybrand-600 flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0C4A6E]">
                    {res.resource_type}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-skybrand-600">{res.subject_title}</p>
                <h2 className="text-base font-bold text-[#0C4A6E] mt-1">{res.title}</h2>
                <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">{res.description}</p>
              </div>

              <div className="pt-5">
                {res.file_stored_name ? (
                  <a
                    href={api.downloadUrl(`/student/resources/${res.id}/download`)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-skybrand-500 text-white py-2 text-xs font-semibold hover:bg-skybrand-600"
                  >
                    <Download className="w-3.5 h-3.5" /> Download File
                  </a>
                ) : (
                  res.external_url && (
                    <a
                      href={res.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-skybrand-300/80 text-[#0C4A6E] py-2 text-xs font-semibold hover:border-skybrand-500"
                    >
                      Open Resource <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-skybrand-200/80 divide-y divide-slate-100 overflow-hidden">
          {filtered.map((res) => (
            <div key={res.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-skybrand-50/40">
              <div className="flex items-start gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-skybrand-100 text-skybrand-600 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-[#0C4A6E]">{res.title}</h2>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-[#0C4A6E]">
                      {res.resource_type}
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted truncate mt-0.5">
                    {res.subject_title} — {res.description}
                  </p>
                </div>
              </div>
              {res.file_stored_name ? (
                <a
                  href={api.downloadUrl(`/student/resources/${res.id}/download`)}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-skybrand-500 text-white px-4 py-2 text-xs font-semibold hover:bg-skybrand-600"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
              ) : (
                res.external_url && (
                  <a
                    href={res.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg border border-skybrand-300/80 text-[#0C4A6E] px-4 py-2 text-xs font-semibold hover:border-skybrand-500"
                  >
                    Open <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
