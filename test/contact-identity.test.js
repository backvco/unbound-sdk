import test from 'node:test';
import assert from 'node:assert/strict';
import { WebchatIdentityService } from '../services/webchatIdentity.js';
import { ContactChangesService } from '../services/contactChanges.js';

const fakeSdk = () => {
  const calls = [];
  return {
    calls,
    validateParams: () => {},
    [Symbol.for('unbound.sdk.request')]: async (path, method, params) => {
      calls.push([method, path, params?.body]);
      return {};
    },
  };
};

test('identity and contact change calls reach the right routes', async () => {
  const sdk = fakeSdk();
  const identity = new WebchatIdentityService(sdk);
  const changes = new ContactChangesService(sdk);
  await identity.sendCode('c1');
  await identity.confirm('c1', { note: 'called back' });
  await identity.changeChannel('c1', { type: 'phone', address: '+1' });
  await changes.list({ objectName: 'people', recordId: 'p1' });
  await changes.resolve('s1', { action: 'add' });
  assert.deepEqual(
    sdk.calls.map(([method, path]) => `${method} ${path}`),
    [
      'POST /webchat/widgets/conversations/c1/identity/code',
      'POST /webchat/widgets/conversations/c1/identity/confirm',
      'POST /webchat/widgets/conversations/c1/identity/channel',
      'GET /object/contactChanges/people/p1',
      'POST /object/contactChanges/s1/resolve',
    ],
  );
  assert.equal(sdk.calls[2][2].makePrimary, false);
});
