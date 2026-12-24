import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TaskService } from '../services/taskRouter/TaskService.js';

async function createdBody(options) {
  let body;
  const sdk = { validateParams: () => {} };
  sdk[Symbol.for('unbound.sdk.request')] = async (endpoint, method, params) => {
    body = params.body;
    return { id: 'task-1' };
  };
  await new TaskService(sdk).create(options);
  return body;
}

test('TaskService.create sends direction', async () => {
  const body = await createdBody({
    type: 'sms',
    queueId: 'q1',
    direction: 'inbound',
  });
  assert.deepEqual(body, { type: 'sms', queueId: 'q1', direction: 'inbound' });
});

test('TaskService.create leaves direction out when it is not given', async () => {
  const body = await createdBody({ type: 'sms', queueId: 'q1' });
  assert.deepEqual(body, { type: 'sms', queueId: 'q1' });
});

test('TaskService.create sends the numbers and the closed-queue hop', async () => {
  const body = await createdBody({
    type: 'sms',
    queueId: 'q1',
    from: '+13175550100',
    to: '+13175550199',
    queueClosedHop: 2,
  });
  assert.deepEqual(body, {
    type: 'sms',
    queueId: 'q1',
    from: '+13175550100',
    to: '+13175550199',
    queueClosedHop: 2,
  });
});
