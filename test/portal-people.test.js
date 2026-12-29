import test from 'node:test';
import assert from 'node:assert/strict';
import SDK from '../index.js';

function sdkWithCalls(token) {
  const calls = [];
  const sdk = new SDK({ namespace: 'acme', token });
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

test('serviceProfiles.portal: invite and resend carry the portal only when chosen', async () => {
  const { sdk, calls } = sdkWithCalls();
  const { portal } = sdk.serviceProfiles;
  await portal.listMembers('363a');
  await portal.invite('363a', { peopleId: 'sam', role: 'viewer' });
  await portal.invite('363a', { peopleId: 'sam', role: 'viewer', portalId: 'p2' });
  await portal.resend('363a', 'sam');
  await portal.resend('363a', 'sam', { portalId: 'p2' });
  await portal.remove('363a', 'sam');
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.body]),
    [
      ['GET', '/serviceProfiles/363a/portal-people', undefined],
      ['POST', '/serviceProfiles/363a/portal-people', { peopleId: 'sam', role: 'viewer' }],
      ['POST', '/serviceProfiles/363a/portal-people', { peopleId: 'sam', role: 'viewer', portalId: 'p2' }],
      ['POST', '/serviceProfiles/363a/portal-people/sam/resend', {}],
      ['POST', '/serviceProfiles/363a/portal-people/sam/resend', { portalId: 'p2' }],
      ['DELETE', '/serviceProfiles/363a/portal-people/sam', undefined],
    ],
  );
  await assert.rejects(portal.invite('363a', { role: 'viewer' }), /peopleId/);
});

test('portalClients and portalAuth forward headers without changing the caller\'s', async () => {
  const { sdk, calls } = sdkWithCalls('visitor-token');
  const headers = { 'x-forwarded-host': 'c.example.com' };
  await sdk.portalClients.list({ headers });
  await sdk.portalClients.list();
  await sdk.portalClients.home('363a/../x', { headers });
  await sdk.portalAuth.refresh({ deviceToken: 'd1', headers });
  await sdk.portalAuth.activity({ headers });
  await sdk.portalAuth.logout({ deviceToken: 'd1', headers });
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.body]),
    [
      ['GET', '/portal-clients', undefined],
      ['GET', '/portal-clients', undefined],
      ['GET', '/portal-clients/363a%2F..%2Fx/home', undefined],
      ['POST', '/portal-auth/refresh', { deviceToken: 'd1' }],
      ['POST', '/portal-auth/activity', undefined],
      ['POST', '/portal-auth/logout', { deviceToken: 'd1' }],
    ],
  );
  assert.equal(calls[0].headers['x-forwarded-host'], 'c.example.com');
  assert.equal(calls[0].headers.Authorization, 'Bearer visitor-token');
  assert.deepEqual(headers, { 'x-forwarded-host': 'c.example.com' });
  await assert.rejects(sdk.portalAuth.refresh({}), /deviceToken/);
});

test('who is on call and their access: the ones to add go in the address', async () => {
  const { sdk, calls } = sdkWithCalls();
  const { portal } = sdk.serviceProfiles;
  await portal.listOnCallAccess('363a');
  await portal.listOnCallAccess('363a', { peopleIds: [] });
  await portal.listOnCallAccess('363a', { peopleIds: ['a', 'b'] });
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.query]),
    [
      ['GET', '/serviceProfiles/363a/portal-people/on-call', undefined],
      ['GET', '/serviceProfiles/363a/portal-people/on-call', undefined],
      ['GET', '/serviceProfiles/363a/portal-people/on-call', { peopleIds: 'a,b' }],
    ],
  );
  await assert.rejects(portal.listOnCallAccess());
});
