// Entirely local export; no upload, screenshot service or external asset request.
export function saveBlob(blob: Blob, filename: string) {
 const url = URL.createObjectURL(blob);
 try {
   const link = document.createElement('a');
   link.href = url; link.download = filename;
   document.body.appendChild(link);
   try { link.click(); } finally { link.remove(); }
 } finally { window.setTimeout(() => URL.revokeObjectURL(url), 1000); }
}
export async function publicationPng(svg: SVGSVGElement): Promise<Blob> {
 await document.fonts.ready;
 const width = svg.viewBox.baseVal.width, height = svg.viewBox.baseVal.height;
 // Explicit failure instead of silently producing a low-resolution or truncated figure.
 const scale = 3;
 const w = Math.ceil(width * scale), h = Math.ceil(height * scale);
 if (!(w > 0 && h > 0) || w > 16384 || h > 16384 || w * h > 32_000_000) {
   throw new Error('PNG_SIZE_LIMIT');
 }
 const snapshot = svg.cloneNode(true) as SVGSVGElement;
 snapshot.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
 const blob = new Blob([new XMLSerializer().serializeToString(snapshot)], {type:'image/svg+xml;charset=utf-8'});
 const url = URL.createObjectURL(blob);
 const canvas = document.createElement('canvas');
 try {
   const image = new Image();
   await new Promise<void>((resolve, reject) => {
     image.onload = () => resolve();
     image.onerror = () => reject(new Error('PNG_IMAGE_LOAD'));
     image.src = url;
   });
   canvas.width = w; canvas.height = h;
   const ctx = canvas.getContext('2d');
   if (!ctx) throw new Error('PNG_CANVAS_UNAVAILABLE');
   ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
   ctx.drawImage(image, 0, 0, w, h);
   return await new Promise<Blob>((resolve, reject) => {
     canvas.toBlob(result => result ? resolve(result) : reject(new Error('PNG_ENCODING_FAILED')), 'image/png');
   });
 } finally {
   URL.revokeObjectURL(url);
   canvas.width = 0; canvas.height = 0;
 }
}
