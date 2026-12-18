import { decode, makeStudy, packet, type Origin, type Packet, type Rejection, type Study } from '../scientific-core/contracts.ts';
import { keysFor, type Field, type Method } from '../scientific-core/registry.ts';

type Entry = { text: string; origin: Origin };
export type Draft = { method: Method; entries: Partial<Record<Field, Entry>>; available: string };

// Very small valid correlations are serialized in exponent form by JSON.
// Render them in the same decimal grammar accepted by the editor.
function decimal(value: number) {
  const [digits, places] = Math.abs(value).toString().split('e-');
  return places ? `${value < 0 ? '-' : ''}0.${'0'.repeat(Number(places) - 1)}${digits.replace('.', '')}` : String(value);
}

export function fromPacket({ study, request }: Packet): Draft {
  const entries: Draft['entries'] = {};
  for (const key of keysFor(study.method)) {
    const { origin, value } = study.inputs[key]!;
    entries[key] = { text: value === null ? '' : decimal(value), origin: origin === 'unknown' ? 'specified' : origin };
  }
  return { method: study.method, entries, available: request.available?.toString() ?? '' };
}

export function start(method: Method, example = false) {
  return fromPacket(packet(makeStudy(method, example), null));
}

// Reject ambiguous thousands separators, percent signs, numeric prefixes and
// trailing junk. A blank field is unknown, never 0 or an example value.
export function numberFromText(text: string) {
  const ascii = text.trim().replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) & 15))
    .replace('٫', '.').replace('−', '-');
  if (!ascii) return null;
  return /^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(ascii) ? Number(ascii) : NaN;
}

export function prepare({ method, entries, available }: Draft): Packet | Rejection {
  const inputs: Study['inputs'] = {};
  for (const key of keysFor(method)) {
    const { text, origin } = entries[key]!;
    const value = numberFromText(text);
    inputs[key] = value === null ? { value, origin: 'unknown' } : { value, origin };
  }
  return decode(packet({ version: 1, method, inputs }, numberFromText(available)));
}
