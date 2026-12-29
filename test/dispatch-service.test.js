import test from 'node:test';
import assert from 'node:assert/strict';
import { DispatchService } from '../services/dispatch.js';
import UnboundSDK from '../index.js';

function fake() {
  const calls = [];
  const sdk = { validateParams() {} };
  sdk[Symbol.for('unbound.sdk.request')] = async (...args) => {
    calls.push(args.slice(0, 3));
    return {};
  };
  return { dispatch: new DispatchService(sdk), calls };
}

test('sdk.dispatch calls the on-call message routes', async () => {
  const { dispatch, calls } = fake();
  const message = { taskId: 't1', scheduleId: 's1', urgency: 'urgent', text: 'Hi' };
  await dispatch.preview(message);
  await dispatch.send({ ...message, key: 'k1' });
  await dispatch.list({ taskId: 't1' });
  await dispatch.get('d1');
  await dispatch.stop('d1', { reason: 'Fixed' });
  await dispatch.accept('d1', { personType: 'contact', personId: 'c1' });
  await dispatch.update('d1', { text: 'More', key: 'u1' });
  await dispatch.retry('d1');
  await dispatch.send({ taskId: 't1', script: { sessionId: 'ws1', stepId: 'm1' } });
  await dispatch.notice({ taskId: 't1' });
  await dispatch.confirmSameCaller({ taskId: 't1' });
  assert.deepEqual(
    calls.map(([path, method, params]) => [method, path, params?.body || params?.query]),
    [
      ['POST', '/dispatch/preview', { ...message, typeKey: undefined }],
      [
        'POST',
        '/dispatch',
        { ...message, typeKey: undefined, key: 'k1', script: undefined },
      ],
      ['GET', '/dispatch', { taskId: 't1' }],
      ['GET', '/dispatch/d1', undefined],
      ['POST', '/dispatch/d1/stop', { reason: 'Fixed' }],
      ['POST', '/dispatch/d1/accept', { personType: 'contact', personId: 'c1' }],
      ['POST', '/dispatch/d1/update', { text: 'More', key: 'u1' }],
      ['POST', '/dispatch/d1/retry', {}],
      [
        'POST',
        '/dispatch',
        {
          taskId: 't1',
          scheduleId: undefined,
          urgency: undefined,
          typeKey: undefined,
          text: undefined,
          key: undefined,
          script: { sessionId: 'ws1', stepId: 'm1' },
        },
      ],
      ['GET', '/dispatch/notice', { taskId: 't1' }],
      ['POST', '/dispatch/notice/checked', { taskId: 't1' }],
    ],
  );
});

test('sdk.dispatch is on the sdk and checks what it needs', async () => {
  const sdk = new UnboundSDK({ namespace: 'x' });
  assert.ok(sdk.dispatch instanceof DispatchService);
  await assert.rejects(() => sdk.dispatch.send({ taskId: 't1' }));
  await assert.rejects(() => sdk.dispatch.get());
  await assert.rejects(() => sdk.dispatch.notice());
  await assert.rejects(() => sdk.dispatch.confirmSameCaller({}));
});

test('sdk.dispatch.done records Done for the person who accepted', async () => {
  const { dispatch, calls } = fake();
  const filled = { outcome: 'Fixed', note: 'Valve replaced', answers: { q_a: 'No' } };
  await dispatch.done('d1', filled);
  assert.deepEqual(
    calls.map(([path, method, params]) => [method, path, params.body]),
    [['POST', '/dispatch/d1/done', filled]],
  );
});

test('sdk.dispatch sends the message type with the check and with the message', async () => {
  const { dispatch, calls } = fake();
  await dispatch.preview({ taskId: 't1', typeKey: 'heat' });
  await dispatch.send({ taskId: 't1', scheduleId: 's1', typeKey: 'heat', key: 'k1' });
  assert.deepEqual(
    calls.map(([path, , params]) => [path, params.body.typeKey]),
    [
      ['/dispatch/preview', 'heat'],
      ['/dispatch', 'heat'],
    ],
  );
});

test('sdk.dispatch.listOpen reads the open messages of the account', async () => {
  const { dispatch, calls } = fake();
  await dispatch.listOpen();
  assert.deepEqual(calls, [['/dispatch/open', 'GET', {}]]);
});
