import test from 'node:test';
import assert from 'node:assert/strict';
import { ServiceProfilesMessageTypesService } from '../services/serviceProfilesMessageTypes.js';
import UnboundSDK from '../index.js';

function fake() {
  const calls = [];
  const sdk = { validateParams() {} };
  sdk[Symbol.for('unbound.sdk.request')] = async (...args) => {
    calls.push(args.slice(0, 3));
    return {};
  };
  return { types: new ServiceProfilesMessageTypesService(sdk), calls };
}

test('sdk.serviceProfiles.messageTypes calls the message type routes', async () => {
  const { types, calls } = fake();
  await types.list('p1');
  await types.list('p1', { withInserts: true });
  await types.create('p1', { copyOfId: 'ty1' });
  await types.update('p1', 'ty2', { name: 'No heat' });
  await types.disable('p1', 'ty2');
  await types.enable('p1', 'ty2');
  await types.createShared({ name: 'Water leak' });
  await types.updateShared('ty3', { name: 'Leak' });
  await types.disableShared('ty3');
  await types.enableShared('ty3');
  assert.deepEqual(
    calls.map(([path, method, params]) => [method, path, params?.body || params?.query]),
    [
      ['GET', '/serviceProfiles/p1/messageTypes', undefined],
      ['GET', '/serviceProfiles/p1/messageTypes', { with: 'inserts' }],
      ['POST', '/serviceProfiles/p1/messageTypes', { copyOfId: 'ty1' }],
      ['PATCH', '/serviceProfiles/p1/messageTypes/ty2', { name: 'No heat' }],
      ['POST', '/serviceProfiles/p1/messageTypes/ty2/disable', undefined],
      ['POST', '/serviceProfiles/p1/messageTypes/ty2/enable', undefined],
      ['POST', '/serviceProfiles/messageTypes', { name: 'Water leak' }],
      ['PATCH', '/serviceProfiles/messageTypes/ty3', { name: 'Leak' }],
      ['POST', '/serviceProfiles/messageTypes/ty3/disable', undefined],
      ['POST', '/serviceProfiles/messageTypes/ty3/enable', undefined],
    ],
  );
});

test('sdk.serviceProfiles.messageTypes is on the sdk', () => {
  const sdk = new UnboundSDK({ namespace: 'x' });
  assert.ok(sdk.serviceProfiles.messageTypes instanceof ServiceProfilesMessageTypesService);
});
