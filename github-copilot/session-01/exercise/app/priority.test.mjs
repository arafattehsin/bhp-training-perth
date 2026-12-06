import assert from 'node:assert/strict';
import { test } from 'node:test';
import { testClient } from './http-fixture.mjs';

const get = testClient();

for (const [query, expected] of [
  ['priority=high', ['MR-101', 'MR-103', 'MR-106']],
  ['priority=medium', ['MR-104', 'MR-105']],
  ['priority=low', ['MR-102']],
  ['priority=high&status=open', ['MR-101']],
  ['status=closed&priority=low', []],
]) {
  test(`${query} returns the matching requests`, async () => {
    const result = await get(`/maintenance-requests?${query}`);
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.map(row => row.id), expected);
  });
}

for (const query of ['priority=urgent', 'priority=', 'priority=HIGH', 'priority=high&priority=low']) {
  test(`${query} explains which priorities are allowed`, async () => {
    const result = await get(`/maintenance-requests?${query}`);
    assert.equal(result.status, 400);
    assert.deepEqual(result.body, { error: 'Invalid priority', allowed: ['low', 'medium', 'high'] });
  });
}
