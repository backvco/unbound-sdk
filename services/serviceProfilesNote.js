import { internalRequest } from '../base.js';

// The note of a CC Profile for the agents who answer, such as "Dr. Smith is in
// surgery". One at a time, and it ends by itself.
export class ServiceProfilesNoteService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * @param {string} profileId
   * @returns {Promise<{agentNote: {text, until, untilWall, untilText, by,
   *   isClient, at, atText}|null, version?: string, startsWith?: string,
   *   timezoneName?: string, maxLength?: number}>} agentNote: null when there
   *   is none or it has ended. by: the name of who set it. The rest only for
   *   who may change it. untilWall and startsWith, the end a new note starts
   *   with, are the date and time at the office, '2026-12-25T18:00'. startsWith
   *   is '' when the office hours do not say when they open next
   */
  async get(profileId) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/note`,
      'GET',
    );
  }

  /**
   * Agents get it with the next call. Needs the permission
   * `serviceprofile:note:manage` or `admin:serviceprofile:manage`. 409
   * version_conflict when the note changed since, 400 note_invalid with what
   * is wrong as its message.
   * @param {string} profileId
   * @param {object} change
   * @param {string} change.version - from get()
   * @param {{text: string, until: string}|null} change.agentNote - until as
   *   untilWall of get(). null takes the note away
   * @returns {Promise<object>} as get()
   */
  async save(profileId, { version, agentNote } = {}) {
    const text = { type: 'string', required: true };
    this.sdk.validateParams(
      { profileId, version, ...(agentNote === null ? {} : { agentNote }) },
      {
        profileId: text,
        version: text,
        ...(agentNote === null
          ? {}
          : { agentNote: { type: 'object', required: true } }),
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/note`,
      'PUT',
      { body: { version, agentNote } },
    );
  }
}
