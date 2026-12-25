import test from 'node:test';
import assert from 'node:assert/strict';
import SDK from '../index.js';

test('the note for agents: by staff and by the client', async () => {
  const calls = [];
  const sdk = new SDK({ namespace: 'acme', token: 'token' });
  sdk.addTransport({
    name: 'test',
    isAvailable: async () => true,
    getPriority: () => 1,
    request: async (endpoint, method, params) => {
      calls.push([method, endpoint, params.body]);
      return { ok: true, status: 200, headers: {}, body: {} };
    },
  });
  const agentNote = { text: 'Away', until: '2026-12-25T18:00' };
  for (const note of [sdk.serviceProfiles.note, sdk.portalClients.note]) {
    await note.get('363a');
    await note.save('363a', { version: 'm', agentNote, other: 1 });
    await note.save('363a', { version: 'm', agentNote: null });
    await assert.rejects(note.save('363a', { version: 'm' }));
    await assert.rejects(note.save('363a', { agentNote }));
  }
  const expected = (path) => [
    ['GET', path, undefined],
    ['PUT', path, { version: 'm', agentNote }],
    ['PUT', path, { version: 'm', agentNote: null }],
  ];
  assert.deepEqual(calls, [
    ...expected('/serviceProfiles/363a/note'),
    ...expected('/portal-clients/363a/note'),
  ]);
});
