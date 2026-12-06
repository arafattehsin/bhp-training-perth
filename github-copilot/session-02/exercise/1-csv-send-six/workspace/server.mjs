import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listRequests } from './filters.mjs';

const requests = JSON.parse(readFileSync(new URL('./requests.json', import.meta.url), 'utf8'));
const contentTypes = { html: 'text/html', css: 'text/css', mjs: 'text/javascript', js: 'text/javascript' };

async function servePage(path, response) {
  const file = path === '/' ? 'index.html' : path.slice(1);
  const match = /^([a-zA-Z0-9_-]+\.)+(html|css|mjs|js)$/.exec(file);
  if (!match) return false;
  try {
    const bytes = await readFile(new URL('./public/' + file, import.meta.url));
    response.writeHead(200, { 'Content-Type': contentTypes[match[2]] + '; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(bytes);
    return true;
  } catch (error) {
    if (error.code !== 'ENOENT') {
      response.writeHead(500).end('Could not load the page.');
      return true;
    }
    return false;
  }
}

export function createApi() {
  return createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    if (request.method === 'GET' && await servePage(url.pathname, response)) return;
    const result = request.method === 'GET' && url.pathname === '/maintenance-requests'
      ? listRequests(requests, url.searchParams)
      : { status: 404, body: { error: 'Route not found' } };

    response.writeHead(result.status, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(result.body));
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 4321);
  const server = createApi();
  server.listen(port, '127.0.0.1', () => {
    console.log(`Workshop desk: http://127.0.0.1:${server.address().port}/`);
  });
}
