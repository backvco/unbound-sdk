import test from 'node:test';
import assert from 'node:assert/strict';
import { ScriptsService } from '../services/scripts.js';
import UnboundSDK from '../index.js';

function fake() {
  const calls = [];
  const sdk = { validateParams() {} };
  sdk[Symbol.for('unbound.sdk.request')] = async (...args) => {
    calls.push(args.slice(0, 3));
    return {};
  };
  return { scripts: new ScriptsService(sdk), calls };
}

test('sdk.scripts calls the script routes', async () => {
  const { scripts, calls } = fake();
  const base = { versionId: 'v1', rev: 2 };
  const script = { questions: [] };
  await scripts.list();
  await scripts.fields();
  await scripts.get('w1');
  await scripts.get('w1', { versionId: 'v1' });
  await scripts.create({ name: 'Front desk', starter: 'message' });
  await scripts.create({ name: 'Copy', copyFrom: 'w1' });
  await scripts.save('w1', { script, base });
  await scripts.save('w1', { name: 'New', script, base });
  await scripts.publish('w1', base);
  await scripts.delete('w1');
  assert.deepEqual(
    calls.map(([path, method, params]) => [method, path, params?.body || params?.query]),
    [
      ['GET', '/scripts', undefined],
      ['GET', '/scripts/fields', undefined],
      ['GET', '/scripts/w1', {}],
      ['GET', '/scripts/w1', { versionId: 'v1' }],
      ['POST', '/scripts', { name: 'Front desk', starter: 'message' }],
      ['POST', '/scripts', { name: 'Copy', copyFrom: 'w1' }],
      ['PUT', '/scripts/w1', { script, base }],
      ['PUT', '/scripts/w1', { script, base, name: 'New' }],
      ['POST', '/scripts/w1/publish', { base }],
      ['DELETE', '/scripts/w1', undefined],
    ],
  );
});

test('the sdk has the scripts service', () => {
  const sdk = new UnboundSDK({ namespace: 'x' });
  assert.ok(sdk.scripts instanceof ScriptsService);
});
