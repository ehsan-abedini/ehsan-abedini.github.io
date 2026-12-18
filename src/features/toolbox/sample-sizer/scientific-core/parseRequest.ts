import { MAX_BYTES } from './contracts.ts';

// Version 1 requests contain flat numeric/enum fields in nested objects, never
// arrays. Reject duplicate keys rather than silently taking JSON.parse's last one.
export function parseRequest(bytes: Uint8Array): unknown {
  return parseDocument(bytes, MAX_BYTES, 4, false);
}

export function parseDocument(bytes: Uint8Array, maxBytes: number, depth: number, arrays = false): unknown {
  if (bytes.byteLength > maxBytes) return null;
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const raw: unknown = JSON.parse(text);
    const stack: Set<string>[] = [];
    for (const [token] of text.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}[\]]/g)) {
      if (!arrays && (token === '[' || token === ']')) return null;
      if (token === '{' || token === '[') {
        if (stack.length >= depth) return null;
        stack.push(new Set());
      } else if (token === '}' || token === ']') stack.pop();
      else if (token.endsWith(':')) {
        const key: string = JSON.parse(token.slice(0, -1));
        const keys = stack.at(-1);
        if (!keys || keys.has(key)) return null;
        keys.add(key);
      }
    }
    return raw;
  } catch { return null; }
}
