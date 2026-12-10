import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { listRequests } from './app/filters.mjs';
import { queueQuery } from './app/public/controls.mjs';

const jobs = JSON.parse(readFileSync(new URL('./app/requests.json', import.meta.url), 'utf8'));

test('the controls request only the open, high-priority job for handover', () => {
  const response = listRequests(jobs, queueQuery('open', 'high'));
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.map(job => job.id), ['MR-101']);
});
