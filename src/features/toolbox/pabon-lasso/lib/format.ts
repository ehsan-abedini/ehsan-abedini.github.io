/** Presentation helpers shared by every widget in the sandbox. */

export const fmt = (value: number, digits = 1): string =>
  Number.isFinite(value) ? value.toFixed(digits) : '—';

export const fmtPct = (value: number, digits = 1): string =>
  Number.isFinite(value) ? `${value.toFixed(digits)}%` : '—';

export const fmtInt = (value: number): string =>
  Number.isFinite(value) ? Math.round(value).toLocaleString('en-US') : '—';

/** Persian digits, used only where a locale-specific display is wanted. */
export const toFaDigits = (input: string | number): string =>
  String(input).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

/** Unique id with a safe fallback for older environments. */
export const uid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
