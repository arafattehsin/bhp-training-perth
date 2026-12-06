import http from 'node:http';
import { readFile } from 'node:fs/promises';

const responses = JSON.parse(await readFile(new URL('./replay/responses.json', import.meta.url)));
const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.mjs', ['app.mjs', 'text/javascript']],
  ['/upload-status.mjs', ['upload-status.mjs', 'text/javascript']],
  ['/style.css', ['style.css', 'text/css']],
  ['/guard.webp', ['guard.webp', 'image/webp']],
]);

const server = http.createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'GET') return response.writeHead(405, { Allow: 'GET' }).end();
  const path = new URL(request.url, 'http://localhost').pathname;
  if (path.startsWith('/replay/')) {
    const key = path.slice('/replay/'.length);
    if (!Object.hasOwn(responses, key)) return response.writeHead(404).end();
    const record = responses[key];
    return response.writeHead(record.status, { 'Content-Type': 'application/json' }).end(JSON.stringify(record.body));
  }

  const asset = assets.get(path);
  if (!asset) return response.writeHead(404).end();
  try {
    const bytes = await readFile(new URL('./public/' + asset[0], import.meta.url));
    response.writeHead(200, { 'Content-Type': asset[1] }).end(bytes);
  } catch {
    response.writeHead(500).end('Could not open the training asset.');
  }
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE'
    ? 'This port is busy. Run node server.mjs 0 to get an available port.'
    : error.message);
  process.exitCode = 1;
});
server.listen(Number(process.argv[2] ?? 4334), '127.0.0.1', () => {
  console.log('Open http://127.0.0.1:' + server.address().port + ' in your browser. Press Ctrl+C to stop.');
});
