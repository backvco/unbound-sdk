import { test } from 'node:test';
import assert from 'node:assert/strict';
import UnboundSDK from '../index.js';

function captureFetch(t) {
  const calls = [];
  const original = global.fetch;
  t.after(() => {
    global.fetch = original;
  });
  global.fetch = async (url, options) => {
    calls.push({ url: String(url), options });
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: { get: (h) => (h === 'content-type' ? 'application/json' : null) },
      json: async () => ({ ok: true }),
    };
  };
  return calls;
}

test('changePassword sends the fields the API reads', async (t) => {
  const calls = captureFetch(t);
  const sdk = new UnboundSDK({ namespace: 't' });
  await sdk.login.changePassword({
    email: 'a@example.com',
    currentPassword: 'old',
    newPassword: 'new',
  });
  assert.match(calls[0].url, /\/login\/changePassword$/);
  assert.equal(calls[0].options.method, 'PUT');
  assert.deepEqual(JSON.parse(calls[0].options.body), {
    email: 'a@example.com',
    currentPassword: 'old',
    newPassword: 'new',
  });
});

test('changePassword needs a new password', async () => {
  const sdk = new UnboundSDK({ namespace: 't' });
  await assert.rejects(() => sdk.login.changePassword({ email: 'a@example.com' }));
});

test('a browser request leaves cookies out only when asked to', async (t) => {
  const calls = captureFetch(t);
  const sdk = new UnboundSDK({ namespace: 't' });
  sdk.environment = 'browser';
  sdk.fullUrl = 'https://t.example.com';
  await sdk.forms.public.submit('key1', { email: 'a@example.com' });
  await sdk.forms.settings.get();
  assert.equal(calls[0].options.credentials, 'omit');
  assert.equal(calls[1].options.credentials, 'include');
});
