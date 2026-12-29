import { internalRequest } from '../base.js';

// On-call messages: a message from a task to whoever is on call for the client
// (CC Profile) of that task. Every method needs the account to have Dispatch
// on; without it the API answers 403 `capability_disabled`. Reading needs the
// permission `dispatch:page:read`, everything else `dispatch:page:use`.
//
// A message is returned as the card shows it:
// `{ id, rev, taskId, client: { id, name }, role, urgency, state, isOpen,
//   finishAt, message: { text, fields, answers, fromName }, sentBy, sentAt,
//   waitingFor, waitingLevel, tried: [{ person, level, method, state,
//   failReason, at, subject, body }], updates, accepted, stopped, problems,
//   askedPeople, can: { stop, acceptByPhone, sendNow, addLine, tryAgain },
//   goesTo, holdsTask, office }`.
// `state` is active, accepted, completed, stopped, notSent or handedOver.
//
// A Routine message can go to the client's office instead of the person on
// call (`goesTo: 'office'`). Nobody answers it: it ends as `handedOver` when
// the mail service accepted its emails, and the task is never kept open for
// it (`holdsTask: false`). `office` is then `{ emails, hold, sendsAt,
// inSummary, isDelivered, isUndelivered, notReachedWhy }`: `hold` is
// officeOpens or dailySummary while it waits for its time (`sendsAt`).
// `tried` rows of an office address have `address` and no `person`.
export class DispatchService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  _id(id) {
    this.sdk.validateParams({ id }, { id: { type: 'string', required: true } });
    return `/dispatch/${id}`;
  }

  /**
   * Who would be messaged, how, in which words, and what stands in the way.
   * Sends and saves nothing.
   * @param {Object} options
   * @param {string} options.taskId
   * @param {string} [options.scheduleId] - the on-call role. Without one, the
   *   first of the client
   * @param {'emergency'|'urgent'|'routine'} [options.urgency] - without one,
   *   the urgency of the task, or urgent
   * @param {string} [options.text]
   * @param {Object} [options.script] - as for `send`. The on-call role, the
   *   type and the answers are then the script's own
   * @returns {Promise<Object>} `{ offered: false, reason }` when the task has
   *   no client or the client no on-call role. Else `{ offered: true, client,
   *   urgency, urgencies, roles, scheduleId, state, target, passedOver,
   *   fallback, planned, problem, canSend, words, fields, open, checkedAt }`.
   *   `problem` is null or nobodyOnCall, plannedOff, officeOpen, notUsedYet,
   *   clientClosed, nobodyReachable, alreadyOpen, taskClosed, noSender,
   *   clientSuspended, noOfficeAddress. `planned`: no one is on call on
   *   purpose, `{ until, note }`, else null.
   *   `goesTo` is 'office' when it goes to the client's office: then
   *   `office: { emails, hold, sendsAt, hasNoHours, hasLink, alreadySent,
   *   lastSentAt }`, no roles and no target. `officeHasNoAddress`: a Routine
   *   message is meant for the office, which has no address yet.
   *   `routineGoesToOffice`: the client has no on-call role, and a Routine
   *   message still reaches the office
   *   With `options.typeKey` (a message type of the client): `type`
   *   `{ typeKey, name, hasRole }` (hasRole: it names the on-call role
   *   itself), `urgency` as the type and the sender make it, `urgencies` the
   *   ones the sender may still choose (never lower than the type's), and
   *   `problem: 'typeGone'` when the type is gone or turned off
   */
  async preview({
    taskId,
    scheduleId,
    urgency,
    typeKey,
    text,
    script,
  } = {}) {
    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, '/dispatch/preview', 'POST', {
      body: {
        taskId,
        scheduleId,
        urgency,
        typeKey,
        text,
        ...(script ? { script } : {}),
      },
    });
  }

  /**
   * Message the person on call. The same `key` on the same task is the same
   * message, so a double click sends once.
   * @param {Object} options
   * @param {string} options.taskId
   * @param {string} [options.scheduleId] - the on-call role. Not needed for
   *   a message that goes to the office (`preview().goesTo === 'office'`)
   * @param {'emergency'|'urgent'|'routine'} [options.urgency]
   * @param {string} [options.typeKey] - a message type's typeKey
   *   (serviceProfiles.messageTypes), or left out for the plain urgency,
   *   exactly as before this existed. The type sets the urgency (`urgency`
   *   can raise it, never lower it), who it goes to, the plan and the words.
   *   Refused with 409 `dispatch_typeGone` when it is gone or turned off
   * @param {string} [options.text]
   * @param {string} options.key - made once per press of Send
   * @param {Object} [options.script] - `{ sessionId, stepId }` when a script's
   *   "Message on-call" step asked for it. The on-call role, the answers and
   *   the key are then the script's own: `scheduleId` and `key` are not
   *   needed, and one script session sends one message however often it is
   *   pressed. From the script page itself, before Continue:
   *   `{ sessionId, pageId, item, variables }`, where `item` is the message on
   *   that page and `variables` the answers on the screen. Sent over plain
   *   HTTP, so that it still arrives when the tab is closed right after.
   *   Refused with 400 `script_answersMissing` (with `field`) while an answer
   *   above it is missing or wrong, and 409 `script_notHere` when the answers
   *   hide it
   * @returns {Promise<Object>} the message, with `reached` (false: every way
   *   failed, the message is open and nobody was told) and `isRepeat`. Refused
   *   with 409 `{ code: 'dispatch_<why>' }`, `dispatch_alreadyOpen` (with
   *   `conflicts: [{ dispatchId }]`) or `task_closed`, and 503
   *   `task_not_updated`, `nobody_reachable`, `no_sender` or
   *   `office_not_sent`. Nothing was sent then. A message to the office that
   *   waits for its time comes back with `held: true`
   */
  async send({ taskId, scheduleId, urgency, typeKey, text, key, script } = {}) {
    this.sdk.validateParams(
      { taskId, scheduleId, key },
      {
        taskId: { type: 'string', required: true },
        scheduleId: { type: 'string', required: false },
        key: { type: 'string', required: !script },
      },
    );
    return internalRequest(this.sdk, '/dispatch', 'POST', {
      body: { taskId, scheduleId, urgency, typeKey, text, key, script },
      ...(script?.item ? { httpOnly: true, keepalive: true } : {}),
    });
  }

  /**
   * "Same caller again": was on-call already messaged for the client and the
   * caller of this task, from another task? The server decides, and never
   * returns a number or address.
   * @param {Object} options
   * @param {string} options.taskId - the new contact
   * @returns {Promise<{notice: null|Object}>} `notice`: `{ match: 'person' |
   *   'address', checked, dispatchId, state: 'waiting' | 'accepted', sentAt,
   *   acceptedBy, more }`. For a match by number or address alone,
   *   `dispatchId` and `acceptedBy` are null until someone on the task has
   *   called `confirmSameCaller`. `more`: how many other open messages match
   */
  async notice({ taskId } = {}) {
    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, '/dispatch/notice', 'GET', {
      query: { taskId },
    });
  }

  /**
   * "I checked, same caller": the agent asked who is calling. Recorded with
   * who pressed it. Needs to be on the task.
   * @param {Object} options
   * @param {string} options.taskId - the new contact
   * @returns {Promise<{notice: Object}>} the notice, now with `dispatchId`.
   *   409 `nothing_to_check` when no message with that number is open
   */
  async confirmSameCaller({ taskId } = {}) {
    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, '/dispatch/notice/checked', 'POST', {
      body: { taskId },
    });
  }

  /**
   * The messages of one task, the newest first.
   * @param {Object} options
   * @param {string} options.taskId
   * @returns {Promise<{items: Array<Object>}>}
   */
  async list({ taskId } = {}) {
    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, '/dispatch', 'GET', { query: { taskId } });
  }

  /**
   * Every open on-call message of the account that the caller may see (the
   * CC Profiles they can read): nobody accepted yet, or accepted and still
   * waiting for Done. For a list such as the On-call view of the Tasks page.
   * What needs a person comes first, then by urgency, then the oldest;
   * messages that only wait for the client's office come last.
   * @returns {Promise<{items: Array<Object>, hasMore: boolean, limit: number,
   *   needsSomeone: number}>} `hasMore`: more are open than `limit`.
   *   `needsSomeone`: how many items have `needs`. An item is
   *   `{ id, rev, taskId, engagementSessionId, client: { id, name }, urgency,
   *   typeName, state: 'active' | 'accepted', goesTo, office: null |
   *   { hold, sendsAt }, sentBy, sentAt, waitingFor, waitingLevel, accepted:
   *   null | { by, at, via }, done, next: null | { at, what }, returned,
   *   problems, needs, task: null | { id, subject, type, status, queueId,
   *   workerId } }`. `needs` is null, or why a person has to look: question
   *   (the person on call asked one), nobodyReached, notSent or
   *   remindersOver. People are `{ type, id, name }`. Never a number, an
   *   address or the words of a message
   */
  async listOpen() {
    return internalRequest(this.sdk, '/dispatch/open', 'GET');
  }

  /**
   * @param {string} id
   * @returns {Promise<Object>} the message
   */
  async get(id) {
    return internalRequest(this.sdk, this._id(id), 'GET');
  }

  /**
   * Stop an open message. Its links stop working.
   * @param {string} id
   * @param {Object} options
   * @param {string} options.reason
   * @returns {Promise<Object>} the message, with `changed`
   */
  async stop(id, { reason } = {}) {
    return internalRequest(this.sdk, `${this._id(id)}/stop`, 'POST', {
      body: { reason },
    });
  }

  /**
   * Record that someone the message was sent to accepted it by phone.
   * @param {string} id
   * @param {Object} options
   * @param {'user'|'contact'} options.personType
   * @param {string} options.personId - one of the message's `askedPeople`
   * @returns {Promise<Object>} the message, with `changed`. 409
   *   `dispatch_already_accepted` when someone else accepted first
   */
  async accept(id, { personType, personId } = {}) {
    return internalRequest(this.sdk, `${this._id(id)}/accept`, 'POST', {
      body: { personType, personId },
    });
  }

  /**
   * Record Done for the person who accepted, told by phone: `can.recordDone`.
   * Only where the CC Profile asks for Done. What to fill in is `done.form`
   * of the message: `outcomes`, `note` (off, optional, required) and
   * `elements`, the questions as script page fields.
   * @param {string} id
   * @param {Object} options
   * @param {string} [options.outcome] - one of `done.form.outcomes`
   * @param {string} [options.note]
   * @param {Object} [options.answers] - by question key (`element.name`)
   * @returns {Promise<Object>} the message, with `changed`. 400 when
   *   something asked for is missing or does not fit: the message says
   *   what, in plain words. 409 `dispatch_not_accepted`,
   *   `dispatch_done_not_asked`, `dispatch_already_stopped`
   */
  async done(id, { outcome, note, answers } = {}) {
    return internalRequest(this.sdk, `${this._id(id)}/done`, 'POST', {
      body: { outcome, note, answers },
    });
  }

  /**
   * Add a line to an open message, or answer a question of the person on call
   * (a line in `updates` with `kind: 'question'`). They are told of an answer.
   * @param {string} id
   * @param {Object} options
   * @param {string} options.text
   * @param {string} options.key - the same key again adds nothing
   * @param {string} [options.answerTo] - the `key` of the question
   * @returns {Promise<Object>} the message, with `changed`
   */
  async update(id, { text, key, answerTo } = {}) {
    return internalRequest(this.sdk, `${this._id(id)}/update`, 'POST', {
      body: answerTo ? { text, key, answerTo } : { text, key },
    });
  }

  /**
   * Try again what the message says did not happen: `can.tryAgain`.
   * @param {string} id
   * @returns {Promise<Object>} the message
   */
  async retry(id) {
    return internalRequest(this.sdk, `${this._id(id)}/retry`, 'POST', {
      body: {},
    });
  }

  /**
   * Send a message to the office now that waits for the office to open or for
   * the daily summary: `can.sendNow`. Also after the task is completed.
   * @param {string} id
   * @returns {Promise<Object>} the message, with `changed` (false: it was
   *   already sent, or is being sent)
   */
  async sendNow(id) {
    return internalRequest(this.sdk, `${this._id(id)}/send-now`, 'POST', {
      body: {},
    });
  }
}
