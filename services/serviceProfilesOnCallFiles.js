import { internalRequest } from "../base.js";

/**
 * @typedef {Object} OnCallImportFile
 * @property {string} fileName - its ending says what it is: .csv, .xlsx, .xls
 * @property {string} file - the content as base64. Up to 1 MB and 1,000 rows
 * @property {Object<string, string|null>} [columns] - which column of the
 *   sheet holds what, by its heading: person, email, date, start, endDate,
 *   end, backup, note. Left out: found by their names. null: not in the sheet
 * @property {'mdy'|'dmy'} [dateOrder] - 3/4/2027 is March 4 or April 3. Asked
 *   for when the sheet can be read both ways
 * @property {Array<{key: string, person: {type: 'user'|'contact', id: string}}>}
 *   [people] - who was chosen for a name in the sheet, by `key` of `people` in
 *   the answer of checkImport
 */

/**
 * Files of an on-call role: `sdk.serviceProfiles.onCall.files`. Print it, or
 * bring in shifts from a sheet.
 */
export class ServiceProfilesOnCallFilesService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  // A file goes over HTTP: it can be too long for one socket message.
  _request(profileId, scheduleId, path, body, forceFetch) {
    this.sdk.validateParams(
      { profileId, scheduleId },
      {
        profileId: { type: "string", required: true },
        scheduleId: { type: "string", required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/onCall/${scheduleId}${path}`,
      "POST",
      { body },
      forceFetch,
    );
  }

  /**
   * The schedule of a role as a PDF, as seen from one CC Profile. Only the
   * person who asked can open it, for an hour.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {Object} period
   * @param {string} period.from - the first day, '2027-01-01', in the timezone
   *   of the role
   * @param {string} period.to - the last day, that day included
   * @param {boolean} [period.withNumbers] - with the phone numbers of the
   *   people on it. Needs `taskrouter:cc:manage`
   * @returns {Promise<{url: string, fileName: string}>}
   */
  async makePdf(profileId, scheduleId, { from, to, withNumbers } = {}) {
    return this._request(profileId, scheduleId, "/pdf", {
      from,
      to,
      withNumbers,
    });
  }

  /**
   * What importing a sheet would do. Saves nothing. Needs
   * `taskrouter:cc:manage` and every CC Profile that uses the role.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {OnCallImportFile} file
   * @returns {Promise<Object>} version, timezone, headers, columns, missing
   *   (columns to choose first), dateOrder { value, ask, example, options },
   *   people: [{ key, label, rows, person|null, message }], shifts: [{ row,
   *   name, level, startAt, endAt, note }], skipped: [{ row, name, reason }],
   *   unchanged, warnings: string[], lastEndAt
   */
  async checkImport(profileId, scheduleId, file) {
    return this._request(profileId, scheduleId, "/import/check", file, true);
  }

  /**
   * Saves the shifts of a sheet, all of the good ones together. Everything is
   * checked again.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {OnCallImportFile & {version: number}} file - version: from
   *   checkImport. 409 `version_conflict` when someone else saved first
   * @returns {Promise<Object>} { version, imported, unchanged, skipped, told }
   */
  async importShifts(profileId, scheduleId, file) {
    return this._request(profileId, scheduleId, "/import", file, true);
  }
}
