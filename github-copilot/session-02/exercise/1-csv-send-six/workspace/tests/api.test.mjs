import assert from 'node:assert/strict';
import { test } from 'node:test';
import { testClient } from './http-fixture.mjs';

const get = testClient();

test('the existing list returns all six requests in their original order', async () => {
  const result = await get('/maintenance-requests');
  assert.equal(result.status, 200);
  assert.deepEqual(result.body.map(row => row.id),
    ['MR-101', 'MR-102', 'MR-103', 'MR-104', 'MR-105', 'MR-106']);
});

test('an unknown route returns 404', async () => {
  const result = await get('/missing');
  assert.equal(result.status, 404);
});
