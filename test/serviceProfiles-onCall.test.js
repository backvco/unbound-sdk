import { test } from "node:test";
import assert from "node:assert/strict";
import { ServiceProfilesService } from "../services/serviceProfiles.js";
import { CalendarService } from "../services/calendar.js";

function build(Service) {
  const calls = [];
  const sdk = {
    validateParams(params, schema) {
      for (const key of Object.keys(schema)) {
        if (!params[key]) throw new Error(`${key} is required`);
      }
    },
  };
  sdk[Symbol.for("unbound.sdk.request")] = async (path, method, params) => {
    calls.push([method, path, params?.body ?? params?.query]);
    return { ok: true };
  };
  return { service: new Service(sdk), calls };
}

const person = { type: "contact", id: "c1" };
const base = "/serviceProfiles/p1/onCall";

const CASES = [
  [(s) => s.list("p1"), "GET", base],
  [(s) => s.get("p1", "s1"), "GET", `${base}/s1`],
  [
    (s) => s.shifts("p1", "s1", { from: "a" }),
    "GET",
    `${base}/s1/shifts`,
    { from: "a" },
  ],
  [
    (s) => s.listAvailable("p1", { search: "x" }),
    "GET",
    `${base}/available`,
    { search: "x" },
  ],
  [(s) => s.create("p1", { name: "n" }), "POST", base, { name: "n" }],
  [
    (s) => s.preview("p1", { rotation: {} }),
    "POST",
    `${base}/preview`,
    { rotation: {} },
  ],
  [
    (s) => s.update("p1", "s1", { version: 1 }),
    "PATCH",
    `${base}/s1`,
    { version: 1 },
  ],
  [
    (s) => s.use("p1", { scheduleId: "s1", version: 1 }),
    "POST",
    `${base}/use`,
    { scheduleId: "s1", version: 1 },
  ],
  [
    (s) => s.updateClient("p1", "s1", { version: 1 }),
    "PATCH",
    `${base}/s1/client`,
    { version: 1 },
  ],
  [
    (s) => s.stopUsing("p1", "s1", { version: 1, keepCopy: true }),
    "DELETE",
    `${base}/s1`,
    { version: 1, keepCopy: true },
  ],
  [
    (s) => s.addShift("p1", "s1", { version: 1 }),
    "POST",
    `${base}/s1/shifts`,
    { version: 1 },
  ],
  [
    (s) => s.tradeShifts("p1", "s1", { version: 1, turns: [] }),
    "POST",
    `${base}/s1/trades`,
    { version: 1, turns: [] },
  ],
  [
    (s) => s.removeShift("p1", "s1", "x1", { version: 1 }),
    "DELETE",
    `${base}/s1/shifts/x1`,
    { version: 1 },
  ],
  [
    (s) => s.askForCover("p1", "s1", { startAt: "a", endAt: "b" }),
    "POST",
    `${base}/s1/requests`,
    { startAt: "a", endAt: "b" },
  ],
  [
    (s) => s.approveCover("p1", "s1", "r1"),
    "POST",
    `${base}/s1/requests/r1/approve`,
  ],
  [(s) => s.cancelCover("p1", "s1", "r1"), "DELETE", `${base}/s1/requests/r1`],
  [(s) => s.getLink("p1", "s1"), "GET", `${base}/s1/link`],
  [
    (s) => s.createLink("p1", "s1", { replace: true }),
    "POST",
    `${base}/s1/link`,
    { replace: true },
  ],
  [(s) => s.deleteLink("p1", "s1"), "DELETE", `${base}/s1/link`],
  [
    (s) => s.getPersonLink("p1", person),
    "GET",
    `${base}/people/contact/c1/link`,
  ],
  [
    (s) => s.createPersonLink("p1", person),
    "POST",
    `${base}/people/contact/c1/link`,
    {},
  ],
  [
    (s) => s.deletePersonLink("p1", person),
    "DELETE",
    `${base}/people/contact/c1/link`,
  ],
];

