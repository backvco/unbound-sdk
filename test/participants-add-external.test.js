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

test("a number is named by its id, and the on-call role goes along", async () => {
  const calls = [];
  await service(calls).add({
    taskId: "t1",
    kind: "external",
    peopleId: "p1",
    channelId: "c1",
    onCallScheduleId: "s1",
  });
  const sent = JSON.stringify(calls);
  assert.match(sent, /"channelId":"c1"/);
  assert.match(sent, /"onCallScheduleId":"s1"/);
  assert.doesNotMatch(sent, /phoneNumber/);
});
