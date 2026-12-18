import { decode, MAX_BYTES, type Packet, type Rejection } from '../scientific-core/contracts.ts';
import { parseRequest } from '../scientific-core/parseRequest.ts';

export async function readRequest(file: File): Promise<Packet | Rejection> {
  if (file.size > MAX_BYTES) return 'INVALID_PACKAGE';
  try {
    return decode(parseRequest(new Uint8Array(await file.arrayBuffer())));
  } catch { return 'INVALID_PACKAGE'; }
}

export function download(name: string, content: string | Blob) {
  const type = name.endsWith('.json') ? 'application/json' : 'text/plain;charset=utf-8';
  const url = URL.createObjectURL(typeof content === 'string' ? new Blob([content], { type }) : content);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `sample-sizer-${name}`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
