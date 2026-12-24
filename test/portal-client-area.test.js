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

test('people of a client: paths, methods and only the known fields', async () => {
  const { sdk, calls } = sdkWithCalls();
  const { people } = sdk.portalClients;
  const nora = { firstName: 'Nora', lastName: 'New', email: 'n@x.example', role: 'viewer' };
  await people.list('363a');
  await people.invite('363a', { ...nora, portalId: 'other' });
  await people.resend('363a', 'm1');
  await people.changeRole('363a', 'm1', { role: 'manager', status: 'x' });
  await people.remove('363a', '../m1');
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.body]),
    [
      ['GET', '/portal-clients/363a/people', undefined],
      ['POST', '/portal-clients/363a/people', nora],
      ['POST', '/portal-clients/363a/people/m1/resend', undefined],
      ['PATCH', '/portal-clients/363a/people/m1', { role: 'manager' }],
      ['DELETE', '/portal-clients/363a/people/..%2Fm1', undefined],
    ],
  );
  await assert.rejects(people.remove('363a'), /memberId/);
  await assert.rejects(people.invite('363a', { email: 'n@x.example' }), /role|Name/);
});

test('hours of a client, and the headers of the visitor', async () => {
  const { sdk, calls } = sdkWithCalls();
  const { hours, people } = sdk.portalClients;
  const headers = { 'x-forwarded-host': 'c.example.com' };
  const body = { version: 'v1', windows: [], closures: [] };
  await hours.get('363a', { headers });
  await hours.save('363a', body, { headers });
  await people.list('363a', { headers });
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.body]),
    [
      ['GET', '/portal-clients/363a/hours', undefined],
      ['PUT', '/portal-clients/363a/hours', body],
      ['GET', '/portal-clients/363a/people', undefined],
    ],
  );
  assert.ok(calls.every((c) => c.headers['x-forwarded-host'] === 'c.example.com'));
  assert.deepEqual(headers, { 'x-forwarded-host': 'c.example.com' });
  await assert.rejects(hours.save('363a', { version: 'v1', windows: [] }), /closures/);
});
