import test from 'node:test';
import assert from 'node:assert/strict';
import { RecordTypesService } from '../services/recordTypes.js';

function service() {
  const calls = [];
  const sdk = {
    validateParams: () => {},
    [Symbol.for('unbound.sdk.request')]: async (...args) => {
      calls.push(args);
      return { id: 'a' };
    },
  };
  return { calls, recordTypes: new RecordTypesService(sdk) };
}

test('delete names where the records go only when asked', async () => {
  const { calls, recordTypes } = service();
  await recordTypes.delete('a');
  await recordTypes.delete('a', { moveToRecordTypeId: 'b' });
  assert.equal(calls[0][0], '/recordTypes/a');
  assert.equal(calls[0][1], 'DELETE');
  assert.equal(calls[0][2]?.body, undefined);
  assert.deepEqual(calls[1][2].body, { moveToRecordTypeId: 'b' });
});
