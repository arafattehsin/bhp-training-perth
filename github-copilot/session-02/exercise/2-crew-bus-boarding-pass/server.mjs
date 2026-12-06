import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const publicRoot = new URL('./public/', import.meta.url);
const types = { html: 'text/html; charset=utf-8', css: 'text/css', mjs: 'text/javascript', woff2: 'font/woff2' };

export async function startDesk() {
  const server = createServer(async (request, response) => {
    try {
      const path = new URL(request.url, 'http://localhost').pathname;
      const file = path === '/' ? 'index.html' : path.slice(1);
      if (!/^(?:[\w-]+\.(?:html|css|mjs)|fonts\/[\w-]+\.woff2)$/.test(file)) {
        response.writeHead(404).end();
        return;
      }
      const content = await readFile(new URL(file, publicRoot));
      response.writeHead(200, { 'Content-Type': types[file.split('.').at(-1)], 'Cache-Control': 'no-store' }).end(content);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return { url: 'http://127.0.0.1:' + server.address().port, close: () => new Promise(resolve => server.close(resolve)) };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const desk = await startDesk();
  console.log('Crew bus: ' + desk.url);
}