for (const [ask, method, path, sent] of CASES) {
  test(`serviceProfiles.onCall :: ${method} ${path}`, async () => {
    const { service, calls } = build(ServiceProfilesService);
    await ask(service.onCall);
    assert.deepEqual(calls, [[method, path, sent]]);
  });
}

test("serviceProfiles.onCall :: a missing id never becomes a request", async () => {
  const { service, calls } = build(ServiceProfilesService);
  await assert.rejects(service.onCall.get("p1"), /scheduleId is required/);
  await assert.rejects(service.onCall.getPersonLink("p1"), /personType/);
  assert.equal(calls.length, 0);
});

test("calendar :: own on-call link", async () => {
  const { service, calls } = build(CalendarService);
  await service.getOnCallLink();
  await service.createOnCallLink({ replace: true });
  await service.deleteOnCallLink();
  const path = "/calendar/onCall/link";
  assert.deepEqual(calls, [
    ["GET", path, undefined],
    ["POST", path, { replace: true }],
    ["DELETE", path, undefined],
  ]);
});

test("calendar :: My on-call and cover", async () => {
  const { service, calls } = build(CalendarService);
  await service.getMyOnCall();
  await service.hasOnCall();
  await service.listOnCallPeople("s1");
  await service.askForCover("s1", { startAt: "a", endAt: "b" });
  await service.acceptCover("r1");
  await service.declineCover("r1");
  await service.cancelCover("r1");
  const path = "/calendar/onCall";
  assert.deepEqual(calls, [
    ["GET", path, undefined],
    ["GET", `${path}/exists`, undefined],
    ["GET", `${path}/roles/s1/people`, undefined],
    ["POST", `${path}/roles/s1/requests`, { startAt: "a", endAt: "b" }],
    ["POST", `${path}/requests/r1/accept`, undefined],
    ["POST", `${path}/requests/r1/decline`, undefined],
    ["DELETE", `${path}/requests/r1`, undefined],
  ]);
  await assert.rejects(service.acceptCover(), /requestId is required/);
});

test("alert plan: get, and a preview of a draft", async () => {
  const { service, calls } = build(ServiceProfilesService);
  await service.alertPlan.get("p1");
  const alertPlan = { urgent: { rounds: 1 } };
  await service.alertPlan.preview("p1", { alertPlan, level: "account" });
  assert.deepEqual(calls, [
    ["GET", "/serviceProfiles/p1/alertPlan", undefined],
    [
      "POST",
      "/serviceProfiles/p1/alertPlan/preview",
      { alertPlan, level: "account" },
    ],
  ]);
  await assert.rejects(service.alertPlan.get(), /required/);
});

test("how a person on call is reached", async () => {
  const { service, calls } = build(ServiceProfilesService);
  const person = { type: "contact", id: "c1" };
  const choices = { call: { address: "+1" }, text: null };
  await service.onCall.getPersonReach("p1", person);
  await service.onCall.savePersonReach("p1", person, { choices });
  await service.onCall.listReach("p1", "s1");
  const path = "/serviceProfiles/p1/onCall";
  assert.deepEqual(calls, [
    ["GET", `${path}/people/contact/c1/reach`, undefined],
    ["PUT", `${path}/people/contact/c1/reach`, { choices }],
    ["GET", `${path}/s1/reach`, undefined],
  ]);
  await assert.rejects(service.onCall.getPersonReach("p1"), /required/);
});

test("calendar :: how I am reached", async () => {
  const { service, calls } = build(CalendarService);
  await service.getMyReach();
  await service.saveMyReach({ callTo: "mobile" });
  await service.askMyReachCode("+1");
  await service.confirmMyReach({ address: "+1", code: "2" });
  await service.sendMyReachTest();
  const path = "/calendar/onCall/reach";
  assert.deepEqual(calls, [
    ["GET", path, undefined],
    ["PUT", path, { callTo: "mobile" }],
    ["POST", `${path}/code`, { type: "phone", address: "+1" }],
    ["POST", `${path}/confirm`, { type: "phone", address: "+1", code: "2" }],
    ["POST", `${path}/test`, { way: "text" }],
  ]);
});
