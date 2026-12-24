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

test('people of a client: how one is reached, and a phone in the invite', async () => {
  const { sdk, calls } = sdkWithCalls();
  const { people } = sdk.portalClients;
  const nora = { firstName: 'N', lastName: 'N', email: 'n@x.example', role: 'oncall', phone: '+1' };
  const choices = { call: { address: '+1' } };
  await people.invite('363a', nora);
  await people.getReach('363a', 'm1');
  await people.saveReach('363a', 'm1', { choices, x: 1 });
  await people.saveEmail('363a', 'm1', { email: 'n@x.example', x: 1 });
  const path = '/portal-clients/363a/people';
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.body]),
    [
      ['POST', path, nora],
      ['GET', `${path}/m1/reach`, undefined],
      ['PUT', `${path}/m1/reach`, { choices }],
      ['PUT', `${path}/m1/email`, { email: 'n@x.example' }],
    ],
  );
  await assert.rejects(people.getReach('363a'), /memberId/);
  await assert.rejects(people.saveEmail('363a', 'm1'), /email/);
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

test('on-call schedule of a client: every route, and only the known fields', async () => {
  const { sdk, calls } = sdkWithCalls();
  const { schedule } = sdk.portalClients;
  const headers = { 'x-forwarded-host': 'c.example.com' };
  const rotation = { pattern: 'weekly', members: [] };
  const change = {
    version: 3,
    person: { type: 'contact', id: 'p1' },
    startAt: '2027-01-01T08:00:00Z',
    endAt: '2027-01-02T08:00:00Z',
    level: 'first',
    replace: true,
  };
  const options = { headers };
  await schedule.list('363a', options);
  await schedule.get('363a', 's/1', options);
  await schedule.findPeople('363a', 's1', { search: 'an' }, options);
  await schedule.preview('363a', 's1', { rotation, version: 9 }, options);
  await schedule.saveTurns('363a', 's1', { version: 3, rotation, name: 'x' }, options);
  await schedule.addChange('363a', 's1', { ...change, note: 'x', id: 'y' }, options);
  await schedule.removeChange('363a', 's1', 'c1', { version: 4 }, options);
  await schedule.approveCover('363a', 's1', 'r1', options);
  await schedule.stopCover('363a', 's1', 'r1', options);
  const base = '/portal-clients/363a/on-call';
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.body ?? c.query]),
    [
      ['GET', base, undefined],
      ['GET', `${base}/s%2F1`, undefined],
      ['GET', `${base}/s1/people`, { search: 'an' }],
      ['POST', `${base}/s1/preview`, { rotation, startAt: undefined }],
      ['PATCH', `${base}/s1`, { version: 3, rotation, startAt: undefined }],
      ['POST', `${base}/s1/shifts`, { ...change, note: 'x' }],
      ['DELETE', `${base}/s1/shifts/c1`, { version: 4 }],
      ['POST', `${base}/s1/requests/r1/approve`, undefined],
      ['DELETE', `${base}/s1/requests/r1`, undefined],
    ],
  );
  assert.ok(calls.every((c) => c.headers['x-forwarded-host'] === 'c.example.com'));
  await assert.rejects(schedule.get('363a'), /scheduleId/);
});

test('messages of a client: the list in pages and one message', async () => {
  const { sdk, calls } = sdkWithCalls();
  const { messages } = sdk.portalClients;
  const headers = { 'x-forwarded-host': 'c.example.com' };
  await messages.list('363a', { headers });
  await messages.list('363a', { cursor: 'abc', limit: 10, headers });
  await messages.get('363a', '../d1', { headers });
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.query]),
    [
      ['GET', '/portal-clients/363a/messages', undefined],
      ['GET', '/portal-clients/363a/messages', { cursor: 'abc', limit: 10 }],
      ['GET', '/portal-clients/363a/messages/..%2Fd1', undefined],
    ],
  );
  assert.ok(calls.every((c) => c.headers['x-forwarded-host'] === 'c.example.com'));
  await assert.rejects(messages.get('363a'), /id/);
  await assert.rejects(messages.list(), /clientId/);
});

