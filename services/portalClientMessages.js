import { at, send } from './portalClientArea.js';

// The messages of a client, for the client's own people in the portal:
// `sdk.portalClients.messages`, with the visitor's token. Every message the
// answering service sent about the client: to its office and to the person on
// call. Reading them is a right of its own: `home(clientId).can.messages.see`.
// Without it, with on-call messages off for the account, or for a client that
// is closed or not theirs, every call answers 404.
//
// A line of the list: `{ id, receivedAt, urgency, goesTo: 'office'|'onCall',
//   callerName, callbackNumber, reason, status, sendsAt, notDelivered:
//   [{ address, name, reason }], notDeliveredWhy }`. `status` is waiting,
// sent, delivered (only from a delivery receipt), notDelivered or stopped.
// `sendsAt`: when a message that waits for the office to open or for the daily
// summary goes out. `reason` of something not delivered: bounced,
// notDelivered, noNumber, noEmail or notSent.
export class PortalClientMessagesService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * One page of the client's messages, the newest first.
   * @param {string} clientId serviceProfileId
   * @param {object} [options]
   * @param {string} [options.cursor] - `nextCursor` of the page before
   * @param {number} [options.limit] - 25 without one, 50 at most
   * @param {object} [options.headers] forwarded-host headers
   * @returns {Promise<{client: {id, name, timezone, status}, items:
   *   Array<Object>, nextCursor: string|null}>}
   */
  async list(clientId, { cursor, limit, headers } = {}) {
    const query = {
      ...(cursor ? { cursor } : {}),
      ...(limit ? { limit } : {}),
    };
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'messages'),
      method: 'GET',
      query: Object.keys(query).length ? query : undefined,
      headers,
    });
  }

  /**
   * One message: the line of the list, with `text`, `fields` and `answers`
   * (label and value), `acceptedAt`, and `sentTo: [{ id, address, name,
   * method, status, reason, at }]`. An office address is shown. A person is
   * named, never their number or address.
   * @param {string} clientId serviceProfileId
   * @param {string} id - of the message
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   * @returns {Promise<Object>}
   */
  async get(clientId, id, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId, id },
      path: () => at(clientId, 'messages', id),
      method: 'GET',
      headers,
    });
  }
}
