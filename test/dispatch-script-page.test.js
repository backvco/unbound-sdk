import test from 'node:test';
import assert from 'node:assert/strict';
import { DispatchService } from '../services/dispatch.js';
import { BaseSDK } from '../base.js';

const page = { sessionId: 'ws1', pageId: 'm0', item: 'q_msg', variables: { q: 'x' } };

test('a message from a script page goes over HTTP and outlives the tab', async () => {
  const calls = [];
  const sdk = { validateParams() {} };
  sdk[Symbol.for('unbound.sdk.request')] = async (...args) => calls.push(args);
  const dispatch = new DispatchService(sdk);
  await dispatch.preview({ taskId: 't1', script: page });
  await dispatch.send({ taskId: 't1', script: page });
  await dispatch.send({ taskId: 't1', script: { sessionId: 'ws1', stepId: 'm1' } });
  const [preview, fromPage, fromStep] = calls;
  assert.deepEqual(preview[2].body.script, page);
  assert.deepEqual(fromPage[2].body.script, page);
  assert.equal(fromPage[2].keepalive, true);
  assert.equal(fromPage[3], true);
  assert.equal(fromStep[2].keepalive, undefined);
  assert.equal(fromStep[3], false);
});

test('keepalive is a browser thing, and only for what the browser takes', async (t) => {
  const sent = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    sent.push(options.keepalive);
    return new Response('{}', {
      headers: { 'content-type': 'application/json' },
    });
  });
  const sdk = new BaseSDK({ namespace: 'ns', token: 'x' });
  const run = (environment, params) => {
    sdk.environment = environment;
    return sdk._httpRequest('/x', 'POST', params);
  };
  await run('browser', { body: { a: 1 }, keepalive: true });
  await run('browser', { body: { a: 1 } });
  await run('browser', { body: { a: 'é'.repeat(40000) }, keepalive: true });
  await run('node', { body: { a: 1 }, keepalive: true });
  assert.deepEqual(sent, [true, undefined, undefined, undefined]);
});
