import { internalRequest } from "../base.js";
import { ServiceProfilesOnCallFilesService } from "./serviceProfilesOnCallFiles.js";

/**
 * @typedef {Object} OnCallPerson
 * @property {'user'|'contact'} type - staff, or a contact without a login
 * @property {string} id
 */

/**
 * @typedef {Object} OnCallAddress - a saved number or email of a contact
 * @property {string} id
 * @property {string} address
 * @property {string|null} extension
 * @property {boolean} isMain
 * @property {boolean} isUnverified - the person never proved it is theirs
 */

/**
 * @typedef {Object} OnCallRotation
 * @property {'weekly'|'daily'|'weekdaysWeekends'|'samePerson'} pattern
 * @property {string} timezone - IANA name. Turns change hands at local time
 * @property {OnCallPerson[]} members - in order. The first takes the first turn
 * @property {number} [handoverDay] - 0 (Sunday) to 6. Default 1
 * @property {string} [handoverTime] - '08:00' (the default)
 * @property {boolean} [hasBackup] - the next in line is the backup
 * @property {{startDay?: number, startTime?: string, members: OnCallPerson[]}}
 *   [weekend] - only for weekdaysWeekends, with its own order
 */

/**
 * @typedef {Object} OnCallFallback - what happens when nobody is on call
 * @property {'operators'|'person'|'number'} kind
 * @property {'user'|'contact'} [personType]
 * @property {string} [personId]
 * @property {string} [number]
 */

/**
 * @typedef {Object} OnCallLink - a private calendar link. `url` is only given
 *   to the person who made it
 * @property {boolean} exists
 * @property {boolean} madeByYou
 * @property {string|null} url - path on the API host
 */

/**
 * @typedef {Object} OnCallRequest - someone is asked to take a turn. Nothing
 *   changes until its status is active
 * @property {string} id
 * @property {string} scheduleId
 * @property {string} roleName
 * @property {string} timezone
 * @property {'first'|'backup'} level
 * @property {'requested'|'waitingApproval'|'declined'} status - declined: by
 *   everyone who was asked
 * @property {string} startAt - it ends by itself when this comes
 * @property {string} endAt
 * @property {{startAt: string, endAt: string}|null} swap - the turn the person
 *   who asks takes in return
 * @property {{type: string, id: string, name: string}|null} asker - null: a
 *   time that nobody has
 * @property {{type: string, id: string, name: string}|null} askedBy - who sent it
 * @property {string} askedAt
 * @property {boolean} isEveryone
 * @property {Array<{type: string, id: string, name: string,
 *   hasDeclined: boolean}>} people
 * @property {{type: string, id: string, name: string}|null} acceptedBy
 */

/**
 * On-call roles of a CC Profile: `sdk.serviceProfiles.onCall`.
 *
 * Reading needs `serviceprofile:profile:read`, changing needs
 * `taskrouter:cc:manage`. Several CC Profiles can use one role. The role itself
 * is changed only by someone who may change all of them (403
 * `oncall_not_all_clients`). Every change sends the `version` that was loaded
 * and gets a 409 `version_conflict` when someone else saved first. A lookup
 * that fails is a 503, never an empty answer.
 */
export class ServiceProfilesOnCallService {
  constructor(sdk) {
    this.sdk = sdk;
    this.files = new ServiceProfilesOnCallFilesService(sdk);
  }

