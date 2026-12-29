import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ReportingService } from '../services/reporting.js';

function buildFakeSdk() {
  const calls = [];
  const fakeSdk = { validateParams: () => {} };
  fakeSdk[Symbol.for('unbound.sdk.request')] = async (endpoint, method) => {
    calls.push({ endpoint, method });
    return { ok: true };
  };
  return { fakeSdk, calls };
}

const range = { from: '2026-12-01', to: '2026-12-02' };

test('onCall GETs /reporting/onCall with the range and the queues', async () => {
  const { fakeSdk, calls } = buildFakeSdk();
  await new ReportingService(fakeSdk).onCall({ ...range, queueIds: ['q1', 'q2'] });
  assert.deepEqual(calls, [
    {
      endpoint: '/reporting/onCall?from=2026-12-01&to=2026-12-02&queueIds=q1%2Cq2',
      method: 'GET',
    },
  ]);
});

test('onCallRows GETs /reporting/onCall/rows and leaves empty filters out', async () => {
  const { fakeSdk, calls } = buildFakeSdk();
  await new ReportingService(fakeSdk).onCallRows({
    kind: 'returns',
    only: 'taken',
    ...range,
    userId: 'u1',
    cursor: null,
    limit: 50,
  });
  assert.equal(
    calls[0].endpoint,
    '/reporting/onCall/rows?kind=returns&only=taken&from=2026-12-01&to=2026-12-02&userId=u1&limit=50',
  );
});

test('onCallHours and its turns GET with the days, the client and the person', async () => {
  const { fakeSdk, calls } = buildFakeSdk();
  const reporting = new ReportingService(fakeSdk);
  await reporting.onCallHours({ ...range, serviceProfileId: 'p1', scheduleId: '' });
  await reporting.onCallHoursTurns({ ...range, personType: 'user', personId: 'u1' });
  assert.deepEqual(
    calls.map(({ endpoint }) => endpoint),
    [
      '/reporting/onCallHours?from=2026-12-01&to=2026-12-02&serviceProfileId=p1',
      '/reporting/onCallHours/turns?from=2026-12-01&to=2026-12-02&personType=user&personId=u1',
    ],
  );
});
