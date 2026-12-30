import React from 'react';
import { PhoneCall, MessageCircle } from 'lucide-react';

export default function FloatingActions({ company, onOpenCallback }) {
  const whatsappNumber = (company?.whatsapp || '919938914282').replace(/[^\d]/g, '');
  const waHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hello Ayush Technologies, I would like to enquire about your Training & Internship programs.'
  )}`;

  return (
    <div className="fixed bottom-4 right-3 sm:right-5 z-40 flex items-center gap-2">
      <button
        type="button"
        onClick={onOpenCallback}
        className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0C4A6E] px-3.5 sm:px-4 py-2 text-xs font-semibold shadow-lg border border-skybrand-300 hover:bg-skybrand-50 transition-colors"
      >
        <PhoneCall className="w-3.5 h-3.5 text-skybrand-500" />
        <span className="hidden sm:inline">Request Callback</span>
        <span className="sm:hidden">Callback</span>
      </button>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-full bg-skybrand-500 text-white px-3.5 sm:px-4 py-2 text-xs font-semibold shadow-lg border border-skybrand-400 hover:bg-skybrand-600 transition-colors"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
