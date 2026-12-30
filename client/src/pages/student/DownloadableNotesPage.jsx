import React, { useEffect, useState } from 'react';
import { FileText, Download, ExternalLink, Search } from 'lucide-react';
import { api } from '../../lib/api.js';

export default function DownloadableNotesPage() {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/student/notes').then((r) => setResources(r.resources || []));
  }, []);

  const filtered = resources.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.subject_title.toLowerCase().includes(q) ||
      (r.description || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0A0A0A]">Downloadable Notes &amp; Resources</h1>
          <p className="text-sm text-ink-muted mt-1">
            Cheat sheets, PDF notes, and official documentation links curated by Ayush Technologies mentors.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm bg-white"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((res) => (
          <div
            key={res.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between hover:border-skybrand-400 transition-all"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="w-10 h-10 rounded-xl bg-skybrand-100 text-skybrand-600 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </span>
                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0A0A0A]">
                  {res.resource_type}
                </span>
              </div>
              <p className="text-[11px] font-semibold text-skybrand-600">{res.subject_title}</p>
              <h2 className="text-base font-bold text-[#0A0A0A] mt-1">{res.title}</h2>
              <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">{res.description}</p>
            </div>

            <div className="pt-5">
              {res.file_stored_name ? (
                <a
                  href={api.downloadUrl(`/student/resources/${res.id}/download`)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0A0A0A] text-white py-2 text-xs font-semibold hover:bg-skybrand-600"
                >
                  <Download className="w-3.5 h-3.5" /> Download File
                </a>
              ) : (
                res.external_url && (
                  <a
                    href={res.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 text-[#0A0A0A] py-2 text-xs font-semibold hover:border-skybrand-500"
                  >
                    Open Resource <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
