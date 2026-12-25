import { internalRequest } from '../base.js';

const BASE = '/portal-clients/on-call';

// The On-call area of a customer portal: messages somebody was sent while on
// call, own shifts, and cover. Every method takes `headers`, for a portal
// server that calls for its visitor.
//
// Construct the SDK with the portal session token. `message`, `open` and
// `answer` also take the `pass` of `enterCode` as the token; it is good for
// that one message and nothing else. Shifts and cover need the on-call part
// of a client this portal shows, else 403 `not_on_call`.
export class PortalOnCallService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  _call(method, path, { headers = {}, body } = {}) {
    const params = { headers: { ...headers } };
    if (method === 'POST' || method === 'PUT') params.body = body || {};
    return internalRequest(this.sdk, `${BASE}${path}`, method, params);
  }

  _path(kind, id, action = '') {
    this.sdk.validateParams({ id }, { id: { type: 'string', required: true } });
    return `/${kind}/${encodeURIComponent(id)}${action}`;
  }

  /**
   * What the link of a text or email leads to. Works signed in and signed out.
   * @param {string} token - the `t` of the link. Keep it out of addresses
   * @param {Object} [options]
   * @param {Object} [options.headers]
   * @returns {Promise<Object>} `{ state: 'message', id }`, `{ state: 'cover' }`,
   *   `{ state: 'otherPerson' }`, `{ state: 'over' }` or `{ state: 'signIn',
   *   canUseCode, sentTo: 'text'|'email'|null }`
   */
  async openLink(token, { headers } = {}) {
    return this._call('POST', '/link', { headers, body: { token } });
  }

  /**
   * Ask for a one-time code, for somebody without a sign-in. The answer is the
   * same whether one was sent or not.
   * @param {string} token
   * @param {Object} [options]
   * @returns {Promise<{asked: true}>}
   */
  async askCode(token, { headers } = {}) {
    return this._call('POST', '/link/code', { headers, body: { token } });
  }

  /**
   * @param {Object} options
   * @param {string} options.token
   * @param {string} options.code
   * @param {Object} [options.headers]
   * @returns {Promise<{id: string, pass: string}>} 400 `code_wrong`, 429 after
   *   too many tries
   */
  async enterCode({ token, code, headers } = {}) {
    return this._call('POST', '/link/check', { headers, body: { token, code } });
  }

  /**
   * Own messages: the open ones, and those accepted that can still be read.
   * @returns {Promise<{items: Array<Object>}>}
   */
  async messages({ headers } = {}) {
    return this._call('GET', '/messages', { headers });
  }

  /**
   * One message. Reading it does not count as opening it.
   * @param {string} id
   * @returns {Promise<Object>} `{ id, rev, state, client, role, urgency,
   *   sentAt, fromName, text, callbackNumber, fields, answers, lines, answer,
   *   onCallUntil, timezone, acceptedAt, readableUntil, can: { accept, decline,
   *   ask }, asksForDone, done }`. done: the form to fill in once they
   *   accepted, `{ outcomes, note, noteMax, elements }`, or null. When it is
   *   over, taken, stopped or done only `{ id, rev, state, at }`
   */
  async message(id, { headers } = {}) {
    return this._call('GET', this._path('messages', id), { headers });
  }

  /** Save that they opened it, and return it. */
  async open(id, { headers } = {}) {
    return this._call('POST', this._path('messages', id, '/open'), { headers });
  }

  /**
   * @param {string} id
   * @param {Object} options
   * @param {'accept'|'decline'|'question'|'done'} options.answer
   * @param {string} [options.text] - the question
   * @param {string} [options.key] - the same key again adds nothing
   * @param {string} [options.outcome] - outcome, note and answers: of Done
   * @param {string} [options.note]
   * @param {number} [options.choice] - in the place of answer: the `key` of
   *   one of the message's own answers (`message.responses`). 400
   *   `dispatch_answer_notOffered` when the message does not have it
   * @param {Object} [options.answers] - `{ [element name]: value }`, several
   *   choices as a list
   * @returns {Promise<Object>} the message. After Done also `isSaved`: false
   *   when it was done already with something else. 400 with `body.field` when
   *   a part of Done does not fit. 409 `dispatch_already_accepted`,
   *   `dispatch_already_completed`, `dispatch_already_stopped` or
   *   `dispatch_not_yours`
   */
  async answer(
    id,
    { answer, choice, text, key, outcome, note, answers, headers } = {},
  ) {
    return this._call('POST', this._path('messages', id, '/answer'), {
      headers,
      body: { answer, choice, text, key, outcome, note, answers },
    });
  }

  /**
   * Own shifts, who took one over, and requests for cover. The shape of
   * `sdk.calendar.getMyOnCall`, each with the `timezone` to show it in.
   * @returns {Promise<{turns, covered, requests, asked, checkedAt}>}
   */
  async shifts({ headers } = {}) {
    return this._call('GET', '/shifts', { headers });
  }

  /** Who can be asked to cover on this role. */
  async peopleToAsk(scheduleId, { headers } = {}) {
    return this._call('GET', this._path('roles', scheduleId, '/people'), {
      headers,
    });
  }

  /**
   * Ask others to cover a turn or a part of it. Whoever asks stays on call
   * until somebody accepts.
   * @param {string} scheduleId
   * @param {Object} request - `{ startAt, endAt, level, people, swap, note }`
   * @returns {Promise<{requestId: string, asked: string[]}>}
   */
  async askForCover(scheduleId, { headers, ...request } = {}) {
    return this._call('POST', this._path('roles', scheduleId, '/requests'), {
      headers,
      body: request,
    });
  }

  async acceptCover(requestId, { headers } = {}) {
    return this._call('POST', this._path('requests', requestId, '/accept'), {
      headers,
    });
  }

  async declineCover(requestId, { headers } = {}) {
    return this._call('POST', this._path('requests', requestId, '/decline'), {
      headers,
    });
  }

  /** Take back an own request nobody accepted yet. */
  async cancelCover(requestId, { headers } = {}) {
    return this._call('DELETE', this._path('requests', requestId), { headers });
  }

  /**
   * The numbers and emails they are reached on while on call. The shape of
   * `sdk.serviceProfiles.onCall.getPersonReach`, without person and canEdit,
   * with `texts` about the number for texts: `{ hasAgreed, wasStopped,
   * startNumber }`, or null without one. wasStopped: they agreed once and it
   * was taken back, by STOP or by their phone company. Then our texts stay
   * blocked until they text START to startNumber
   */
  async reach({ headers } = {}) {
    return this._call('GET', '/reach', { headers });
  }

  /**
   * Choose between saved ones. A new one needs a code first.
   * @param {Object} options
   * @param {Object} options.choices - `{ call, callSecond, text, email }`, each
   *   `{ id }`, or null for the main one. Only the ones named change
   */
  async saveReach({ choices, headers } = {}) {
    return this._call('PUT', '/reach', { headers, body: { choices } });
  }

  /**
   * Send a one-time code to a new number or email.
   * @param {Object} options
   * @param {'phone'|'email'} options.type
   * @param {string} options.address
   * @param {string[]} [options.uses] - call, callSecond, text or email
   * @returns {Promise<{asked: true}>} 400 `code_not_sent`, `code_over`
   */
  async askReachCode({ type, address, uses, headers } = {}) {
    return this._call('POST', '/reach/code', {
      headers,
      body: { type, address, uses },
    });
  }

  /**
   * The same again with the code. It is saved and used from now on, and what
   * was used before is told.
   * @returns {Promise<Object>} as `reach`. 400 `code_wrong`
   */
  async confirmReach({ type, address, uses, code, headers } = {}) {
    return this._call('POST', '/reach/confirm', {
      headers,
      body: { type, address, uses, code },
    });
  }

  /**
   * "I agree to texts", for a number that somebody else entered.
   * @param {Object} options
   * @param {string} options.id - the number they were shown (`ways.text.id`)
   * @returns {Promise<Object>} as `reach`, `texts.wasStopped` as it was before.
   *   409 `number_changed`: another number is used for texts by now
   */
  async agreeToTexts({ id, headers } = {}) {
    return this._call('POST', '/reach/agree', { headers, body: { id } });
  }

  /**
   * Send a test to the number or email that is used now. 3 an hour.
   * @param {Object} options
   * @param {'text'|'email'} options.way
   * @returns {Promise<{sent: true}>} 400 `nothing_saved`, `test_not_sent`
   */
  async sendReachTest({ way, headers } = {}) {
    return this._call('POST', '/reach/test', { headers, body: { way } });
  }

  /**
   * A token for the live channel, for somebody who is in only through a client.
   * @returns {Promise<{token: string, expiresIn: number}>}
   */
  async socketToken({ headers } = {}) {
    return this._call('POST', '/socket-token', { headers });
  }
}

export default PortalOnCallService;
