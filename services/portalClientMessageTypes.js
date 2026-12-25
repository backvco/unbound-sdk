import { at, send } from './portalClientArea.js';

// A client's on-call message types, in the portal: "No heat", "Lockout",
// each with its urgency, who it goes to, the answers the on-call person can
// give and the words of the text and the email. Part of sdk.portalClients,
// with the visitor's token. What the client may do is the customer's setting
// "Message types" (none, view or edit; view to start with): with none every
// call answers 404, and a change without edit answers 403 `view_only`.
//
// A type is one of the client's own (`canChange`), or one every client shares
// (`isShared`, `canCopy`): a shared type is never changed here, only copied,
// and the copy is what this client sends from then on. Emergency, Urgent and
// Routine are always there (`isBuiltIn`) and cannot be changed or copied.
export class PortalClientMessageTypesService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * @param {string} clientId serviceProfileId
   * @param {object} [options]
   * @param {object} [options.headers] forwarded-host headers
   * @returns {Promise<{items: Array<{id, name, whenToUse, urgency, goesTo,
   *   scheduleId, responses: Array<{label, action, note?}>, words: {text?,
   *   emailSubject?, emailBody?, callIntro?}|null, shortAnswers, isBuiltIn,
   *   isShared, isCopy, isActive, canChange, canCopy}>, roles:
   *   Array<{scheduleId, name}>, isMedical: boolean, can}>} roles: the
   *   client's own on-call roles, all a type can go to. isMedical: texts and
   *   emails of this client never carry a type's words
   */
  async list(clientId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'message-types'),
      method: 'GET',
      headers,
    });
  }

  /**
   * Adds a type of the client's own, or its own copy of a shared type. The
   * customer's staff get a message. 400 in plain words when something does
   * not fit (`type_role_notFound`: not one of `roles`), 409
   * `type_alreadyCopied`.
   * @param {string} clientId
   * @param {object} type { name, whenToUse, urgency, goesTo, scheduleId,
   *   responses, words, shortAnswers }, or { copyOfId } for a copy
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   * @returns {Promise<object>} as list()
   */
  async create(clientId, type = {}, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'message-types'),
      method: 'POST',
      body: fields(type),
      headers,
    });
  }

  /**
   * Changes one of the client's own types. 403 `type_shared` for a shared
   * one, 404 for any other.
   * @param {string} clientId
   * @param {string} typeId id from list()
   * @param {object} type as create(), all of it
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   * @returns {Promise<object>} as list()
   */
  async update(clientId, typeId, type = {}, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId, typeId },
      path: () => at(clientId, 'message-types', typeId),
      method: 'PUT',
      body: fields(type),
      headers,
    });
  }

  /** Turns one of the client's own types off. It is kept. As update(). */
  async disable(clientId, typeId, { headers } = {}) {
    return this._setActive(clientId, typeId, 'disable', headers);
  }

  /** Turns it on again. As update(). */
  async enable(clientId, typeId, { headers } = {}) {
    return this._setActive(clientId, typeId, 'enable', headers);
  }

  _setActive(clientId, typeId, action, headers) {
    return send(this.sdk, {
      needs: { clientId, typeId },
      path: () => at(clientId, 'message-types', typeId, action),
      method: 'POST',
      headers,
    });
  }
}

const FIELDS = [
  'copyOfId',
  'name',
  'whenToUse',
  'urgency',
  'goesTo',
  'scheduleId',
  'responses',
  'words',
  'shortAnswers',
];

function fields(type) {
  const body = {};
  for (const field of FIELDS) {
    if (type?.[field] !== undefined) body[field] = type[field];
  }
  return body;
}
