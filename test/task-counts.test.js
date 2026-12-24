import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taskWorkspaceMethods } from '../services/taskRouter/TaskWorkspaceMethods.js';

function counts(options) {
  const calls = [];
  const sdk = { validateParams: () => {} };
  sdk[Symbol.for('unbound.sdk.request')] = async (endpoint, method, params) => {
    calls.push({ endpoint, method, params });
    return { counts: {} };
  };
  return taskWorkspaceMethods.counts.call({ sdk }, options).then(() => calls[0]);
}

test('counts sends the task type only when asked for', async () => {
  const one = await counts({ statuses: ['pending'], type: 'other' });
  assert.equal(one.endpoint, '/taskRouter/tasks/counts');
  assert.deepEqual(one.params.query, { statuses: 'pending', type: 'other' });
  const all = await counts({ statuses: ['parked', 'pending'], mine: true });
  assert.deepEqual(all.params.query, {
    statuses: 'parked,pending',
    mine: true,
  });
});
