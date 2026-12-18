import type { RsvpEntry } from '../types';

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatEventDate(isoString: string): {
  weekday: string;
  dayMonthYear: string;
  time: string;
  full: string;
} {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return {
      weekday: 'Data a definir',
      dayMonthYear: isoString,
      time: '',
      full: isoString,
    };
  }

  const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(date);
  const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  const dayMonthYear = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
  const time = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

  return {
    weekday: capitalizedWeekday,
    dayMonthYear,
    time,
    full: `${capitalizedWeekday}, ${dayMonthYear} às ${time}`,
  };
}

export function formatShortDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildWhatsAppUrl(phone: string, text?: string): string {
  const digits = normalizePhone(phone);
  const withCountry = digits.length <= 11 ? `55${digits}` : digits;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${withCountry}${query}`;
}

export function buildMapsFallbackUrl(address: string, explicitUrl?: string): string {
  if (explicitUrl && explicitUrl.trim()) return explicitUrl.trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function buildWazeFallbackUrl(address: string, explicitUrl?: string): string {
  if (explicitUrl && explicitUrl.trim()) return explicitUrl.trim();
  return `https://waze.com/ul?q=${encodeURIComponent(address)}&navigate=yes`;
}

export function totalHeadcount(rsvps: RsvpEntry[]): number {
  return rsvps.reduce((sum, entry) => sum + 1 + Math.max(0, Number(entry.companions) || 0), 0);
}

export function exportRsvpsToCsv(celebrantName: string, rsvps: RsvpEntry[]): void {
  const header = ['Nome', 'WhatsApp', 'Acompanhantes', 'Total Pessoas', 'Recado', 'Confirmado em'];
  const rows = rsvps.map((r) => [
    r.name,
    r.phone || '',
    String(r.companions),
    String(1 + r.companions),
    (r.note || '').replace(/\r?\n/g, ' '),
    formatShortDateTime(r.confirmedAt),
  ]);

  const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const csvContent =
    '\uFEFF' + [header, ...rows].map((row) => row.map(escapeCsv).join(';')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = celebrantName.toLowerCase().replace(/[^a-z0-9]+/gi, '-');
  link.href = url;
  link.download = `confirmados-${safeName}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Compresses an uploaded image file to a clean base64 data URL so it saves smoothly
 * in localStorage or Firestore without exceeding document size limits.
 */
export function compressImageFile(file: File, maxDimension = 820, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagem inválido.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Erro ao processar imagem.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function isValidUrl(value: string): boolean {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value.startsWith('http') ? value : `https://${value}`);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ensureHttpUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}