  _request(ids, path, method, params) {
    this.sdk.validateParams(
      ids,
      Object.fromEntries(
        Object.keys(ids).map((key) => [
          key,
          { type: "string", required: true },
        ]),
      ),
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${ids.profileId}/onCall${path}`,
      method,
      params,
    );
  }

  /**
   * The roles of a CC Profile and who is on call now.
   * @param {string} profileId
   * @returns {Promise<{items: Array<Object>, checkedAt: string}>} items:
   *   scheduleId, name, coverage, fallback, canManage, canEdit, now
   *   { state, first, backup, ... }. A contact in first or backup has
   *   phone { number, second? }: null without a number, couldNotCheck when it could not
   *   be read. With canManage also version, usedBy, hasOtherClients,
   *   isLastOpenClient. With canEdit also requests: open ones for cover
   *   (OnCallRequest)
   */
  async list(profileId) {
    return this._request({ profileId }, "", "GET");
  }

  /**
   * One role with its pattern, dated changes and, for an editor, `nextStart`,
   * `warnings`, `coverApproval` and the open `requests` for cover
   * (OnCallRequest).
   * @param {string} profileId
   * @param {string} scheduleId
   * @returns {Promise<Object>}
   */
  async get(profileId, scheduleId) {
    return this._request({ profileId, scheduleId }, `/${scheduleId}`, "GET");
  }

  /**
   * Who is on call over a period, for the calendar of a role.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {{from?: string, to?: string}} [period] - ISO times, up to 400 days.
   *   Default: the next six weeks
   * @returns {Promise<{scheduleId: string, name: string, timezone: string,
   *   segments: Array<Object>, holidays: Array<{date: string, name: string}>}>}
   */
  async shifts(profileId, scheduleId, period = {}) {
    return this._request(
      { profileId, scheduleId },
      `/${scheduleId}/shifts`,
      "GET",
      { query: period },
    );
  }

  /**
   * Roles of other CC Profiles that this one could use too. Only roles the
   * caller may change in full.
   * @param {string} profileId
   * @param {{search?: string}} [options]
   * @returns {Promise<{items: Array<{scheduleId: string, name: string,
   *   version: number, usedBy: Array<Object>}>}>}
   */
  async listAvailable(profileId, options = {}) {
    return this._request({ profileId }, "/available", "GET", {
      query: options,
    });
  }

  /**
   * Set up a role.
   * @param {string} profileId
   * @param {Object} role
   * @param {string} role.name
   * @param {OnCallRotation} role.rotation
   * @param {'always'|'officeClosed'} [role.coverage]
   * @param {OnCallFallback} [role.fallback]
   * @param {string} [role.startAt] - ISO time. Default now
   * @param {boolean} [role.coverApproval] - an editor must approve cover that
   *   staff agree on. Default false
   * @returns {Promise<{scheduleId: string}>}
   */
  async create(profileId, role) {
    return this._request({ profileId }, "", "POST", { body: role });
  }

  /**
   * The next six weeks of a pattern before saving it.
   * @param {string} profileId
   * @param {Object} draft
   * @param {OnCallRotation} draft.rotation
   * @param {string} [draft.scheduleId] - the role being changed
   * @param {'always'|'officeClosed'} [draft.coverage]
   * @param {string} [draft.startAt]
   * @returns {Promise<{startsAt: string, segments: Array<Object>,
   *   changesToCheck: number, requestsToEnd: number, warnings: Array<{code: string,
   *   message: string}>}>}
   */
  async preview(profileId, draft) {
    return this._request({ profileId }, "/preview", "POST", { body: draft });
  }

  /**
   * Change the name, the approval of cover or the pattern. A new pattern starts at the next
   * changeover unless `startAt` is given, and never changes the past.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {{version: number, name?: string, rotation?: OnCallRotation,
   *   startAt?: string, coverApproval?: boolean}} changes
   * @returns {Promise<{scheduleId: string, version: number,
   *   startsAt: string|null}>}
   */
  async update(profileId, scheduleId, changes) {
    return this._request({ profileId, scheduleId }, `/${scheduleId}`, "PATCH", {
      body: changes,
    });
  }

  /**
   * Use a role of another CC Profile here too. A contact that belongs to one
   * client blocks this: 409 `oncall_contact_of_one_client` with `people`.
   * @param {string} profileId
   * @param {{scheduleId: string, version: number,
   *   coverage?: 'always'|'officeClosed', fallback?: OnCallFallback}} options
   * @returns {Promise<{scheduleId: string, version: number}>}
   */
  async use(profileId, options) {
    return this._request({ profileId }, "/use", "POST", { body: options });
  }

  /**
   * When this CC Profile is covered, and what happens if nobody is on. The
   * others that use the role do not change.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {{version: number, coverage?: 'always'|'officeClosed',
   *   fallback?: OnCallFallback}} settings
   * @returns {Promise<{scheduleId: string, version: number}>}
   */
  async updateClient(profileId, scheduleId, settings) {
    return this._request(
      { profileId, scheduleId },
      `/${scheduleId}/client`,
      "PATCH",
      { body: settings },
    );
  }

  /**
   * Stop using a role here. The others that use it carry on.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {{version: number, keepCopy?: boolean}} options - keepCopy: this CC
   *   Profile gets its own copy with the same turns and changes
   * @returns {Promise<{scheduleId: string|null, removed: boolean}>}
   *   scheduleId: the copy
   */
  async stopUsing(profileId, scheduleId, options) {
    return this._request(
      { profileId, scheduleId },
      `/${scheduleId}`,
      "DELETE",
      { query: options },
    );
  }

  /**
   * Someone else takes calls from a time to a time. 409 `oncall_shift_overlap`
   * when another change covers it, repeat with `replace: true`.
   *
   * With `level: 'plannedOff'` no one is on call then, on purpose, for first
   * and backup. `person` is who to contact in an emergency, without one the
   * agent takes a message. `note` is for the agent. The 409 names the covers,
   * trades and requests that end. removeShift() ends it early.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {{version: number, person?: OnCallPerson, startAt?: string,
   *   endAt: string, level?: 'first'|'backup'|'plannedOff', note?: string,
   *   replace?: boolean}} shift - startAt: default now. person: required,
   *   except with plannedOff
   * @returns {Promise<{scheduleId: string, shiftId: string, version: number,
   *   isContactTold?: false}>} isContactTold false: the person for emergencies
   *   has no portal access for this client, so somebody has to tell them
   */
  async addShift(profileId, scheduleId, shift) {
    return this._request(
      { profileId, scheduleId },
      `/${scheduleId}/shifts`,
      "POST",
      { body: shift },
    );
  }

  /**
   * Two people trade turns, saved together or not at all. 409
   * `oncall_shift_overlap` when a change already covers one of the turns, 409
   * `oncall_turn_not_theirs` when a turn is not theirs any more.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {{version: number, level?: 'first'|'backup',
   *   turns: Array<{person: OnCallPerson, startAt?: string, endAt: string,
   *   note?: string}>}} trade - turns: the two turns, each with the person who
   *   takes it. startAt: default now
   * @returns {Promise<{scheduleId: string, shiftIds: string[],
   *   version: number}>}
   */
  async tradeShifts(profileId, scheduleId, trade) {
    return this._request(
      { profileId, scheduleId },
      `/${scheduleId}/trades`,
      "POST",
      { body: trade },
    );
  }

  /**
   * Back to the normal turn. A change that is running ends now.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {string} shiftId
   * @param {{version: number}} options
   * @returns {Promise<{scheduleId: string, version: number}>}
   */
  async removeShift(profileId, scheduleId, shiftId, options) {
    return this._request(
      { profileId, scheduleId, shiftId },
      `/${scheduleId}/shifts/${shiftId}`,
      "DELETE",
      { query: options },
    );
  }

  /**
   * Ask the staff on the role to take a time: for one that nobody has, or for
   * someone who cannot ask in Unbound. Whoever has it now stays on call until
   * someone accepts. 409 `oncall_already_asked`.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {{level?: 'first'|'backup', startAt: string, endAt: string,
   *   people?: string[]}} request - startAt: still to come. people: user ids.
   *   Default everyone on the role
   * @returns {Promise<{requestId: string, asked: string[]}>} asked: names
   */
  async askForCover(profileId, scheduleId, request) {
    return this._request(
      { profileId, scheduleId },
      `/${scheduleId}/requests`,
      "POST",
      { body: request },
    );
  }

  /**
   * Approve cover that someone accepted. Only now the schedule changes. 409
   * `oncall_request_over` when it no longer fits.
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {string} requestId
   * @returns {Promise<{status: string}>}
   */
  async approveCover(profileId, scheduleId, requestId) {
    return this._request(
      { profileId, scheduleId, requestId },
      `/${scheduleId}/requests/${requestId}/approve`,
      "POST",
    );
  }

  /**
   * Stop a request for cover, or say no to one that waits for approval.
   * @returns {Promise<{status: string}>}
   */
  async cancelCover(profileId, scheduleId, requestId) {
    return this._request(
      { profileId, scheduleId, requestId },
      `/${scheduleId}/requests/${requestId}`,
      "DELETE",
    );
  }

  /**
   * The private calendar link of a role, for this CC Profile alone.
   * @param {string} profileId
   * @param {string} scheduleId
   * @returns {Promise<OnCallLink>}
   */
  async getLink(profileId, scheduleId) {
    return this._request(
      { profileId, scheduleId },
      `/${scheduleId}/link`,
      "GET",
    );
  }

  /**
   * @param {string} profileId
   * @param {string} scheduleId
   * @param {{replace?: boolean}} [options] - replace: a new address, the old
   *   one stops at once
   * @returns {Promise<OnCallLink>}
   */
  async createLink(profileId, scheduleId, options = {}) {
    return this._request(
      { profileId, scheduleId },
      `/${scheduleId}/link`,
      "POST",
      { body: options },
    );
  }

  /** @returns {Promise<OnCallLink>} */
  async deleteLink(profileId, scheduleId) {
    return this._request(
      { profileId, scheduleId },
      `/${scheduleId}/link`,
      "DELETE",
    );
  }

  _personLink(profileId, person, method, params) {
    const personType = person?.type;
    const personId = person?.id;
    return this._request(
      { profileId, personType, personId },
      `/people/${personType}/${personId}/link`,
      method,
      params,
    );
  }

  /**
   * The private link to everything one person is on call for. Making it needs
   * someone who can see every client that person covers.
   * @param {string} profileId - one where the person is on a role
   * @param {OnCallPerson} person
   * @returns {Promise<OnCallLink>}
   */
  async getPersonLink(profileId, person) {
    return this._personLink(profileId, person, "GET");
  }

  /**
   * @param {string} profileId
   * @param {OnCallPerson} person
   * @param {{replace?: boolean}} [options]
   * @returns {Promise<OnCallLink>}
   */
  async createPersonLink(profileId, person, options = {}) {
    return this._personLink(profileId, person, "POST", { body: options });
  }

  /** @returns {Promise<OnCallLink>} */
  async deletePersonLink(profileId, person) {
    return this._personLink(profileId, person, "DELETE");
  }

  _personReach(profileId, person, method, params) {
    const personType = person?.type;
    const personId = person?.id;
    return this._request(
      { profileId, personType, personId },
      `/people/${personType}/${personId}/reach`,
      method,
      params,
    );
  }

  /**
   * Which number or email a person on call is reached on. Staff are shown
   * without their number: { callTo, rings, hasMobile, hasExtension }.
   * @param {string} profileId - one where the person is on call
   * @param {OnCallPerson} person
   * @returns {Promise<{person: OnCallPerson, canEdit: boolean,
   *   phones: OnCallAddress[], emails: OnCallAddress[],
   *   ways: Object<string, {id: string|null, isChosen: boolean}>,
   *   problems: string[]}>} ways: call, callSecond, text and email. problems:
   *   cannotCall, cannotText, cannotEmail, textToLandline, callHasExtension,
   *   lastTextFailed, lastEmailFailed
   */
  async getPersonReach(profileId, person) {
    return this._personReach(profileId, person, "GET");
  }

  /**
   * Needs someone who may change on-call for every client that uses the
   * person, else 403 `view_only`.
   * A contact: { choices }. Staff: { callTo }, where their calls ring when
   * they are on call. It is the field they set themselves on My on-call, the
   * last change wins, and nothing else of a staff member can be changed here.
   * @param {string} profileId
   * @param {OnCallPerson} person
   * @param {{choices?: Object<string, {id: string}|{address: string}|null>,
   *   callTo?: 'unbound'|'mobile'}} change - choices, by way. id: one of
   *   theirs. address: a new one, used at once and unverified. null: nothing
   *   chosen, the main one is used. callTo: 400 when they have no mobile
   *   number saved ('mobile') or no extension ('unbound')
   */
  async savePersonReach(profileId, person, { choices, callTo } = {}) {
    const body = person?.type === "user" ? { callTo } : { choices };
    return this._personReach(profileId, person, "PUT", { body });
  }

  /**
   * Everyone on a role, and whether they can be called, texted and emailed.
   * @returns {Promise<{items: Array<{type: string, id: string, name: string,
   *   canCall: boolean, canText: boolean, canEmail: boolean,
   *   hasTextFailed: boolean, hasEmailFailed: boolean}>}>} failed: the last one
   *   did not arrive
   */
  async listReach(profileId, scheduleId) {
    return this._request(
      { profileId, scheduleId },
      `/${scheduleId}/reach`,
      "GET",
    );
  }
}

export default ServiceProfilesOnCallService;
