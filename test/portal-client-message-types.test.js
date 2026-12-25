import test from 'node:test';
import assert from 'node:assert/strict';
import SDK from '../index.js';

function sdkWithCalls() {
  const calls = [];
  const sdk = new SDK({ namespace: 'acme', token: 'visitor-token' });
  sdk.addTransport({
    name: 'test',
    isAvailable: async () => true,
    getPriority: () => 1,
    request: async (endpoint, method, params) => {
      calls.push({ endpoint, method, ...params });
      return { ok: true, status: 200, headers: {}, body: {} };
    },
  });
  return { sdk, calls };
}

test('message types of a client: paths, methods and only the known fields', async () => {
  const { sdk, calls } = sdkWithCalls();
  const { messageTypes } = sdk.portalClients;
  const type = { name: 'No heat', urgency: 'urgent', responses: [] };
  await messageTypes.list('363a');
  await messageTypes.create('363a', { ...type, allowExtraVars: true, ownPlan: {} });
  await messageTypes.create('363a', { copyOfId: 't9' });
  await messageTypes.update('363a', 't1', { ...type, serviceProfileId: 'x' });
  await messageTypes.disable('363a', '../t1');
  await messageTypes.enable('363a', 't1');
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.body]),
    [
      ['GET', '/portal-clients/363a/message-types', undefined],
      ['POST', '/portal-clients/363a/message-types', type],
      ['POST', '/portal-clients/363a/message-types', { copyOfId: 't9' }],
      ['PUT', '/portal-clients/363a/message-types/t1', type],
      ['POST', '/portal-clients/363a/message-types/..%2Ft1/disable', undefined],
      ['POST', '/portal-clients/363a/message-types/t1/enable', undefined],
    ],
  );
  await assert.rejects(messageTypes.update('363a'), /typeId/);
  await assert.rejects(messageTypes.list(), /clientId/);
});
