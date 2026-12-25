import { internalRequest } from '../base.js';

// Native calendar. Office 365 is a later provider on the same sync-link API.
export class CalendarService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  async listCalendars() {
    return internalRequest(this.sdk, '/calendar/calendars', 'GET', {});
  }

  async createCalendar(body) {
    this.sdk.validateParams(
      { body },
      { body: { type: 'object', required: true } },
    );
    return internalRequest(this.sdk, '/calendar/calendars', 'POST', { body });
  }

  async updateCalendar(id, body) {
    this.sdk.validateParams(
      { id, body },
      {
        id: { type: 'string', required: true },
        body: { type: 'object', required: true },
      },
    );
    return internalRequest(this.sdk, `/calendar/calendars/${id}`, 'PUT', {
      body,
    });
  }

  async deleteCalendar(id) {
    this.sdk.validateParams(
      { id },
      { id: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, `/calendar/calendars/${id}`, 'DELETE', {});
  }

  async listShares(id) {
    this.sdk.validateParams(
      { id },
      { id: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/calendar/calendars/${id}/shares`,
      'GET',
      {},
    );
  }

  async replaceShares(id, shares) {
    this.sdk.validateParams(
      { id, shares },
      {
        id: { type: 'string', required: true },
        shares: { type: 'array', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/calendar/calendars/${id}/shares`,
      'PUT',
      { body: { shares } },
    );
  }

  async mintFeed(id) {
    this.sdk.validateParams(
      { id },
      { id: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/calendar/calendars/${id}/feed`,
      'POST',
      {},
    );
  }

  async revokeFeed(id) {
    this.sdk.validateParams(
      { id },
      { id: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/calendar/calendars/${id}/feed`,
      'DELETE',
      {},
    );
  }

  /**
   * The caller's own private link to their on-call shifts. Their shifts are
   * also in listEvents, with kind 'onCall' (view only).
   * @returns {Promise<{exists: boolean, madeByYou: boolean, url: string|null}>}
   */
  async getOnCallLink() {
    return internalRequest(this.sdk, '/calendar/onCall/link', 'GET');
  }

  /**
   * @param {{replace?: boolean}} [options] - replace: a new address, the old
   *   one stops at once
   * @returns {Promise<{exists: boolean, madeByYou: boolean, url: string|null}>}
   */
  async createOnCallLink(options = {}) {
    return internalRequest(this.sdk, '/calendar/onCall/link', 'POST', {
      body: options,
    });
  }

  async deleteOnCallLink() {
    return internalRequest(this.sdk, '/calendar/onCall/link', 'DELETE');
  }

  /**
   * My on-call: the caller's own turns in the next eight weeks, what they asked
   * for and what they are asked. No access to a CC Profile is needed.
   * @returns {Promise<{turns: Array<{scheduleId: string, roleName: string,
   *   timezone: string, level: 'first'|'backup', startAt: string,
   *   endAt: string|null, hasStarted: boolean, isOnNow: boolean,
   *   isChange: boolean, canAsk: boolean,
   *   clients: Array<{id: string, name: string}>}>,
   *   requests: import('./serviceProfilesOnCall.js').OnCallRequest[],
   *   asked: Array<import('./serviceProfilesOnCall.js').OnCallRequest &
   *   {warnings: string[]}>, off: Array<{scheduleId: string,
   *   roleName: string, timezone: string, level: 'first'|'backup',
   *   startAt: string, endAt: string|null}>, emergencies:
   *   Array<{scheduleId: string, roleName: string, timezone: string,
   *   startAt: string, endAt: string, isNow: boolean}>, checkedAt: string}>}
   *   endAt null: no end in sight. emergencies: planned times with no one on
   *   call where they are the one to contact, for emergencies only. off: their turns during which no one is on call, on
   *   purpose
   */
  async getMyOnCall() {
    return internalRequest(this.sdk, '/calendar/onCall', 'GET');
  }

  /**
   * Whether the caller is on an on-call schedule, or is asked for cover now.
   * Much lighter than getMyOnCall: for a menu.
   * @returns {Promise<{hasOnCall: boolean}>}
   */
  async hasOnCall() {
    return internalRequest(this.sdk, '/calendar/onCall/exists', 'GET');
  }

  /**
   * How they are reached themself while on call.
   * @returns {Promise<{callTo: 'unbound'|'mobile',
   *   rings: 'unbound'|'mobile'|null, hasMobile: boolean, mobile: string|null,
   *   hasExtension: boolean, problems: string[]}>} rings: where a call really
   *   goes. problems: cannotCall, cannotText
   */
  async getMyReach() {
    return internalRequest(this.sdk, '/calendar/onCall/reach', 'GET');
  }

  /** @param {{callTo: 'unbound'|'mobile'}} change */
  async saveMyReach({ callTo } = {}) {
    return internalRequest(this.sdk, '/calendar/onCall/reach', 'PUT', {
      body: { callTo },
    });
  }

  /**
   * Send a one-time code to a new mobile number of their own.
   * @param {string} address
   * @returns {Promise<{asked: true}>}
   */
  async askMyReachCode(address) {
    return internalRequest(this.sdk, '/calendar/onCall/reach/code', 'POST', {
      body: { type: 'phone', address },
    });
  }

  /**
   * Save that number. It is the mobile of their Unbound profile from now on.
   * @param {{address: string, code: string}} proof
   * @returns {Promise<Object>} as `getMyReach`. 400 `code_wrong`
   */
  async confirmMyReach({ address, code } = {}) {
    return internalRequest(this.sdk, '/calendar/onCall/reach/confirm', 'POST', {
      body: { type: 'phone', address, code },
    });
  }

  /**
   * Send a test text to their own saved mobile. 3 an hour.
   * @returns {Promise<{sent: true}>} 400 `nothing_saved`, `test_not_sent`
   */
  async sendMyReachTest() {
    return internalRequest(this.sdk, '/calendar/onCall/reach/test', 'POST', {
      body: { way: 'text' },
    });
  }

  /**
   * Who can be asked on a role the caller is on, with turns to swap.
   * @param {string} scheduleId
   * @returns {Promise<{timezone: string, needsApproval: boolean,
   *   people: Array<{id: string, name: string, turns: Array<{level: string,
   *   startAt: string, endAt: string}>}>}>}
   */
  async listOnCallPeople(scheduleId) {
    this._needId({ scheduleId });
    return internalRequest(
      this.sdk,
      `/calendar/onCall/roles/${scheduleId}/people`,
      'GET',
    );
  }

  /**
   * Ask for cover of the caller's own turn, or of a part of it. They stay on
   * call until someone accepts.
   * @param {string} scheduleId
   * @param {{level?: 'first'|'backup', startAt: string, endAt: string,
   *   people?: string[], swap?: {startAt: string, endAt: string}}} request -
   *   people: user ids. Default everyone on the role. swap: a turn of the one
   *   person who is asked, which the caller takes in return
   * @returns {Promise<{requestId: string, asked: string[]}>} asked: names
   */
  async askForCover(scheduleId, request) {
    this._needId({ scheduleId });
    return internalRequest(
      this.sdk,
      `/calendar/onCall/roles/${scheduleId}/requests`,
      'POST',
      { body: request },
    );
  }

  /**
   * Take a turn the caller is asked for. The first who accepts gets it: 409
   * `oncall_request_over` says who did.
   * @param {string} requestId
   * @returns {Promise<{status: 'active'|'waitingApproval'}>}
   */
  async acceptCover(requestId) {
    this._needId({ requestId });
    return internalRequest(
      this.sdk,
      `/calendar/onCall/requests/${requestId}/accept`,
      'POST',
    );
  }

  /** @returns {Promise<{status: 'requested'|'declined'}>} */
  async declineCover(requestId) {
    this._needId({ requestId });
    return internalRequest(
      this.sdk,
      `/calendar/onCall/requests/${requestId}/decline`,
      'POST',
    );
  }

  /** The caller stops their own request, until someone accepts. */
  async cancelCover(requestId) {
    this._needId({ requestId });
    return internalRequest(
      this.sdk,
      `/calendar/onCall/requests/${requestId}`,
      'DELETE',
    );
  }

  /**
   * On-call messages the caller was sent: the open ones, and those they
   * accepted and can still read. Needs Dispatch on for the account. The shape
   * of a message is that of `sdk.portalClients.onCall.message`.
   * @returns {Promise<{items: Array<Object>}>}
   */
  async listOnCallMessages() {
    return internalRequest(this.sdk, '/calendar/onCall/messages', 'GET');
  }

  /**
   * What the link of a text or email leads to, for the signed-in user.
   * @param {string} token - the `t` of the link
   * @returns {Promise<{state: 'message'|'otherPerson', id?: string}>}
   */
  async openOnCallMessageLink(token) {
    this._needId({ token });
    return internalRequest(this.sdk, '/calendar/onCall/messages/link', 'POST', {
      body: { token },
    });
  }

  async getOnCallMessage(id) {
    return internalRequest(this.sdk, this._messagePath(id), 'GET');
  }

  /** Save that the caller opened it, and return it. */
  async openOnCallMessage(id) {
    return internalRequest(this.sdk, `${this._messagePath(id)}/open`, 'POST');
  }

  /**
   * @param {string} id
   * @param {{answer: 'accept'|'decline'|'question'|'done', text?: string,
   *   key?: string, outcome?: string, note?: string, answers?: Object}} answer
   *   text and key: of the question. outcome, note and answers: of Done.
   *   choice: in the place of answer, the `key` of one of the message's own
   *   answers (`message.responses`, null when it has the three of always).
   *   400 `dispatch_answer_notOffered` when the message does not have it
   * @returns {Promise<Object>} the message. After Done also `isSaved`: false
   *   when it was done already with something else. 400 with `body.field` when
   *   a part of Done does not fit, 409 `dispatch_already_<state>` when it is
   *   too late
   */
  async answerOnCallMessage(
    id,
    { answer, choice, text, key, outcome, note, answers } = {},
  ) {
    return internalRequest(this.sdk, `${this._messagePath(id)}/answer`, 'POST', {
      body: { answer, choice, text, key, outcome, note, answers },
    });
  }

  _messagePath(id) {
    this._needId({ id });
    return `/calendar/onCall/messages/${encodeURIComponent(id)}`;
  }

  _needId(params) {
    const [name] = Object.keys(params);
    this.sdk.validateParams(params, {
      [name]: { type: 'string', required: true },
    });
  }

  async listEvents({ calendarIds, from, to, expand, q } = {}) {
    const query = {};
    if (calendarIds) {
      query.calendarIds = Array.isArray(calendarIds)
        ? calendarIds.join(',')
        : calendarIds;
    }
    if (from) query.from = from;
    if (to) query.to = to;
    if (expand != null) query.expand = expand ? '1' : '0';
    if (q) query.q = q;
    return internalRequest(this.sdk, '/calendar/events', 'GET', { query });
  }

  async getEvent(id) {
    this.sdk.validateParams(
      { id },
      { id: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, `/calendar/events/${id}`, 'GET', {});
  }

  async createEvent(body) {
    this.sdk.validateParams(
      { body },
      { body: { type: 'object', required: true } },
    );
    return internalRequest(this.sdk, '/calendar/events', 'POST', { body });
  }

  async updateEvent(id, body) {
    this.sdk.validateParams(
      { id, body },
      {
        id: { type: 'string', required: true },
        body: { type: 'object', required: true },
      },
    );
    return internalRequest(this.sdk, `/calendar/events/${id}`, 'PUT', { body });
  }

  async deleteEvent(id, scope, { occurrenceStart, recurrenceId } = {}) {
    this.sdk.validateParams(
      { id },
      { id: { type: 'string', required: true } },
    );
    const query = {};
    if (scope) query.scope = scope;
    if (occurrenceStart) query.occurrenceStart = occurrenceStart;
    if (recurrenceId) query.recurrenceId = recurrenceId;
    return internalRequest(this.sdk, `/calendar/events/${id}`, 'DELETE', {
      query,
    });
  }

  // scope 'this' with occurrenceStart (or recurrenceId) answers one
  // occurrence of a repeating event; otherwise the whole event.
  async rsvp(
    id,
    { partstat, comment, scope, occurrenceStart, recurrenceId } = {},
  ) {
    this.sdk.validateParams(
      { id, partstat },
      {
        id: { type: 'string', required: true },
        partstat: { type: 'string', required: true },
      },
    );
    return internalRequest(this.sdk, `/calendar/events/${id}/rsvp`, 'POST', {
      body: { partstat, comment, scope, occurrenceStart, recurrenceId },
    });
  }

  async proposeTime(id, body) {
    this.sdk.validateParams(
      { id, body },
      {
        id: { type: 'string', required: true },
        body: { type: 'object', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/calendar/events/${id}/propose-time`,
      'POST',
      { body },
    );
  }

  async forwardEvent(id, { emails } = {}) {
    this.sdk.validateParams(
      { id, emails },
      {
        id: { type: 'string', required: true },
        emails: { type: 'array', required: true },
      },
    );
    return internalRequest(this.sdk, `/calendar/events/${id}/forward`, 'POST', {
      body: { emails },
    });
  }

  async freebusy(body) {
    this.sdk.validateParams(
      { body },
      { body: { type: 'object', required: true } },
    );
    return internalRequest(this.sdk, '/calendar/freebusy', 'POST', { body });
  }

  async suggestTime(body) {
    this.sdk.validateParams(
      { body },
      { body: { type: 'object', required: true } },
    );
    return internalRequest(this.sdk, '/calendar/suggest-time', 'POST', { body });
  }

  async importIcs({ calendarId, ics } = {}) {
    this.sdk.validateParams(
      { calendarId, ics },
      {
        calendarId: { type: 'string', required: true },
        ics: { type: 'string', required: true },
      },
    );
    return internalRequest(this.sdk, '/calendar/import', 'POST', {
      body: { calendarId, ics },
    });
  }

  async exportIcs(calendarId) {
    this.sdk.validateParams(
      { calendarId },
      { calendarId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/calendar/calendars/${calendarId}/export.ics`,
      'GET',
      {},
    );
  }

  async getSettings() {
    return internalRequest(this.sdk, '/calendar/settings', 'GET', {});
  }

  async updateSettings(body) {
    this.sdk.validateParams(
      { body },
      { body: { type: 'object', required: true } },
    );
    return internalRequest(this.sdk, '/calendar/settings', 'PUT', { body });
  }

  async getAdminSettings() {
    return internalRequest(this.sdk, '/calendar/admin/settings', 'GET', {});
  }

  async updateAdminSettings(body) {
    this.sdk.validateParams(
      { body },
      { body: { type: 'object', required: true } },
    );
    return internalRequest(this.sdk, '/calendar/admin/settings', 'PUT', { body });
  }

  async listAppPasswords() {
    return internalRequest(this.sdk, '/calendar/app-passwords', 'GET', {});
  }

  async createAppPassword({ label } = {}) {
    this.sdk.validateParams(
      { label },
      { label: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, '/calendar/app-passwords', 'POST', {
      body: { label },
    });
  }

  async deleteAppPassword(id) {
    this.sdk.validateParams(
      { id },
      { id: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/calendar/app-passwords/${id}`,
      'DELETE',
      {},
    );
  }

  async listSyncLinks() {
    return internalRequest(this.sdk, '/calendar/sync-links', 'GET', {});
  }

  async listGoogleCalendars(oauthConnectionId) {
    this.sdk.validateParams(
      { oauthConnectionId },
      { oauthConnectionId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      '/calendar/sync-links/google/calendars',
      'GET',
      { query: { oauthConnectionId } },
    );
  }

  async createSyncLink(body) {
    this.sdk.validateParams(
      { body },
      { body: { type: 'object', required: true } },
    );
    return internalRequest(this.sdk, '/calendar/sync-links', 'POST', { body });
  }

  async updateSyncLink(id, body) {
    this.sdk.validateParams(
      { id, body },
      {
        id: { type: 'string', required: true },
        body: { type: 'object', required: true },
      },
    );
    return internalRequest(this.sdk, `/calendar/sync-links/${id}`, 'PUT', {
      body,
    });
  }

  async deleteSyncLink(id) {
    this.sdk.validateParams(
      { id },
      { id: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, `/calendar/sync-links/${id}`, 'DELETE', {});
  }

  async resync(id) {
    this.sdk.validateParams(
      { id },
      { id: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/calendar/sync-links/${id}/resync`,
      'POST',
      {},
    );
  }

  async inviteFromEmail(emailId, { action, partstat, ics } = {}) {
    this.sdk.validateParams(
      { emailId, action },
      {
        emailId: { type: 'string', required: true },
        action: { type: 'string', required: true },
      },
    );
    const body = { action, partstat };
    if (ics) body.ics = ics;
    return internalRequest(
      this.sdk,
      `/calendar/invites/from-email/${emailId}`,
      'POST',
      { body },
    );
  }

  async listResources() {
    return internalRequest(this.sdk, '/calendar/resources', 'GET', {});
  }

  async createResource(body) {
    this.sdk.validateParams(
      { body },
      { body: { type: 'object', required: true } },
    );
    return internalRequest(this.sdk, '/calendar/resources', 'POST', { body });
  }

  async updateResource(id, body) {
    this.sdk.validateParams(
      { id, body },
      {
        id: { type: 'string', required: true },
        body: { type: 'object', required: true },
      },
    );
    return internalRequest(this.sdk, `/calendar/resources/${id}`, 'PUT', {
      body,
    });
  }

  async deleteResource(id) {
    this.sdk.validateParams(
      { id },
      { id: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, `/calendar/resources/${id}`, 'DELETE', {});
  }
}
