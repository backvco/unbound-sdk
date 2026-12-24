import test from 'node:test';
import assert from 'node:assert/strict';
import { WorkflowSessionsService } from '../services/workflows.js';

test('sessions.update goes over HTTP only when asked', async () => {
  const sent = [];
  const sdk = { validateParams() {} };
  sdk[Symbol.for('unbound.sdk.request')] = async (...args) => sent.push(args);
  const sessions = new WorkflowSessionsService(sdk);
  await sessions.update('s1', { scriptAction: 'submit' });
  await sessions.update('s1', { scriptAction: 'submit' }, { httpOnly: true });
  assert.deepEqual(sent.map(([, , , http]) => http), [false, true]);
  assert.deepEqual(sent[0][2], { body: { scriptAction: 'submit' } });
});
