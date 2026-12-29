import { test } from "node:test";
import assert from "node:assert/strict";
import { ServiceProfilesService } from "../services/serviceProfiles.js";

function build() {
  const calls = [];
  const sdk = {
    validateParams(params, schema) {
      for (const key of Object.keys(schema)) {
        if (!params[key]) throw new Error(`${key} is required`);
      }
    },
  };
  sdk[Symbol.for("unbound.sdk.request")] = async (path, method, params) => {
    calls.push([method, path, params?.body]);
    return { ok: true };
  };
  return { files: new ServiceProfilesService(sdk).onCall.files, calls };
}

const base = "/serviceProfiles/p1/onCall/s1";
const file = { fileName: "a.csv", file: "eA==" };

test("the files of an on-call role", async () => {
  const { files, calls } = build();
  await files.makePdf("p1", "s1", { from: "2027-01-01", to: "2027-01-31" });
  await files.checkImport("p1", "s1", file);
  await files.importShifts("p1", "s1", { ...file, version: 3 });
  assert.deepEqual(calls, [
    [
      "POST",
      `${base}/pdf`,
      { from: "2027-01-01", to: "2027-01-31", withNumbers: undefined },
    ],
    ["POST", `${base}/import/check`, file],
    ["POST", `${base}/import`, { ...file, version: 3 }],
  ]);
});

test("a role is needed", async () => {
  const { files, calls } = build();
  await assert.rejects(files.makePdf("p1", ""), /scheduleId is required/);
  assert.equal(calls.length, 0);
});
