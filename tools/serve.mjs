import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const types = { '.ogg': 'audio/ogg', '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    // Cloudflare redirects this address, and offline play once broke because this server did not.
    if (pathname === '/index.html') {
      response.writeHead(307, { Location: '/' });
      response.end();
      return;
    }
    const relative = normalize(pathname === '/' ? 'index.html' : pathname.slice(1));
    const filename = join(root, relative);
    if (!filename.startsWith(root) || !(await stat(filename)).isFile()) throw new Error('not found');
    response.writeHead(200, { 'Content-Type': types[extname(filename)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' });
    response.end(await readFile(filename));
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
});

const host = process.env.HOST ?? '127.0.0.1';
const preferredPort = Number(process.env.PORT ?? 4173);
server.once('error', error => {
  if (error.code !== 'EADDRINUSE') throw error;
  server.listen(0, host);
});
server.on('listening', () => {
  const address = server.address();
  console.log(`Boardwalk Dynamite at http://${host}:${address.port}/`);
});
server.listen(preferredPort, host);
