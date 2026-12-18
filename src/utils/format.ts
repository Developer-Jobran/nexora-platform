// أدوات تنسيق الأرقام والتواريخ وتصدير CSV باللغة العربية (بدون Emoji)

export function formatUSDT(value: number, showUnit = true): string {
  const safe = Number.isFinite(value) ? value : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe);
  return showUnit ? `${formatted} USDT` : formatted;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatDateAr(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function formatDateTimeAr(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function daysUntil(dateStr?: string): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function interpolateTemplate(
  template: string,
  vars: Record<string, string | number | undefined>
): string {
  return template.replace(/\{([^}]+)\}/g, (_, key: string) => {
    const val = vars[key.trim()];
    return val !== undefined && val !== null ? String(val) : '';
  });
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    '\uFEFF' + headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function createPlaceholderImageSvg(title: string, subtitle: string, accent = '#0F1F38'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <rect width="640" height="400" rx="20" fill="#F2F4F7"/>
    <rect x="24" y="24" width="592" height="352" rx="14" fill="#FFFFFF" stroke="#D4D9E2" stroke-width="2" stroke-dasharray="6 6"/>
    <rect x="48" y="48" width="120" height="12" rx="6" fill="${accent}" opacity="0.16"/>
    <circle cx="548" cy="72" r="24" fill="${accent}" opacity="0.1"/>
    <text x="320" y="185" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="700" fill="${accent}">${title}</text>
    <text x="320" y="224" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#6B7280">${subtitle}</text>
    <text x="320" y="330" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#9CA3AF">وثيقة معاينة تجريبية - نيكسورا</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
