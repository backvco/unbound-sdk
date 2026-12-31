import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TaskService } from '../services/taskRouter/TaskService.js';

async function take(options) {
  const calls = [];
  const fakeSdk = { validateParams: () => {} };
  fakeSdk[Symbol.for('unbound.sdk.request')] = async (...args) => {
    calls.push(args);
    return {};
  };
  await new TaskService(fakeSdk).take(options);
  return calls[0];
}

test('take sends the keep-the-agent choice in the request body', async () => {
  const [endpoint, method, params] = await take({
    taskId: 'task-1',
    keepAgent: true,
  });
  assert.equal(endpoint, '/taskRouter/tasks/task-1/take');
  assert.equal(method, 'POST');
  assert.deepEqual(params, { body: { keepAgent: true } });
});

test('take without a choice releases the agent', async () => {
  const [, , params] = await take({ taskId: 'task-1' });
  assert.deepEqual(params, { body: { keepAgent: false } });
});
