import test from 'node:test';
import assert from 'node:assert/strict';
import UnboundSDK, {
  CalendarService,
  DispatchService,
  PortalClientsService,
} from '../index.js';

const { validateParams } = new UnboundSDK({ namespace: 'x' });

function fake() {
  const calls = [];
  const sdk = {
    validateParams: (params, rules) =>
      validateParams.call(sdk, params, rules),
    [Symbol.for('unbound.sdk.request')]: async (path, method, params) => {
      calls.push([method, path, params?.body, params?.headers]);
      return {};
    },
  };
  sdk.portalClients = new PortalClientsService(sdk);
  sdk.calendar = new CalendarService(sdk);
  sdk.dispatch = new DispatchService(sdk);
  return { sdk, calls };
}

test('sdk.portalClients.onCall calls the routes of the On-call area', async () => {
  const { sdk, calls } = fake();
  const { onCall } = sdk.portalClients;
  const headers = { 'x-forwarded-host': 'help.example.com' };
  await onCall.openLink('t', { headers });
  await onCall.askCode('t');
  await onCall.enterCode({ token: 't', code: '1' });
  await onCall.messages();
  await onCall.message('a/b');
  await onCall.open('d1');
  await onCall.answer('d1', { answer: 'question', text: 'Why?', key: 'k' });
  await onCall.shifts({ headers });
  await onCall.peopleToAsk('s1');
  await onCall.askForCover('s1', { startAt: 'x', endAt: 'y', headers });
  await onCall.acceptCover('r1');
  await onCall.declineCover('r1');
  await onCall.cancelCover('r1');
  await onCall.socketToken();
  const base = '/portal-clients/on-call';
  assert.deepEqual(calls, [
    ['POST', `${base}/link`, { token: 't' }, headers],
    ['POST', `${base}/link/code`, { token: 't' }, {}],
    ['POST', `${base}/link/check`, { token: 't', code: '1' }, {}],
    ['GET', `${base}/messages`, undefined, {}],
    ['GET', `${base}/messages/a%2Fb`, undefined, {}],
    ['POST', `${base}/messages/d1/open`, {}, {}],
    [
      'POST',
      `${base}/messages/d1/answer`,
      {
        answer: 'question',
        choice: undefined,
        text: 'Why?',
        key: 'k',
        outcome: undefined,
        note: undefined,
        answers: undefined,
      },
      {},
    ],
    ['GET', `${base}/shifts`, undefined, headers],
    ['GET', `${base}/roles/s1/people`, undefined, {}],
    ['POST', `${base}/roles/s1/requests`, { startAt: 'x', endAt: 'y' }, headers],
    ['POST', `${base}/requests/r1/accept`, {}, {}],
    ['POST', `${base}/requests/r1/decline`, {}, {}],
    ['DELETE', `${base}/requests/r1`, undefined, {}],
    ['POST', `${base}/socket-token`, {}, {}],
  ]);
  await assert.rejects(() => onCall.message());
});

test('sdk.calendar: own on-call messages', async () => {
  const { sdk, calls } = fake();
  const { calendar } = sdk;
  await calendar.listOnCallMessages();
  await calendar.openOnCallMessageLink('t');
  await calendar.getOnCallMessage('d1');
  await calendar.openOnCallMessage('d1');
  await calendar.answerOnCallMessage('d1', { answer: 'accept' });
  await sdk.dispatch.update('d1', { text: 'x', key: 'k', answerTo: 'q' });
  const sentAt = calls.length;
  // To the office: no on-call role is named. "Send now" for one that waits.
  await sdk.dispatch.send({ taskId: 't1', urgency: 'routine', key: 'k2' });
  await sdk.dispatch.sendNow('d1');
  assert.deepEqual(
    calls.splice(sentAt).map(([method, path]) => [method, path]),
    [
      ['POST', '/dispatch'],
      ['POST', '/dispatch/d1/send-now'],
    ],
  );
  await assert.rejects(() => sdk.dispatch.sendNow());
  assert.deepEqual(
    calls.map(([method, path]) => [method, path]),
    [
      ['GET', '/calendar/onCall/messages'],
      ['POST', '/calendar/onCall/messages/link'],
      ['GET', '/calendar/onCall/messages/d1'],
      ['POST', '/calendar/onCall/messages/d1/open'],
      ['POST', '/calendar/onCall/messages/d1/answer'],
      ['POST', '/dispatch/d1/update'],
    ],
  );
  assert.equal(calls.at(-1)[2].answerTo, 'q');
  await assert.rejects(() => calendar.getOnCallMessage());
});

test('Done carries what was filled in, in the portal and in Unbound', async () => {
  const { sdk, calls } = fake();
  const filled = { outcome: 'Fixed', note: 'Ok', answers: { q_a: ['a', 'b'] } };
  await sdk.portalClients.onCall.answer('d1', { answer: 'done', ...filled });
  await sdk.calendar.answerOnCallMessage('d1', { answer: 'done', ...filled });
  for (const [, , body] of calls) {
    assert.deepEqual(JSON.parse(JSON.stringify(body)), {
      answer: 'done',
      ...filled,
    });
  }
  assert.equal(calls.length, 2);
});

test('how I am reached, in the portal', async () => {
  const { sdk, calls } = fake();
  const { onCall } = sdk.portalClients;
  const headers = { a: 'b' };
  const wanted = { type: 'phone', address: '+1', uses: ['call'] };
  await onCall.reach({ headers });
  await onCall.saveReach({ choices: { call: { id: 'x' } }, headers });
  await onCall.askReachCode({ ...wanted, headers });
  await onCall.confirmReach({ ...wanted, code: '2', headers });
  await onCall.sendReachTest({ way: 'email', headers });
  await onCall.agreeToTexts({ id: 'x', headers });
  const path = '/portal-clients/on-call/reach';
  assert.deepEqual(
    calls.map((call) => call.slice(0, 3)),
    [
      ['GET', path, undefined],
      ['PUT', path, { choices: { call: { id: 'x' } } }],
      ['POST', `${path}/code`, wanted],
      ['POST', `${path}/confirm`, { ...wanted, code: '2' }],
      ['POST', `${path}/test`, { way: 'email' }],
      ['POST', `${path}/agree`, { id: 'x' }],
    ],
  );
  assert.ok(calls.every(([, , , sent]) => sent.a === 'b'));
});
