// Development-only loopback launcher. The public template/configuration are unchanged.
import { createServer } from 'vite';

export async function localPreview(port) {
  const host = '127.0.0.1';
  const server = await createServer({
    server: {
      host, port, strictPort: true,
      headers: {
        'Content-Security-Policy': [
          "default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'",
          `connect-src 'self' ws://${host}:${port}`, "img-src 'self' data: blob:", "font-src 'self' data:",
          "object-src 'none'", "base-uri 'none'", "frame-ancestors 'none'", "form-action 'self'",
        ].join('; '),
        'Referrer-Policy': 'no-referrer',
      },
    },
    plugins: [{
      name: 'sample-sizer-loopback-only',
      apply: 'serve',
      transformIndexHtml: {
        order: 'pre',
        // Remove preconnect hints as well as stylesheets; use system fonts.
        handler: html => html.replace(/<link\b[^>]*href="https:\/\/fonts\.(?:googleapis|gstatic)\.com[^"]*"[^>]*>/gi, ''),
      },
    }],
  });
  await server.listen();
  return server;
}

if (import.meta.main) {
  await localPreview(5173);
  for (const lang of ['fa', 'en']) console.log(`http://127.0.0.1:5173/#/${lang}/research-tools/sample-sizer`);
}
