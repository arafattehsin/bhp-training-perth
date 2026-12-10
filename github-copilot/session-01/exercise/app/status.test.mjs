import assert from 'node:assert/strict';
import { test } from 'node:test';
import { testClient } from './http-fixture.mjs';

const get = testClient();
const statuses = ['open', 'in-progress', 'closed'];

for (const [status, expected] of [
  ['open', ['MR-101', 'MR-102', 'MR-105']],
  ['in-progress', ['MR-103']],
  ['closed', ['MR-104', 'MR-106']],
]) {
  test(`status=${status} returns the matching requests`, async () => {
    const result = await get(`/maintenance-requests?status=${status}`);
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.map(row => row.id), expected);
  });
}

for (const query of ['status=retired', 'status=', 'status=OPEN', 'status=open&status=closed']) {
  test(`${query} explains which statuses are allowed`, async () => {
    const result = await get(`/maintenance-requests?${query}`);
    assert.equal(result.status, 400);
    assert.deepEqual(result.body, { error: 'Invalid status', allowed: statuses });
  });
}
