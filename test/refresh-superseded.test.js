import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  handleUnauthorized,
  isRefreshSuperseded,
} from '../lib/refreshInterceptor.js';

// A refresh that loses the rotation race to another tab comes back 401 with
// code 'refresh_superseded'. The session is alive, so a cookie client must
// retry the original request once and must not fire onUnauthorized.

function supersededError() {
  const err = new Error('Refresh rotation superseded, try again');
  err.status = 401;
  err.body = { code: 'refresh_superseded' };
  return err;
}

function fakeSdk({ refreshErr, refreshToken } = {}) {
  const calls = { unauthorized: 0, tokens: [] };
  const sdk = {
    _autoRefresh: true,
    _refreshToken: refreshToken,
    token: 'stale',
    setToken(value) {
      calls.tokens.push(value);
      sdk.token = value;
    },
    _onUnauthorized() {
      calls.unauthorized += 1;
    },
    login: {
      refresh: async () => {
        throw refreshErr;
      },
    },
  };
  return { sdk, calls };
}

const ctx = (retry) => ({
  status: 401,
  endpoint: '/permissions/users/u1/app-state/tabs',
  method: 'PUT',
  retry,
  originalError: Object.assign(new Error('unauthorized'), { status: 401 }),
});

test('isRefreshSuperseded reads body.code or code', () => {
  assert.equal(isRefreshSuperseded(supersededError()), true);
  assert.equal(isRefreshSuperseded({ code: 'refresh_superseded' }), true);
  assert.equal(isRefreshSuperseded({ body: { code: 'refresh_invalid' } }), false);
  assert.equal(isRefreshSuperseded(undefined), false);
});

test('cookie client: superseded refresh clears the stale bearer and retries once', async () => {
  const { sdk, calls } = fakeSdk({ refreshErr: supersededError() });
  let retries = 0;
  const result = await handleUnauthorized(
    sdk,
    ctx(async () => {
      retries += 1;
      return { ok: true };
    }),
  );
  assert.deepEqual(result, { ok: true });
  assert.equal(retries, 1);
  assert.deepEqual(calls.tokens, [null]);
  assert.equal(calls.unauthorized, 0);
});

test('cookie client: retry still 401 after superseded -> onUnauthorized, no loop', async () => {
  const { sdk, calls } = fakeSdk({ refreshErr: supersededError() });
  let retries = 0;
  const retryErr = Object.assign(new Error('still 401'), { status: 401 });
  await assert.rejects(
    handleUnauthorized(
      sdk,
      ctx(async () => {
        retries += 1;
        throw retryErr;
      }),
    ),
    retryErr,
  );
  assert.equal(retries, 1);
  assert.equal(calls.unauthorized, 1);
});

test('bearer client: superseded refresh is not retried', async () => {
  const { sdk, calls } = fakeSdk({
    refreshErr: supersededError(),
    refreshToken: 'rt',
  });
  let retries = 0;
  const context = ctx(async () => {
    retries += 1;
  });
  await assert.rejects(handleUnauthorized(sdk, context), context.originalError);
  assert.equal(retries, 0);
  assert.equal(calls.unauthorized, 1);
});

test('dead-session refresh error is not retried', async () => {
  const dead = Object.assign(new Error('expired'), {
    status: 401,
    body: { code: 'refresh_expired' },
  });
  const { sdk, calls } = fakeSdk({ refreshErr: dead });
  let retries = 0;
  const context = ctx(async () => {
    retries += 1;
  });
  await assert.rejects(handleUnauthorized(sdk, context), context.originalError);
  assert.equal(retries, 0);
  assert.equal(calls.unauthorized, 1);
});
