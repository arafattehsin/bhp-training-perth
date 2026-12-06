import { after, before } from 'node:test';
import { once } from 'node:events';
import { createApi } from '../server.mjs';

// Each suite exercises the HTTP boundary on an available local port.
export function testClient() {
  const server = createApi();
  let baseUrl;
  before(async () => {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });
  after(() => new Promise((done) => server.close(done)));

  return async function get(path) {
    const response = await fetch(new URL(path, baseUrl));
    return { status: response.status, body: await response.json() };
  };
}
