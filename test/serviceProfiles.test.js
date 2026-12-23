import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { ServiceProfilesService } from '../services/serviceProfiles.js';

function buildFakeSdk() {
  const calls = [];
  const fakeSdk = {
    validateParams: () => {},
  };
  fakeSdk[Symbol.for('unbound.sdk.request')] = async (
    endpoint,
    method,
    params,
  ) => {
    calls.push({ endpoint, method, params });
    return { ok: true };
  };
  return { fakeSdk, calls };
}

describe('ServiceProfilesService.list', () => {
  test('GETs /serviceProfiles with filters as query', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).list({
      search: 'acme',
      status: 'live',
    });
    assert.equal(calls[0].endpoint, '/serviceProfiles');
    assert.equal(calls[0].method, 'GET');
    assert.deepEqual(calls[0].params.query, { search: 'acme', status: 'live' });
  });
});

describe('ServiceProfilesService.get', () => {
  test('GETs /serviceProfiles/:id', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).get('sp-1');
    assert.equal(calls[0].endpoint, '/serviceProfiles/sp-1');
    assert.equal(calls[0].method, 'GET');
  });
});

describe('ServiceProfilesService.create', () => {
  test('POSTs /serviceProfiles with the body, createKey included', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).create({
      name: 'Smith Family',
      createKey: 'k1',
      kind: 'medical',
    });
    assert.equal(calls[0].endpoint, '/serviceProfiles');
    assert.equal(calls[0].method, 'POST');
    assert.deepEqual(calls[0].params.body, {
      name: 'Smith Family',
      createKey: 'k1',
      kind: 'medical',
    });
  });
});

describe('ServiceProfilesService.update', () => {
  test('PATCHes /serviceProfiles/:id with the version', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).update('sp-1', {
      version: 3,
      name: 'New name',
    });
    assert.equal(calls[0].endpoint, '/serviceProfiles/sp-1');
    assert.equal(calls[0].method, 'PATCH');
    assert.equal(calls[0].params.body.version, 3);
  });
});

describe('ServiceProfilesService status transitions', () => {
  test('publish/pause/reopen/close each POST to their own path', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new ServiceProfilesService(fakeSdk);
    await svc.publish('sp-1');
    await svc.pause('sp-1');
    await svc.reopen('sp-1');
    await svc.close('sp-1');
    assert.deepEqual(
      calls.map((c) => [c.endpoint, c.method]),
      [
        ['/serviceProfiles/sp-1/publish', 'POST'],
        ['/serviceProfiles/sp-1/pause', 'POST'],
        ['/serviceProfiles/sp-1/reopen', 'POST'],
        ['/serviceProfiles/sp-1/close', 'POST'],
      ],
    );
  });
});

describe('ServiceProfilesService.checklist/history', () => {
  test('GETs the checklist and history sub-routes', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new ServiceProfilesService(fakeSdk);
    await svc.checklist('sp-1');
    await svc.history('sp-1', { limit: 10 });
    assert.equal(calls[0].endpoint, '/serviceProfiles/sp-1/checklist');
    assert.equal(calls[1].endpoint, '/serviceProfiles/sp-1/history');
    assert.deepEqual(calls[1].params.query, { limit: 10 });
  });
});

describe('ServiceProfilesService settings', () => {
  test('getSettings/updateSettings hit /serviceProfiles/settings', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new ServiceProfilesService(fakeSdk);
    await svc.getSettings();
    await svc.updateSettings({ labelOne: 'Client' });
    assert.equal(calls[0].endpoint, '/serviceProfiles/settings');
    assert.equal(calls[0].method, 'GET');
    assert.equal(calls[1].endpoint, '/serviceProfiles/settings');
    assert.equal(calls[1].method, 'PATCH');
    assert.deepEqual(calls[1].params.body, { labelOne: 'Client' });
  });
});
