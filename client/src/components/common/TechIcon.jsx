import React from 'react';
import {
  Database,
  BrainCircuit,
  Smartphone,
  Cpu,
  BarChart3,
  Globe,
  Code2,
  Layers,
  GitBranch,
  Terminal,
  Sparkles,
} from 'lucide-react';

// Crisp monochrome/currentColor SVG marks for flagship technologies (strictly inherits Sky Blue / Black / White)
function PythonMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.91 2C7.4 2 7.68 3.96 7.68 3.96v2.03h4.32v.61H5.97S3 6.26 3 10.78c0 4.52 2.59 4.36 2.59 4.36h1.55v-2.1s-.08-2.59 2.55-2.59h4.38s2.46.04 2.46-2.38V4.41S16.9 2 11.91 2zm-2.43 1.4a.79.79 0 1 1 0 1.58.79.79 0 0 1 0-1.58z" />
      <path d="M12.09 22c4.51 0 4.23-1.96 4.23-1.96v-2.03H12v-.61h6.03S21 17.74 21 13.22c0-4.52-2.59-4.36-2.59-4.36h-1.55v2.1s.08 2.59-2.55 2.59H9.93s-2.46-.04-2.46 2.38v3.66S7.1 22 12.09 22zm2.43-1.4a.79.79 0 1 1 0-1.58.79.79 0 0 1 0 1.58z" />
    </svg>
  );
}

function JavaMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M17 8h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M5 8h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V8Z" />
      <path d="M4 21h14" />
      <path d="M9 2.5c0 1.2-1 1.6-1 2.8" />
      <path d="M13 2.5c0 1.2-1 1.6-1 2.8" />
    </svg>
  );
}

function ReactMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="2" fill="currentColor" />
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
    </svg>
  );
}

function NodeMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 2 3.5 7v10L12 22l8.5-5V7L12 2Z" />
      <path d="M9.5 15V9l5 6V9" strokeLinecap="round" />
    </svg>
  );
}

function MongoMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2c-.4 1.6-5.5 5.4-5.5 11.4 0 4.3 2.8 7 4.7 8.1l.4 1.5h.8l.4-1.5c1.9-1.1 4.7-3.8 4.7-8.1C17.5 7.4 12.4 3.6 12 2zm0 16.5V7.5c.3.6 3.5 3.6 3.5 6.4 0 2.6-1.9 4-3.5 4.6z" />
    </svg>
  );
}

function AndroidMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 11a7 7 0 0 1 14 0" />
      <path d="M5 11h14v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7Z" />
      <path d="m8 4 1.6 2.2M16 4l-1.6 2.2" />
      <circle cx="9.2" cy="8.8" r=".7" fill="currentColor" />
      <circle cx="14.8" cy="8.8" r=".7" fill="currentColor" />
    </svg>
  );
}

function DroneMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="5.5" cy="5.5" r="2.5" />
      <circle cx="18.5" cy="5.5" r="2.5" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
      <path d="m7.5 7.5 3 3m6-3-3 3m-6 6 3-3m6 3-3-3" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1.2" fill="currentColor" />
    </svg>
  );
}

export default function TechIcon({ name = '', className = 'w-4 h-4' }) {
  const key = String(name).trim().toLowerCase();

  if (key === 'all') return <Layers className={className} />;
  if (key.includes('python')) return <PythonMark className={className} />;
  if (key.includes('java') && !key.includes('javascript')) return <JavaMark className={className} />;
  if (key.includes('node') || key.includes('express')) return <NodeMark className={className} />;
  if (key.includes('mongo')) return <MongoMark className={className} />;
  if (key.includes('react') || key.includes('mern') || key.includes('full stack')) {
    return <ReactMark className={className} />;
  }
  if (key.includes('android')) return <AndroidMark className={className} />;
  if (key.includes('drone')) return <DroneMark className={className} />;
  if (key.includes('sql') || key.includes('dbms') || key.includes('database')) {
    return <Database className={className} />;
  }
  if (key.includes('html') || key.includes('css')) return <Globe className={className} />;
  if (key.includes('javascript') || /\bjs\b/.test(key)) return <Terminal className={className} />;
  if (/\bai\b/.test(key) || key.includes('artificial') || key.includes('machine')) {
    return <BrainCircuit className={className} />;
  }
  if (key.includes('data analytics') || key.includes('analytics')) {
    return <BarChart3 className={className} />;
  }
  if (/\bdsa\b/.test(key) || key.includes('algorithm') || key.includes('structure')) {
    return <GitBranch className={className} />;
  }
  if (/\bdp\b/.test(key) || key.includes('dynamic')) return <Sparkles className={className} />;
  if (key.includes('web')) return <ReactMark className={className} />;
  if (key.includes('mobile') || key.includes('app')) return <Smartphone className={className} />;
  if (key.includes('cpu') || key.includes('system')) return <Cpu className={className} />;
  return <Code2 className={className} />;
}
