import test from 'node:test';
import assert from 'node:assert/strict';
import { queueQuery } from '../public/controls.mjs';

test('All sends an unfiltered query', () => {
  assert.equal(queueQuery('').size, 0);
});

test('each individual status sends exactly one status to the queue', () => {
  for (const status of ['open', 'in-progress', 'closed']) {
    assert.deepEqual([...queueQuery(status)], [['status', status]]);
  }
});
