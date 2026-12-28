import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { TaskService } from '../services/taskRouter/TaskService.js';

function buildFakeSdk() {
  const calls = [];
  const fakeSdk = { validateParams: () => {} };
  fakeSdk[Symbol.for('unbound.sdk.request')] = async (
    endpoint,
    method,
    params,
  ) => {
    calls.push({ endpoint, method, params });
    return { taskId: 'task-1', status: 'completed' };
  };
  return { fakeSdk, calls };
}

describe('TaskService.complete', () => {
  test('sends confirmOnCallClose only when it is true', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const service = new TaskService(fakeSdk);
    await service.complete({ taskId: 'task-1' });
    await service.complete({ taskId: 'task-1', confirmOnCallClose: true });
    await service.complete({ taskId: 'task-1', confirmOnCallClose: false });
    assert.equal(calls[0].endpoint, '/taskRouter/tasks/complete');
    assert.equal(calls[0].method, 'PUT');
    assert.deepEqual(calls[0].params.body, { taskId: 'task-1' });
    assert.deepEqual(calls[1].params.body, {
      taskId: 'task-1',
      confirmOnCallClose: true,
    });
    assert.deepEqual(calls[2].params.body, { taskId: 'task-1' });
  });

  test('says that it can ask about a message that was not sent', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const service = new TaskService(fakeSdk);
    const scriptOnScreen = {
      sessionId: 's1',
      pageId: 'p1',
      variables: { q1: 'yes' },
      typed: ['q1'],
    };
    await service.complete({
      taskId: 'task-1',
      asksNotSent: true,
      scriptOnScreen,
    });
    await service.complete({
      taskId: 'task-1',
      asksNotSent: true,
      scriptOnScreen: null,
    });
    await service.complete({ taskId: 'task-1', scriptOnScreen });
    assert.deepEqual(calls[0].params.body, {
      taskId: 'task-1',
      asksNotSent: true,
      scriptOnScreen,
    });
    assert.deepEqual(calls[1].params.body, {
      taskId: 'task-1',
      asksNotSent: true,
    });
    assert.deepEqual(calls[2].params.body, { taskId: 'task-1' });
  });
});
