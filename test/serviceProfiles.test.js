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
  test('publish/suspend/reopen/close each POST to their own path', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new ServiceProfilesService(fakeSdk);
    await svc.publish('sp-1');
    await svc.suspend('sp-1', { reason: 'other', note: 'Moving' });
    await svc.reopen('sp-1');
    await svc.close('sp-1');
    assert.deepEqual(
      calls.map((c) => [c.endpoint, c.method]),
      [
        ['/serviceProfiles/sp-1/publish', 'POST'],
        ['/serviceProfiles/sp-1/suspend', 'POST'],
        ['/serviceProfiles/sp-1/reopen', 'POST'],
        ['/serviceProfiles/sp-1/close', 'POST'],
      ],
    );
  });
});

describe('ServiceProfilesService.suspend', () => {
  test('sends the reason and note', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).suspend('sp-1', {
      reason: 'other',
      note: 'Moving',
    });
    assert.deepEqual(calls[0].params.body, { reason: 'other', note: 'Moving' });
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

describe('ServiceProfilesService numbers', () => {
  test('numbers GETs /serviceProfiles/:id/numbers', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).numbers('sp-1');
    assert.equal(calls[0].endpoint, '/serviceProfiles/sp-1/numbers');
    assert.equal(calls[0].method, 'GET');
  });

  test('availableNumbers GETs /serviceProfiles/:id/numbers/available with query', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).availableNumbers('sp-1', {
      search: '555',
    });
    assert.equal(
      calls[0].endpoint,
      '/serviceProfiles/sp-1/numbers/available',
    );
    assert.equal(calls[0].method, 'GET');
    assert.deepEqual(calls[0].params.query, { search: '555' });
  });

  test('previewNumberAssign POSTs /serviceProfiles/:id/numbers/preview with phoneNumberId', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).previewNumberAssign(
      'sp-1',
      'pn-1',
    );
    assert.equal(calls[0].endpoint, '/serviceProfiles/sp-1/numbers/preview');
    assert.equal(calls[0].method, 'POST');
    assert.deepEqual(calls[0].params.body, { phoneNumberId: 'pn-1' });
  });

  test('assignNumber POSTs /serviceProfiles/:id/numbers with phoneNumberId + confirmToken', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).assignNumber(
      'sp-1',
      'pn-1',
      'tok-1',
    );
    assert.equal(calls[0].endpoint, '/serviceProfiles/sp-1/numbers');
    assert.equal(calls[0].method, 'POST');
    assert.deepEqual(calls[0].params.body, {
      phoneNumberId: 'pn-1',
      confirmToken: 'tok-1',
    });
  });

  test('removeNumber DELETEs /serviceProfiles/:id/numbers/:phoneNumberId', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).removeNumber('sp-1', 'pn-1');
    assert.equal(
      calls[0].endpoint,
      '/serviceProfiles/sp-1/numbers/pn-1',
    );
    assert.equal(calls[0].method, 'DELETE');
  });
});

describe('ServiceProfilesService channels', () => {
  test('channels GETs /serviceProfiles/:id/channels', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).channels('sp-1');
    assert.equal(calls[0].endpoint, '/serviceProfiles/sp-1/channels');
    assert.equal(calls[0].method, 'GET');
  });

  test('availableChannels GETs /serviceProfiles/:id/channels/available with type + query', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).availableChannels(
      'sp-1',
      'mailbox',
      { search: 'sales' },
    );
    assert.equal(
      calls[0].endpoint,
      '/serviceProfiles/sp-1/channels/available',
    );
    assert.equal(calls[0].method, 'GET');
    assert.deepEqual(calls[0].params.query, {
      search: 'sales',
      type: 'mailbox',
    });
  });

  test('addChannel POSTs /serviceProfiles/:id/channels with type + id', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).addChannel(
      'sp-1',
      'faxMailbox',
      'fm-1',
    );
    assert.equal(calls[0].endpoint, '/serviceProfiles/sp-1/channels');
    assert.equal(calls[0].method, 'POST');
    assert.deepEqual(calls[0].params.body, { type: 'faxMailbox', id: 'fm-1' });
  });

  test('removeChannel DELETEs /serviceProfiles/:id/channels/:type/:id', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).removeChannel(
      'sp-1',
      'webchatWidget',
      'w-1',
    );
    assert.equal(
      calls[0].endpoint,
      '/serviceProfiles/sp-1/channels/webchatWidget/w-1',
    );
    assert.equal(calls[0].method, 'DELETE');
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

describe('ServiceProfilesService who can see a profile', () => {
  test('teams GETs /serviceProfiles/teams', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    await new ServiceProfilesService(fakeSdk).teams();
    assert.equal(calls[0].endpoint, '/serviceProfiles/teams');
    assert.equal(calls[0].method, 'GET');
  });

  test('all staff goes out as null, with the confirmation', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const body = { version: 1, accessGroupIds: null, confirmLoseAccess: true };
    await new ServiceProfilesService(fakeSdk).update('sp-1', body);
    assert.deepEqual(calls[0].params.body, body);
  });
});
