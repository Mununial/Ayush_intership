import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Download,
  Terminal,
  FileCode2,
  Eye,
  History,
  Trash2,
  Loader2,
  WrapText,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../components/common/Toast.jsx';
import TechIcon from '../../components/common/TechIcon.jsx';

const LANGUAGES = [
  {
    id: 'python3',
    label: 'Python 3',
    short: 'Python',
    ext: 'py',
    file: 'main.py',
    cmd: 'python3 main.py',
    icon: 'Python',
    quick: true,
    starter: `# Ayush Technologies Code Studio — Python 3
def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return []

print("Result:", two_sum([2, 7, 11, 15], 9))
`,
  },
  {
    id: 'java',
    label: 'Java',
    short: 'Java',
    ext: 'java',
    file: 'Main.java',
    cmd: 'javac Main.java && java Main',
    icon: 'Java',
    quick: true,
    starter: `// Ayush Technologies Code Studio — Java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] nums = {2, 7, 11, 15};
        System.out.println("Array: " + Arrays.toString(nums));
        System.out.println("Sum: " + Arrays.stream(nums).sum());
    }
}
`,
  },
  {
    id: 'cpp',
    label: 'C++',
    short: 'C++',
    ext: 'cpp',
    file: 'main.cpp',
    cmd: 'g++ main.cpp -o main && ./main',
    icon: 'C++',
    quick: true,
    starter: `// Ayush Technologies Code Studio — C++
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {5, 10, 15, 20};
    int sum = 0;
    for (int n : nums) sum += n;
    cout << "Ayush C++ Ready! Sum = " << sum << endl;
    return 0;
}
`,
  },
  {
    id: 'c',
    label: 'C',
    short: 'C',
    ext: 'c',
    file: 'main.c',
    cmd: 'gcc main.c -o main && ./main',
    icon: 'C',
    quick: false,
    starter: `/* Ayush Technologies Code Studio — C */
#include <stdio.h>

int main() {
    printf("Hello from Ayush Technologies C Lab!\\n");
    return 0;
}
`,
  },
  {
    id: 'javascript',
    label: 'JavaScript (Node)',
    short: 'JS',
    ext: 'js',
    file: 'index.js',
    cmd: 'node index.js',
    icon: 'JavaScript',
    quick: true,
    starter: `// Ayush Technologies Code Studio — JavaScript
const tracks = ['Full Stack', 'Python', 'Java', 'DSA', 'AI/ML'];
console.log('Active Tracks:', tracks.join(' • '));
console.log('Total:', tracks.length);
`,
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    short: 'TS',
    ext: 'ts',
    file: 'index.ts',
    cmd: 'tsc index.ts && node index.js',
    icon: 'JavaScript',
    quick: false,
    starter: `// Ayush Technologies Code Studio — TypeScript
interface Student {
  name: string;
  track: string;
  streak: number;
}

const learner: Student = { name: 'Ayush Learner', track: 'MERN + DSA', streak: 7 };
console.log(\`\${learner.name} — \${learner.track} (Streak: \${learner.streak} days)\`);
`,
  },
  {
    id: 'mysql',
    label: 'MySQL (Database)',
    short: 'MySQL',
    ext: 'sql',
    file: 'query.sql',
    cmd: 'mysql < query.sql',
    icon: 'MySQL & DBMS',
    quick: true,
    starter: `-- Ayush Technologies Code Studio — Live MySQL
CREATE TABLE students (
  id INT PRIMARY KEY,
  name VARCHAR(60),
  track VARCHAR(40),
  solved INT
);

INSERT INTO students VALUES
  (1, 'Aarav Mohanty', 'Full Stack', 42),
  (2, 'Priyanka Sahoo', 'AI & Python', 58),
  (3, 'Rohan Jena', 'Java + DSA', 64);

SELECT id, name, track, solved
FROM students
ORDER BY solved DESC;
`,
  },
  {
    id: 'web',
    label: 'HTML / CSS / JS (Preview)',
    short: 'HTML',
    ext: 'html',
    file: 'index.html',
    cmd: 'live-preview index.html',
    icon: 'HTML5',
    quick: true,
    isBrowser: true,
    starter: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      font-family: system-ui, sans-serif;
      background: #f0f9ff;
      color: #1e293b;
      display: grid;
      place-items: center;
      min-height: 92vh;
      margin: 0;
    }
    .card {
      background: white;
      border: 1px solid #bae6fd;
      border-bottom: 4px solid #38bdf8;
      border-radius: 16px;
      padding: 28px 32px;
      text-align: center;
      max-width: 380px;
      box-shadow: 0 10px 25px -10px rgba(14,165,233,0.25);
    }
    button {
      margin-top: 14px;
      background: #1e293b;
      color: white;
      border: none;
      border-radius: 8px;
      padding: 10px 18px;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #0ea5e9; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Ayush Web Playground</h2>
    <p id="msg">Edit HTML, CSS, or JS and hit Run!</p>
    <button onclick="count++; document.getElementById('msg').textContent = 'Clicks: ' + count;">
      Click Me
    </button>
  </div>
  <script>let count = 0;</script>
</body>
</html>
`,
  },
  {
    id: 'go',
    label: 'Go',
    short: 'Go',
    ext: 'go',
    file: 'main.go',
    cmd: 'go run main.go',
    icon: 'System',
    quick: false,
    starter: `package main
import "fmt"

func main() {
    fmt.Println("Hello from Ayush Go Playground!")
}
`,
  },
  {
    id: 'rust',
    label: 'Rust',
    short: 'Rust',
    ext: 'rs',
    file: 'main.rs',
    cmd: 'rustc main.rs && ./main',
    icon: 'System',
    quick: false,
    starter: `fn main() {
    println!("Hello from Ayush Rust Playground!");
}
`,
  },
  {
    id: 'php',
    label: 'PHP',
    short: 'PHP',
    ext: 'php',
    file: 'index.php',
    cmd: 'php index.php',
    icon: 'Web',
    quick: false,
    starter: `<?php
echo "Hello from Ayush PHP Sandbox!\\n";
echo "2026 Ready!\\n";
`,
  },
  {
    id: 'kotlin',
    label: 'Kotlin (Android)',
    short: 'Kotlin',
    ext: 'kt',
    file: 'Main.kt',
    cmd: 'kotlinc Main.kt && java MainKt',
    icon: 'Android',
    quick: false,
    starter: `fun main() {
    val modules = listOf("UI", "Coroutines", "Room DB", "Compose")
    println("Android Modules: " + modules.joinToString(", "))
}
`,
  },
  {
    id: 'csharp',
    label: 'C# (.NET)',
    short: 'C#',
    ext: 'cs',
    file: 'Program.cs',
    cmd: 'csc Program.cs && mono Program.exe',
    icon: 'Code',
    quick: false,
    starter: `using System;
class Program {
    static void Main() {
        Console.WriteLine("Hello from Ayush C# Lab!");
    }
}
`,
  },
  {
    id: 'bash',
    label: 'Bash / Linux Shell',
    short: 'Bash',
    ext: 'sh',
    file: 'script.sh',
    cmd: 'bash script.sh',
    icon: 'JavaScript',
    quick: false,
    starter: `#!/usr/bin/env bash
echo "Ayush Linux Terminal Ready"
uname -s -m
date
`,
  },
];

const LANG_MAP = new Map(LANGUAGES.map((l) => [l.id, l]));

function parseSqlTable(stdout = '') {
  const lines = stdout
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter(Boolean);
  if (lines.length < 2 || !lines[0].includes('\t')) return null;
  const cols = lines[0].split('\t');
  if (cols.length < 2) return null;
  const rows = lines.slice(1).map((line) => line.split('\t'));
  if (!rows.every((r) => r.length === cols.length)) return null;
  return { cols, rows };
}

function makeProblemStub(langId, title) {
  if (!title) return LANG_MAP.get(langId)?.starter || '';
  if (langId === 'python3') return `# Practice: ${title}\ndef solve():\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    print("Testing: ${title}")\n    solve()\n`;
  if (langId === 'java') return `// Practice: ${title}\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Testing: ${title}");\n    }\n}\n`;
  if (langId === 'cpp') return `// Practice: ${title}\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Testing: ${title}" << endl;\n    return 0;\n}\n`;
  if (langId === 'javascript') return `// Practice: ${title}\nfunction solve() {\n  // Write your solution here\n}\nconsole.log("Testing: ${title}");\nsolve();\n`;
  if (langId === 'mysql') return `-- Practice SQL: ${title}\nSELECT 'Ready to practice ${title}' AS status;\n`;
  return LANG_MAP.get(langId)?.starter || '';
}

const STORAGE_PREFIX = 'ayush_ide_v1_';

export default function CodeStudioPage() {
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const initialLang = LANG_MAP.has(searchParams.get('lang')) ? searchParams.get('lang') : 'python3';
  const problemTitle = searchParams.get('title') || '';
  const fromSheet = searchParams.get('sheet') || '';

  const [langId, setLangId] = useState(initialLang);
  const [code, setCode] = useState(() => {
    if (problemTitle) return makeProblemStub(initialLang, problemTitle);
    try {
      return localStorage.getItem(STORAGE_PREFIX + initialLang) || LANG_MAP.get(initialLang).starter;
    } catch {
      return LANG_MAP.get(initialLang).starter;
    }
  });
  const [stdin, setStdin] = useState('');
  const [activeTab, setActiveTab] = useState(LANG_MAP.get(initialLang)?.isBrowser ? 'preview' : 'output');
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState(null);
  const [previewHtml, setPreviewHtml] = useState(LANG_MAP.get('web').starter);
  const [history, setHistory] = useState([]);
  const [fontSize, setFontSize] = useState(14);
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cursorInfo, setCursorInfo] = useState({ ln: 1, col: 1 });

  const textareaRef = useRef(null);
  const gutterRef = useRef(null);
  const currentLang = LANG_MAP.get(langId) || LANGUAGES[0];

  // Auto-save code per language
  useEffect(() => {
    if (problemTitle) return;
    try {
      localStorage.setItem(STORAGE_PREFIX + langId, code);
    } catch {
      // ignore storage quota
    }
  }, [langId, code, problemTitle]);

  const switchLanguage = (nextId) => {
    const target = LANG_MAP.get(nextId);
    if (!target) return;
    setLangId(nextId);
    setOutput(null);
    if (target.isBrowser) setActiveTab('preview');
    else if (activeTab === 'preview') setActiveTab('output');
    try {
      const saved = localStorage.getItem(STORAGE_PREFIX + nextId);
      setCode(saved || target.starter);
    } catch {
      setCode(target.starter);
    }
  };

  const lineCount = useMemo(() => Math.max(1, code.split('\n').length), [code]);
  const sqlTable = useMemo(
    () => (langId === 'mysql' && output?.stdout ? parseSqlTable(output.stdout) : null),
    [langId, output]
  );

  const syncScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const updateCursor = () => {
    const el = textareaRef.current;
    if (!el) return;
    const before = el.value.slice(0, el.selectionStart);
    const lines = before.split('\n');
    setCursorInfo({ ln: lines.length, col: lines[lines.length - 1].length + 1 });
  };

  const runCode = async () => {
    if (currentLang.isBrowser) {
      setPreviewHtml(code);
      setActiveTab('preview');
      setOutput({
        result: 'success',
        stdout: 'Live HTML/CSS/JS preview updated in sandboxed browser frame.',
        stderr: '',
        build_stderr: '',
        time: '0.00',
        cmd: currentLang.cmd,
      });
      return;
    }

    setRunning(true);
    setActiveTab('output');
    try {
      const res = await api.post('/student/code/run', {
        language: langId,
        source_code: code,
        input: stdin,
      });
      setOutput({ ...res, cmd: currentLang.cmd, at: new Date().toLocaleTimeString('en-IN') });
      setHistory((prev) => [
        {
          id: Date.now(),
          lang: currentLang.label,
          file: currentLang.file,
          result: res.result,
          time: res.time,
          at: new Date().toLocaleTimeString('en-IN'),
          stdout: res.stdout,
          stderr: res.stderr || res.build_stderr,
        },
        ...prev.slice(0, 9),
      ]);
    } catch (err) {
      setOutput({
        result: 'error',
        stdout: '',
        stderr: err.message || 'Execution failed.',
        build_stderr: '',
        cmd: currentLang.cmd,
      });
    } finally {
      setRunning(false);
    }
  };

  const handleEditorKeyDown = (e) => {
    const el = textareaRef.current;
    if (!el) return;

    // Ctrl+Enter / Cmd+Enter -> Run code immediately!
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runCode();
      return;
    }

    // Tab inserts 4 spaces (Python/Java/C++) or 2 spaces (JS/HTML)
    if (e.key === 'Tab') {
      e.preventDefault();
      const spaces = langId === 'javascript' || langId === 'typescript' || langId === 'web' ? '  ' : '    ';
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.slice(0, start) + spaces + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + spaces.length;
        updateCursor();
      });
      return;
    }

    // Auto-close brackets / quotes
    const pairs = { '(': ')', '{': '}', '[': ']', '"': '"', "'": "'" };
    if (pairs[e.key] && el.selectionStart === el.selectionEnd) {
      const start = el.selectionStart;
      e.preventDefault();
      const next = code.slice(0, start) + e.key + pairs[e.key] + code.slice(start);
      setCode(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 1;
        updateCursor();
      });
      return;
    }

    // Smart Enter keeps current indentation
    if (e.key === 'Enter') {
      const start = el.selectionStart;
      const lineStart = code.lastIndexOf('\n', start - 1) + 1;
      const currentLine = code.slice(lineStart, start);
      const indent = (currentLine.match(/^\s*/) || [''])[0];
      const extra = /[:{]\s*$/.test(currentLine) ? '    ' : '';
      e.preventDefault();
      const insert = '\n' + indent + extra;
      const next = code.slice(0, start) + insert + code.slice(el.selectionEnd);
      setCode(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + insert.length;
        updateCursor();
      });
    }
  };

  const resetTemplate = () => {
    setCode(problemTitle ? makeProblemStub(langId, problemTitle) : currentLang.starter);
    notify(`Reset ${currentLang.file} template.`, 'success');
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentLang.file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const statusBadge = (() => {
    if (!output) return null;
    if (output.result === 'success') {
      return { text: 'Success', cls: 'bg-skybrand-400 text-[#1E293B]' };
    }
    if (output.result === 'compile_error' || output.build_stderr) {
      return { text: 'Compile Error', cls: 'bg-white text-[#1E293B] border border-skybrand-300' };
    }
    return { text: 'Runtime Error', cls: 'bg-white text-[#1E293B] border border-skybrand-300' };
  })();

  return (
    <div className="space-y-3 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-[#1E293B] text-skybrand-300 flex items-center justify-center shrink-0">
            <Terminal className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-[#1E293B] flex items-center gap-2 truncate">
              Ayush Code Studio &amp; Terminal
              <span className="hidden sm:inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700 border border-skybrand-200">
                14 Languages
              </span>
            </h1>
            <p className="text-xs text-ink-muted truncate">
              {problemTitle ? `Practicing: ${problemTitle}` : 'Write, test & run Python, Java, C++, C, JS, TS, MySQL, HTML/CSS, Go, Rust, PHP, Kotlin, C# & Bash'}
            </p>
          </div>
        </div>

        {fromSheet && (
          <Link
            to={`/student/sheets/${fromSheet}`}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E293B] border border-slate-300 bg-white rounded-lg px-3 py-1.5 hover:border-skybrand-500"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sheet
          </Link>
        )}
      </div>

      {/* IDE Container */}
      <div className="rounded-2xl overflow-hidden border border-slate-300 shadow-lg bg-[#182230]">
        {/* Top Toolbar */}
        <div className="bg-[#1E293B] border-b border-white/10 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Quick Language Pills + Full Dropdown */}
          <div className="flex flex-wrap items-center gap-1.5">
            {LANGUAGES.filter((l) => l.quick).map((l) => {
              const active = l.id === langId;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => switchLanguage(l.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-skybrand-400 text-[#1E293B]'
                      : 'bg-white/5 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  <TechIcon name={l.icon} className="w-3.5 h-3.5 shrink-0" />
                  <span>{l.short}</span>
                </button>
              );
            })}

            <select
              aria-label="Select programming language"
              value={langId}
              onChange={(e) => switchLanguage(e.target.value)}
              className="rounded-lg bg-[#182230] border border-white/20 text-white px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-skybrand-400"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {/* Right Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setWrap((w) => !w)}
              title="Toggle word wrap"
              className={`p-1.5 rounded-lg border text-xs ${
                wrap ? 'bg-skybrand-500/30 border-skybrand-400 text-skybrand-200' : 'border-white/15 text-slate-300 hover:bg-white/10'
              }`}
            >
              <WrapText className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.max(11, s - 1))}
              title="Smaller font"
              className="px-2 py-1 rounded-lg border border-white/15 text-[11px] font-bold text-slate-300 hover:bg-white/10"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.min(22, s + 1))}
              title="Larger font"
              className="px-2 py-1 rounded-lg border border-white/15 text-[11px] font-bold text-slate-300 hover:bg-white/10"
            >
              A+
            </button>
            <button
              type="button"
              onClick={copyCode}
              title="Copy code"
              className="p-1.5 rounded-lg border border-white/15 text-slate-300 hover:bg-white/10"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-skybrand-300" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={downloadCode}
              title={`Download ${currentLang.file}`}
              className="p-1.5 rounded-lg border border-white/15 text-slate-300 hover:bg-white/10"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={resetTemplate}
              title="Reset starter template"
              className="p-1.5 rounded-lg border border-white/15 text-slate-300 hover:bg-white/10"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={runCode}
              disabled={running}
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-skybrand-500 text-white px-4 py-1.5 text-xs font-bold hover:bg-skybrand-400 disabled:opacity-60 transition-colors shadow"
            >
              {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              {running ? 'Running...' : 'Run Code'}
            </button>
          </div>
        </div>

        {/* Main Split Workspace */}
        <div className="grid lg:grid-cols-12 min-h-[540px]">
          {/* Left: Editor Pane */}
          <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-white/10 min-w-0">
            <div className="px-3.5 py-2 bg-[#141D29] border-b border-white/10 flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-skybrand-300">
                <FileCode2 className="w-3.5 h-3.5" />
                {currentLang.file}
              </span>
              <span className="text-slate-400 hidden sm:inline">Ctrl + Enter to Run • Auto-saved</span>
            </div>

            <div className="relative flex-1 flex min-h-[340px] lg:min-h-[480px] overflow-hidden bg-[#182230]">
              {/* Line Numbers Gutter */}
              <div
                ref={gutterRef}
                aria-hidden="true"
                className="w-12 shrink-0 py-4 pr-2.5 text-right font-mono text-slate-500 select-none overflow-hidden bg-[#141D29] border-r border-white/5 leading-relaxed"
                style={{ fontSize: `${fontSize}px` }}
              >
                {Array.from({ length: lineCount }).map((_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>

              {/* Code Textarea */}
              <textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  updateCursor();
                }}
                onScroll={syncScroll}
                onKeyDown={handleEditorKeyDown}
                onClick={updateCursor}
                onKeyUp={updateCursor}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                aria-label="Code editor"
                className={`flex-1 w-full bg-transparent text-slate-100 font-mono p-4 resize-none focus:outline-none leading-relaxed caret-skybrand-400 selection:bg-skybrand-500/40 ${
                  wrap ? 'whitespace-pre-wrap' : 'whitespace-pre overflow-x-auto'
                }`}
                style={{ fontSize: `${fontSize}px`, tabSize: 4 }}
              />
            </div>

            <div className="px-3.5 py-1.5 bg-[#141D29] border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>Ln {cursorInfo.ln}, Col {cursorInfo.col} • {lineCount} lines</span>
              <span>{currentLang.label} • UTF-8</span>
            </div>
          </div>

          {/* Right: Terminal / Input / Live Preview / History Pane */}
          <div className="lg:col-span-5 flex flex-col bg-[#111824] min-w-0">
            {/* Pane Tabs */}
            <div className="bg-[#141D29] border-b border-white/10 px-2 py-1.5 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-1">
                {[
                  { id: 'output', label: 'Terminal', icon: Terminal },
                  { id: 'input', label: 'Input (stdin)', icon: ChevronRight },
                  ...(currentLang.isBrowser ? [{ id: 'preview', label: 'Live Preview', icon: Eye }] : []),
                  { id: 'history', label: `History (${history.length})`, icon: History },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-skybrand-500/20 text-skybrand-300 border border-skybrand-400/40'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {activeTab === 'output' && output && (
                <button
                  type="button"
                  onClick={() => setOutput(null)}
                  className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/10 shrink-0"
                  title="Clear terminal"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Tab Content */}
            <div className="flex-1 min-h-[260px] lg:min-h-[480px] overflow-auto">
              {activeTab === 'output' && (
                <div className="p-4 font-mono text-xs space-y-3">
                  {/* Terminal Prompt Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                    <span className="text-skybrand-300">
                      ayush@sandbox:~$ <span className="text-slate-200">{currentLang.cmd}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {output?.time !== null && output?.time !== undefined && (
                        <span className="text-[10px] text-slate-400">{output.time}s</span>
                      )}
                      {statusBadge && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadge.cls}`}>
                          {statusBadge.text}
                        </span>
                      )}
                    </div>
                  </div>

                  {running ? (
                    <div className="py-12 text-center text-skybrand-300 flex flex-col items-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>Compiling &amp; executing in isolated sandbox...</span>
                    </div>
                  ) : !output ? (
                    <div className="py-12 text-center text-slate-500 space-y-2">
                      <Terminal className="w-8 h-8 mx-auto opacity-40" />
                      <p>Press <strong className="text-skybrand-300">Run Code</strong> (or Ctrl + Enter) to see output here.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {output.build_stderr && (
                        <pre className="whitespace-pre-wrap text-skybrand-200 bg-white/5 border border-skybrand-400/40 rounded-lg p-3 leading-relaxed">
                          {output.build_stderr}
                        </pre>
                      )}
                      {output.stderr && (
                        <pre className="whitespace-pre-wrap text-skybrand-200 bg-white/5 border border-skybrand-400/40 rounded-lg p-3 leading-relaxed">
                          {output.stderr}
                        </pre>
                      )}
                      {output.stdout ? (
                        <>
                          {sqlTable && (
                            <div className="rounded-lg border border-skybrand-400/40 overflow-x-auto bg-white font-sans mb-2">
                              <table className="w-full text-left text-xs text-[#1E293B] border-collapse">
                                <thead className="bg-skybrand-100 text-[#1E293B]">
                                  <tr>
                                    {sqlTable.cols.map((c, idx) => (
                                      <th key={idx} className="px-3 py-2 font-bold border-b border-r border-skybrand-200 last:border-r-0">
                                        {c}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {sqlTable.rows.map((r, ri) => (
                                    <tr key={ri} className="even:bg-skybrand-50/40">
                                      {r.map((val, ci) => (
                                        <td key={ci} className="px-3 py-1.5 border-r border-slate-100 last:border-r-0">
                                          {val}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                          <pre className="whitespace-pre-wrap text-white leading-relaxed">{output.stdout}</pre>
                        </>
                      ) : (
                        !output.stderr &&
                        !output.build_stderr && (
                          <p className="text-slate-400 italic">Program finished with no console output.</p>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'input' && (
                <div className="p-4 flex flex-col h-full gap-2">
                  <label htmlFor="ide-stdin" className="text-xs font-semibold text-skybrand-300">
                    Standard Input (stdin)
                  </label>
                  <p className="text-[11px] text-slate-400">
                    Passed directly to <code>input()</code>, <code>Scanner</code>, <code>cin</code>, or <code>scanf()</code> when running your code.
                  </p>
                  <textarea
                    id="ide-stdin"
                    name="ide-stdin"
                    value={stdin}
                    onChange={(e) => setStdin(e.target.value)}
                    placeholder="Enter test input lines here..."
                    rows={10}
                    className="flex-1 w-full rounded-xl bg-[#182230] border border-white/15 p-3 font-mono text-xs text-white focus:outline-none focus:border-skybrand-400 resize-none"
                  />
                </div>
              )}

              {activeTab === 'preview' && currentLang.isBrowser && (
                <iframe
                  title="Live HTML/CSS/JS Preview"
                  sandbox="allow-scripts"
                  srcDoc={previewHtml}
                  className="w-full h-full min-h-[380px] bg-white border-0"
                />
              )}

              {activeTab === 'history' && (
                <div className="p-3 space-y-2">
                  {history.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-10">No runs yet in this session.</p>
                  ) : (
                    history.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => {
                          setOutput({ result: h.result, stdout: h.stdout, stderr: h.stderr, time: h.time });
                          setActiveTab('output');
                        }}
                        className="w-full text-left rounded-xl bg-[#182230] border border-white/10 hover:border-skybrand-400/50 p-3 text-xs space-y-1 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{h.lang} ({h.file})</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-skybrand-500/20 text-skybrand-300">
                            {h.result}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400">{h.at} • {h.time || '0'}s</p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Security & Tips Strip */}
      <p className="text-[11px] text-ink-muted">
        Code runs securely inside isolated cloud sandboxes (HTML/CSS/JS renders locally in a sandboxed preview frame). Tip: MySQL queries automatically display both raw output and a formatted table!
      </p>
    </div>
  );
}