test('script and greeting of a client: paths, methods and only the known fields', async () => {
  const { sdk, calls } = sdkWithCalls();
  const { script, greeting } = sdk.portalClients;
  const base = { versionId: 'v1', rev: 2 };
  const headers = { 'x-forwarded-host': 'p' };
  await script.get('363a', { headers });
  await script.save('363a', { base, script: { questions: [] }, other: 1 });
  await script.ask('363a', { base, reviewNote: 'Soon' });
  await script.ask('363a', { base });
  await greeting.get('363a');
  await greeting.ask('363a', { version: 'm', greeting: 'Hi', other: 1 });
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.body]),
    [
      ['GET', '/portal-clients/363a/script', undefined],
      ['PUT', '/portal-clients/363a/script', { base, script: { questions: [] } }],
      ['POST', '/portal-clients/363a/script/ask', { base, reviewNote: 'Soon' }],
      ['POST', '/portal-clients/363a/script/ask', { base }],
      ['GET', '/portal-clients/363a/greeting', undefined],
      ['POST', '/portal-clients/363a/greeting/ask', { version: 'm', greeting: 'Hi' }],
    ],
  );
  assert.equal(calls[0].headers['x-forwarded-host'], 'p');
  await assert.rejects(script.save('363a', { base }));
  await assert.rejects(script.ask('363a', {}));
  await assert.rejects(greeting.ask('363a', { greeting: 'Hi' }));
});

test('sending a draft back needs the version and a reason', async () => {
  const { sdk, calls } = sdkWithCalls();
  const base = { versionId: 'v1', rev: 2 };
  const reviewReason = 'Too long';
  await sdk.scripts.sendBack('w1', { base, reviewReason });
  await sdk.serviceProfiles.portal.sendBackGreeting('363a', { version: 'm', reviewReason });
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.body]),
    [
      ['POST', '/scripts/w1/sendBack', { base, reviewReason }],
      ['POST', '/serviceProfiles/363a/greeting/sendBack', { version: 'm', reviewReason }],
    ],
  );
  await assert.rejects(sdk.scripts.sendBack('w1', { base }));
  await assert.rejects(sdk.serviceProfiles.portal.sendBackGreeting('363a', { version: 'm' }));
});

test('publishing: by the client, and by staff with who is told', async () => {
  const { sdk, calls } = sdkWithCalls();
  const { script, greeting } = sdk.portalClients;
  const { portal } = sdk.serviceProfiles;
  const base = { versionId: 'v1', rev: 2 };
  await script.publish('363a', { base, reviewNote: 'Soon', other: 1 });
  await greeting.publish('363a', { version: 'm', greeting: 'Hi' });
  await sdk.scripts.publish('w1', base);
  await sdk.scripts.publish('w1', base, { reviewNote: 'Ok', tell: [] });
  await sdk.scripts.sendBack('w1', { base, reviewReason: 'No', tell: ['m1'] });
  await portal.publishGreeting('363a', { version: 'm', tell: ['m1'] });
  await portal.sendBackGreeting('363a', { version: 'm', reviewReason: 'No', tell: [] });
  assert.deepEqual(
    calls.map((c) => [c.method, c.endpoint, c.body]),
    [
      ['POST', '/portal-clients/363a/script/publish', { base, reviewNote: 'Soon' }],
      ['POST', '/portal-clients/363a/greeting/publish', { version: 'm', greeting: 'Hi' }],
      ['POST', '/scripts/w1/publish', { base }],
      ['POST', '/scripts/w1/publish', { base, reviewNote: 'Ok', tell: [] }],
      ['POST', '/scripts/w1/sendBack', { base, reviewReason: 'No', tell: ['m1'] }],
      ['POST', '/serviceProfiles/363a/greeting/publish', { version: 'm', tell: ['m1'] }],
      ['POST', '/serviceProfiles/363a/greeting/sendBack', { version: 'm', reviewReason: 'No', tell: [] }],
    ],
  );
  await assert.rejects(script.publish('363a', {}));
  await assert.rejects(greeting.publish('363a', { version: 'm' }));
  await assert.rejects(portal.publishGreeting('363a', {}));
});
