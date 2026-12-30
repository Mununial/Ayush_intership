// Shared helpers for Admin Excel-style registers (strict Sky Blue + White + Black palette)

export function parseRecordDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const raw = String(value).trim();
  // MySQL TIMESTAMP "YYYY-MM-DD HH:mm:ss" -> treat as UTC if no zone provided
  const normalized =
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw) ? raw.replace(' ', 'T') + 'Z' : raw;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function toIstDateKey(value) {
  const d = parseRecordDate(value);
  if (!d) return '';
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export function formatIstDate(value) {
  const d = parseRecordDate(value);
  if (!d) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export function formatIstTime(value) {
  const d = parseRecordDate(value);
  if (!d) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
      .format(d)
      .toUpperCase();
  } catch {
    return '';
  }
}

export function getTodayIstKey() {
  return toIstDateKey(new Date());
}

export function getDaysAgoIstKey(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return toIstDateKey(d);
}

export function getMonthStartIstKey() {
  const key = getTodayIstKey();
  return key ? `${key.slice(0, 7)}-01` : '';
}

export function columnLetter(index) {
  let n = index;
  let result = '';
  while (n >= 0) {
    result = String.fromCharCode((n % 26) + 65) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

export function getWhatsAppUrl(phone, text = '') {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  const full = digits.length === 10 ? `91${digits}` : digits;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${full}${query}`;
}

// Strict Light Sky Blue + White + Black badge/select styles
export function getStatusClass(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'new') {
    return 'bg-skybrand-100 text-[#0A0A0A] border-skybrand-400 font-bold';
  }
  if (s === 'contacted' || s === 'reviewing') {
    return 'bg-white text-skybrand-700 border-skybrand-400 font-semibold';
  }
  if (s === 'enrolled' || s === 'accepted' || s === 'shortlisted') {
    return 'bg-[#0A0A0A] text-skybrand-300 border-[#0A0A0A] font-bold';
  }
  return 'bg-slate-100 text-slate-600 border-slate-300 font-medium';
}

// Prevent spreadsheet formula injection on exported CSV cells
function sanitizeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  const needsNeutralize = /^[=+\-@\t\r]/.test(str);
  const safe = needsNeutralize ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function downloadExcelCsv(filename, headers, rows) {
  const lines = [
    headers.map(sanitizeCsvCell).join(','),
    ...rows.map((row) => row.map(sanitizeCsvCell).join(',')),
  ];
  // UTF-8 BOM makes Microsoft Excel open UTF-8 characters cleanly without warnings
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
