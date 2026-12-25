import { at, send } from './portalClientArea.js';

// The note for the agents who answer for a client, in the portal, such as
// "Dr. Smith is in surgery". One at a time, and it ends by itself. Part of
// sdk.portalClients, with the visitor's token.
export class PortalClientNoteService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * @param {string} clientId serviceProfileId
   * @param {object} [options]
   * @param {object} [options.headers] forwarded-host headers
   * @returns {Promise<{agentNote: {text, until, untilWall, untilText, by,
   *   isClient, at, atText}|null, can, version?: string, startsWith?: string,
   *   timezoneName?: string, maxLength?: number}>} as
   *   sdk.serviceProfiles.note.get(). by is '' for the customer's staff.
   *   `can.change` is 'atOnce' for who may change it
   */
  async get(clientId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'note'),
      method: 'GET',
      headers,
    });
  }

  /**
   * Agents get it with the next call. The customer's staff get a message. 409
   * version_conflict when the note changed since, 400 note_invalid.
   * @param {string} clientId
   * @param {object} change
   * @param {string} change.version from get()
   * @param {{text: string, until: string}|null} change.agentNote until: the
   *   date and time at the office, '2026-12-25T18:00'. null takes it away
   * @param {object} [options]
   * @param {object} [options.headers] see get()
   * @returns {Promise<object>} as get()
   */
  async save(clientId, { version, agentNote } = {}, { headers } = {}) {
    // Checked here: send() knows text and lists only.
    if (agentNote !== null) {
      this.sdk.validateParams(
        { agentNote },
        { agentNote: { type: 'object', required: true } },
      );
    }
    return send(this.sdk, {
      needs: { clientId, version },
      path: () => at(clientId, 'note'),
      method: 'PUT',
      body: { version, agentNote },
      headers,
    });
  }
}
