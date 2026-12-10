import assert from 'node:assert/strict';
import test from 'node:test';
import { uploadStatus } from '../public/upload-status.mjs';

test('a newly saved photo can be closed', () => {
  assert.deepEqual(uploadStatus(201), {
    state: 'saved',
    message: 'Photo saved. You can close this screen.',
  });
});

test('a service error keeps the screen open', () => {
  assert.equal(uploadStatus(503).state, 'error');
});
