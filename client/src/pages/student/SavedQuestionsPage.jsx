import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, ExternalLink } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';

export default function SavedQuestionsPage() {
  const { notify } = useToast();
  const [saved, setSaved] = useState([]);

  const load = () => api.get('/student/saved').then((r) => setSaved(r.saved || []));
  useEffect(() => { load(); }, []);

  const toggleSolved = async (p) => {
    await api.post(`/student/problems/${p.id}/progress`, { is_solved: !p.progress?.is_solved });
    load();
  };

  const removeSaved = async (p) => {
    await api.post(`/student/problems/${p.id}/progress`, { is_saved: false });
    notify('Removed from saved.', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0C4A6E]">Saved Questions</h1>
        <p className="text-sm text-ink-muted mt-1">
          Your bookmarked revision list across DSA, DP, Full Stack / MERN, Python, DBMS &amp; SQL, and Java.
        </p>
      </div>

      {saved.length === 0 ? (
        <div className="bg-white rounded-2xl border border-skybrand-200/80 p-12 text-center space-y-3">
          <Bookmark className="w-8 h-8 text-skybrand-400 mx-auto" />
          <p className="text-sm font-medium text-[#0C4A6E]">No saved questions yet.</p>
          <Link
            to="/student/sheets/dsa-sheet"
            className="inline-block px-4 py-2 rounded-lg bg-skybrand-500 text-white text-xs font-semibold hover:bg-skybrand-600"
          >
            Browse DSA Sheet
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-skybrand-200/80 divide-y divide-slate-100">
          {saved.map((p) => {
            const solved = Boolean(p.progress?.is_solved);
            return (
              <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleSolved(p)}
                    className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center ${
                      solved ? 'bg-skybrand-500 border-skybrand-500 text-white' : 'border-skybrand-300/80'
                    }`}
                  >
                    {solved && <Check className="w-3 h-3 stroke-[3]" />}
                  </button>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0C4A6E] truncate">{p.title}</p>
                    <p className="text-xs text-ink-muted">
                      {p.sheet_title} • {p.difficulty} • {p.topic}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {p.practice_url && (
                    <a
                      href={p.practice_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-skybrand-300 text-xs font-semibold hover:bg-skybrand-600 hover:text-white transition-colors"
                    >
                      {p.platform} <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => removeSaved(p)}
                    className="p-1.5 text-skybrand-500 hover:text-skybrand-700"
                    title="Remove bookmark"
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
