import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { RecentsService } from '../services/recents.js';

function buildFakeSdk() {
  const calls = [];
  const fakeSdk = {
    validateParams: () => {},
  };
  fakeSdk[Symbol.for('unbound.sdk.request')] = async (
    endpoint,
    method,
    params,
  ) => {
    calls.push({ endpoint, method, params });
    return { ok: true };
  };
  return { fakeSdk, calls };
}

describe('RecentsService.earlierContact', () => {
  test('GETs /recents/earlierContact with taskId', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new RecentsService(fakeSdk).earlierContact({ taskId: 't1' });
    assert.equal(calls[0].endpoint, '/recents/earlierContact');
    assert.equal(calls[0].method, 'GET');
    assert.deepEqual(calls[0].params.query, { taskId: 't1' });
  });

  test('GETs /recents/earlierContact with cdrId', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new RecentsService(fakeSdk).earlierContact({ cdrId: 'c1' });
    assert.deepEqual(calls[0].params.query, { cdrId: 'c1' });
  });

  test('throws without taskId or cdrId', async () => {
    const { fakeSdk } = buildFakeSdk();
    await assert.rejects(
      () => new RecentsService(fakeSdk).earlierContact({}),
      /taskId or cdrId/,
    );
  });
});
