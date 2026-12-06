import test from 'node:test';
import assert from 'node:assert/strict';
import { queueQuery, readHandover } from '../public/controls.mjs';

test('priority works by itself when All statuses is selected', () => {
  assert.deepEqual([...queueQuery('', 'high')], [['priority', 'high']]);
});

test('selecting a priority preserves the active status', () => {
  assert.deepEqual(Object.fromEntries(queueQuery('open', 'high')), { status: 'open', priority: 'high' });
});

test('clearing priority keeps status, and clearing both requests the original queue', () => {
  assert.deepEqual([...queueQuery('closed', '')], [['status', 'closed']]);
  assert.equal(queueQuery('', '').size, 0);
});

test('a receiving shift can reconstruct both selected controls from the address', () => {
  const address = queueQuery('open', 'high').toString();
  assert.deepEqual(readHandover(new URLSearchParams(address)), { status: 'open', priority: 'high' });
});

test('a stale or ambiguous choice clears independently of the valid choice', () => {
  for (const query of ['status=open&priority=urgent', 'status=open&priority=low&priority=high']) {
    assert.deepEqual(readHandover(new URLSearchParams(query)), { status: 'open', priority: '' });
  }
  assert.deepEqual(readHandover(new URLSearchParams('status=retired&priority=high')), { status: '', priority: 'high' });
});
