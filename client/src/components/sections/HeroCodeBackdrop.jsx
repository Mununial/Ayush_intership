import React, { useEffect, useState, useMemo } from 'react';

const SNIPPETS = [
  {
    file: 'server.js',
    lines: [
      "import express from 'express';",
      "import { pool } from './db.js';",
      '',
      'const app = express();',
      '',
      "app.get('/api/courses', async (req, res) => {",
      '  const [rows] = await pool.query(',
      "    'SELECT title, duration FROM courses'",
      '  );',
      '  res.json({ courses: rows });',
      '});',
      '',
      'app.listen(5000);',
    ],
  },
  {
    file: 'binarySearch.js',
    lines: [
      'export function binarySearch(nums, target) {',
      '  let left = 0;',
      '  let right = nums.length - 1;',
      '',
      '  while (left <= right) {',
      '    const mid = (left + right) >> 1;',
      '    if (nums[mid] === target) return mid;',
      '    if (nums[mid] < target) left = mid + 1;',
      '    else right = mid - 1;',
      '  }',
      '  return -1;',
      '}',
    ],
  },
  {
    file: 'StudentLMS.jsx',
    lines: [
      'export function ProgressCard({ subject }) {',
      '  const pct = Math.round(',
      '    (subject.done / subject.total) * 100',
      '  );',
      '',
      '  return (',
      '    <section className="workspace-card">',
      '      <h3>{subject.title}</h3>',
      '      <progress value={pct} max={100} />',
      '      <span>{pct}% Completed</span>',
      '    </section>',
      '  );',
      '}',
    ],
  },
];

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/'],
];

function highlightToken(line) {
  // Strictly Light Sky Blue + White + Slate monochrome syntax styling
  const parts = line.split(/(\b(?:import|from|const|let|async|await|export|function|return|while|if|else|new)\b|'[^']*')/g);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (/^(import|from|const|let|async|await|export|function|return|while|if|else|new)$/.test(part)) {
      return (
        <span key={idx} className="text-skybrand-300 font-medium">
          {part}
        </span>
      );
    }
    if (part.startsWith("'") && part.endsWith("'")) {
      return (
        <span key={idx} className="text-skybrand-100">
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function HeroCodeBackdrop() {
  const [snippetIdx, setSnippetIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [activeKey, setActiveKey] = useState('');

  const current = SNIPPETS[snippetIdx];
  const fullText = useMemo(() => current.lines.join('\n'), [current]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setCharCount(fullText.length);
      return;
    }

    let timer;
    if (charCount < fullText.length) {
      const ch = fullText[charCount];
      const upper = ch === '\n' ? 'ENTER' : ch === ' ' ? 'SPACE' : ch.toUpperCase();
      setActiveKey(upper);

      // Natural human typing cadence
      const delay = ch === '\n' ? 140 : ch === ' ' ? 38 : ch === ';' || ch === '}' ? 110 : 46 + (charCount % 3) * 14;
      timer = setTimeout(() => setCharCount((c) => c + 1), delay);
    } else {
      setActiveKey('');
      timer = setTimeout(() => {
        setCharCount(0);
        setSnippetIdx((i) => (i + 1) % SNIPPETS.length);
      }, 1700);
    }

    return () => clearTimeout(timer);
  }, [charCount, fullText]);

  const visibleLines = fullText.slice(0, charCount).split('\n');

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden lg:flex flex-col items-end justify-center gap-3.5 w-full select-none"
    >
      {/* Subtle animated IDE code window */}
      <div className="w-full max-w-[520px] rounded-2xl bg-[#05080F]/92 backdrop-blur-md border border-skybrand-400/30 shadow-2xl overflow-hidden hero-float-slow">
        {/* Window top bar */}
        <div className="px-4 py-2.5 bg-white/[0.04] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
            <span className="w-2.5 h-2.5 rounded-full bg-skybrand-400/60" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
          </div>
          <span className="text-[11px] font-mono text-skybrand-200 tracking-wide">
            {current.file}
          </span>
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
            Live
          </span>
        </div>

        {/* Typed code content */}
        <div className="p-5 font-mono text-[12.5px] leading-[1.7] text-slate-200 h-[270px] overflow-hidden">
          {visibleLines.map((line, i) => {
            const isLast = i === visibleLines.length - 1;
            return (
              <div key={i} className="flex">
                <span className="w-7 shrink-0 text-right pr-3 text-slate-600 text-[11px] select-none">
                  {i + 1}
                </span>
                <span className="whitespace-pre flex-1">
                  {highlightToken(line)}
                  {isLast && (
                    <span className="inline-block w-[7px] h-[14px] bg-skybrand-400 ml-0.5 align-middle hero-caret" />
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Minimalist glowing mechanical keyboard silhouette synced to typing */}
      <div className="w-full max-w-[520px] rounded-2xl bg-[#05080F]/85 backdrop-blur-md border border-white/10 p-3.5 shadow-xl space-y-1.5">
        {KEY_ROWS.map((row, rIdx) => (
          <div
            key={rIdx}
            className="flex items-center justify-center gap-1.5"
            style={{ paddingLeft: `${rIdx * 10}px` }}
          >
            {row.map((key) => {
              const pressed = activeKey === key;
              return (
                <div
                  key={key}
                  className={`h-7 flex-1 max-w-[44px] rounded-md border text-[10px] font-mono flex items-center justify-center transition-transform duration-75 ${
                    pressed
                      ? 'bg-skybrand-400 text-[#0A0A0A] border-skybrand-200 scale-95 shadow-[0_0_14px_rgba(56,189,248,0.85)] font-bold'
                      : 'bg-white/[0.04] text-slate-300 border-white/10'
                  }`}
                >
                  {key}
                </div>
              );
            })}
          </div>
        ))}
        <div className="flex items-center justify-center gap-1.5 pt-0.5">
          <div
            className={`h-7 w-[58%] rounded-md border text-[10px] font-mono flex items-center justify-center transition-transform duration-75 ${
              activeKey === 'SPACE'
                ? 'bg-skybrand-400 text-[#0A0A0A] border-skybrand-200 scale-[0.98] shadow-[0_0_14px_rgba(56,189,248,0.85)] font-bold'
                : 'bg-white/[0.04] text-slate-400 border-white/10'
            }`}
          >
            SPACE
          </div>
          <div
            className={`h-7 w-[22%] rounded-md border text-[10px] font-mono flex items-center justify-center transition-transform duration-75 ${
              activeKey === 'ENTER'
                ? 'bg-skybrand-400 text-[#0A0A0A] border-skybrand-200 scale-95 shadow-[0_0_14px_rgba(56,189,248,0.85)] font-bold'
                : 'bg-white/[0.04] text-slate-300 border-white/10'
            }`}
          >
            ENTER ↵
          </div>
        </div>
      </div>
    </div>
  );
}
