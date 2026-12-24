import test from "node:test";
import assert from "node:assert/strict";
import { ParticipantService } from "../services/taskRouter/ParticipantService.js";

const SDK_REQUEST = Symbol.for("unbound.sdk.request");

function service(calls) {
  return new ParticipantService({
    validateParams() {},
    [SDK_REQUEST]: async (...args) => calls.push(args),
  });
}

test("the on-call role goes along with the number", async () => {
  const calls = [];
  await service(calls).add({
    taskId: "t1",
    kind: "external",
    peopleId: "p1",
    phoneNumber: "+13175550142",
    onCallScheduleId: "s1",
  });
  const sent = JSON.stringify(calls);
  assert.match(sent, /"phoneNumber":"\+13175550142"/);
  assert.match(sent, /"onCallScheduleId":"s1"/);
});
