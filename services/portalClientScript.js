import { at, send } from './portalClientArea.js';

// What agents say and ask for a client, in the portal: its script and its
// greeting. A client's manager works on the same draft as the customer's
// staff, and publishes it or asks them to. Part of sdk.portalClients, with the
// visitor's token. `can.change` is 'atOnce' for who may change it, else null
// with the reason in `can.why`: 'role', 'suspended', 'setting', and for a
// script 'shared' (other clients or queues use it too), 'builder' (made in the
// workflow builder) or 'none' (there is no script).
export class PortalClientScriptService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * The draft for who may change it, else the version agents use now. Words
   * hold [Greeting] and [Client name] where the script inserts them.
   * @param {string} clientId serviceProfileId
   * @param {object} [options]
   * @param {object} [options.headers] forwarded-host headers
   * @returns {Promise<{script: {opening, closing, closingFor?, questions:
   *   Array<{key, label, type, required, isUsed, options?: Array<{value,
   *   label, isUsed}>, mayAddChoices?}>}|null, isInBuilder: boolean, can,
   *   greeting: string, isDraft?, base?: {versionId, rev}, newTypes?: string[],
   *   lastChange?: {by, isClient, at}|null, review?: {status:
   *   'asked'|'sentBack', by, isClient, at, reviewNote?, reviewReason?}|null,
   *   isStaffChanging?: boolean, rewords?: Array<{before, after}>}>}
   *   In questions, {key, type: 'say', words, isUsed} are words agents say
   *   between the questions: only the words and their place can change.
   *   isUsed: something else goes by it, so it cannot be removed. What does is
   *   not said. by is '' for the customer's staff. isStaffChanging: the draft
   *   holds changes of theirs that are not shown, so only they can publish it.
   *   rewords: questions whose answers go to another system under these words
   */
  async get(clientId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'script'),
      method: 'GET',
      headers,
    });
  }

  /**
   * Saves the draft. What agents use stays as it is. 409 script_changed when
   * somebody else saved since, 400 question_used for a question that cannot be
   * removed.
   * @param {string} clientId
   * @param {object} change
   * @param {{versionId: string, rev: number}} change.base from get()
   * @param {object} change.script { opening, closing, closingFor, questions:
   *   [{key, label, required, options: [{value, label}]}] }. Without key: a new
   *   question, with one of newTypes as its type. Without value: a new choice.
   *   For words between the questions: {key, words}
   * @param {object} [options]
   * @param {object} [options.headers] see get()
   * @returns {Promise<object>} as get()
   */
  async save(clientId, { base, script } = {}, { headers } = {}) {
    // Checked here: send() knows text and lists only.
    this.sdk.validateParams(
      { base, script },
      {
        base: { type: 'object', required: true },
        script: { type: 'object', required: true },
      },
    );
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'script'),
      method: 'PUT',
      body: { base, script },
      headers,
    });
  }

  /**
   * Asks the customer to publish the draft. Its staff get a message.
   * @param {string} clientId
   * @param {object} ask
   * @param {{versionId: string, rev: number}} ask.base from get()
   * @param {string} [ask.reviewNote] at most 1000 characters
   * @param {object} [options]
   * @param {object} [options.headers] see get()
   * @returns {Promise<object>} as get()
   */
  async ask(clientId, { base, reviewNote } = {}, { headers } = {}) {
    this.sdk.validateParams(
      { base },
      { base: { type: 'object', required: true } },
    );
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'script', 'ask'),
      method: 'POST',
      body: { base, ...(reviewNote ? { reviewNote } : {}) },
      headers,
    });
  }

  /**
   * Publishes the draft: callers get it from now on. The customer's staff get
   * a message. 409 script_changed when somebody saved since, 409
   * staff_changing when get() says isStaffChanging, 400 staff_needed when only
   * the customer can put right what stops it.
   * @param {string} clientId
   * @param {object} publish
   * @param {{versionId: string, rev: number}} publish.base from get()
   * @param {string} [publish.reviewNote] at most 1000 characters
   * @param {object} [options]
   * @param {object} [options.headers] see get()
   * @returns {Promise<object>} as get()
   */
  async publish(clientId, { base, reviewNote } = {}, { headers } = {}) {
    this.sdk.validateParams(
      { base },
      { base: { type: 'object', required: true } },
    );
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'script', 'publish'),
      method: 'POST',
      body: { base, ...(reviewNote ? { reviewNote } : {}) },
      headers,
    });
  }
}

export class PortalClientGreetingService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * The greeting agents say now and, for who may change it, the words that
   * wait for the customer.
   * @param {string} clientId serviceProfileId
   * @param {object} [options]
   * @param {object} [options.headers] forwarded-host headers
   * @returns {Promise<{greeting: string, can, version?: string, draft?: {text,
   *   lastChange, review}|null}>} lastChange and review as in script.get()
   */
  async get(clientId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'greeting'),
      method: 'GET',
      headers,
    });
  }

  /**
   * Proposes other words and asks the customer to use them. 409
   * version_conflict when the greeting changed since.
   * @param {string} clientId
   * @param {object} ask
   * @param {string} ask.version from get()
   * @param {string} ask.greeting at most 500 characters
   * @param {string} [ask.reviewNote] at most 1000 characters
   * @param {object} [options]
   * @param {object} [options.headers] see get()
   * @returns {Promise<object>} as get()
   */
  async ask(
    clientId,
    { version, greeting, reviewNote } = {},
    { headers } = {},
  ) {
    return send(this.sdk, {
      needs: { clientId, version, greeting },
      path: () => at(clientId, 'greeting', 'ask'),
      method: 'POST',
      body: { version, greeting, ...(reviewNote ? { reviewNote } : {}) },
      headers,
    });
  }

  /**
   * Agents say these words from now on. The customer's staff get a message.
   * 409 version_conflict when the greeting changed since.
   * @param {string} clientId
   * @param {object} publish see ask()
   * @param {object} [options]
   * @param {object} [options.headers] see get()
   * @returns {Promise<object>} as get()
   */
  async publish(
    clientId,
    { version, greeting, reviewNote } = {},
    { headers } = {},
  ) {
    return send(this.sdk, {
      needs: { clientId, version, greeting },
      path: () => at(clientId, 'greeting', 'publish'),
      method: 'POST',
      body: { version, greeting, ...(reviewNote ? { reviewNote } : {}) },
      headers,
    });
  }
}
