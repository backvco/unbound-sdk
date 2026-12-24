import { at, send } from './portalClientArea.js';

/**
 * The client's own on-call schedule: `sdk.portalClients.schedule`. (Own turns
 * and cover of somebody who is on call are `sdk.portalClients.onCall`.)
 *
 * A manager may change it where `canEdit` is true. Every change sends the
 * `version` that was loaded and gets a 409 `version_conflict` when somebody
 * else saved first. 403 `ask_provider`: only the company itself can do that,
 * and the message says so.
 */
export class PortalClientScheduleService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * @param {string} clientId serviceProfileId
   * @param {object} [options]
   * @param {object} [options.headers] forwarded-host headers
   * @returns {Promise<{items: Array<{id, name, timezone, coverage, fallback, canEdit,
   *   now: {state, until, first, backup, planned}, waiting: number}>, can: object}>}
   *   waiting: covers that wait for approval. state: covered, nobody,
   *   plannedOff (no one on call, on purpose), officeOpen, notUsedYet,
   *   clientClosed or unknown. planned: with plannedOff, { emergency: name of
   *   who is contacted in an emergency or null, note }
   */
  async list(clientId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'on-call'),
      method: 'GET',
      headers,
    });
  }

  /**
   * One schedule with the turns of the next six weeks.
   * @param {string} clientId
   * @param {string} scheduleId id from list()
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   * @returns {Promise<object>} the item of list() with turns,
   *   changes, hasBackup, can. With canEdit also version, warnings, requests,
   *   edit (the turns to start a form with), nextStart and people (who can be
   *   chosen: contacts who can sign in)
   */
  async get(clientId, scheduleId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId, scheduleId },
      path: () => at(clientId, 'on-call', scheduleId),
      method: 'GET',
      headers,
    });
  }

  /**
   * The client's contacts by name, also those with only a phone number.
   * @param {string} clientId
   * @param {string} scheduleId
   * @param {object} what
   * @param {string} what.search at least 2 letters
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   * @returns {Promise<{items: Array<{type, id, name}>}>}
   */
  async findPeople(clientId, scheduleId, { search } = {}, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId, scheduleId, search },
      path: () => at(clientId, 'on-call', scheduleId, 'people'),
      method: 'GET',
      query: { search },
      headers,
    });
  }

  /**
   * The next six weeks as they would be, and what to look at. Saves nothing.
   * @param {string} clientId
   * @param {string} scheduleId
   * @param {object} turns
   * @param {import('./serviceProfilesOnCall.js').OnCallRotation} turns.rotation
   * @param {string} [turns.startAt] ISO time. Default: the next change of turns
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   * @returns {Promise<{startsAt, turns, changesToCheck, requestsToEnd,
   *   warnings}>}
   */
  async preview(
    clientId,
    scheduleId,
    { rotation, startAt } = {},
    { headers } = {},
  ) {
    return send(this.sdk, {
      needs: { clientId, scheduleId },
      path: () => at(clientId, 'on-call', scheduleId, 'preview'),
      method: 'POST',
      body: { rotation, startAt },
      headers,
    });
  }

  /**
   * Who takes turns, and how.
   * @param {string} clientId
   * @param {string} scheduleId
   * @param {object} turns see preview(), and:
   * @param {number} turns.version from get()
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   * @returns {Promise<{startsAt: string}>}
   */
  async saveTurns(
    clientId,
    scheduleId,
    { version, rotation, startAt } = {},
    { headers } = {},
  ) {
    return send(this.sdk, {
      needs: { clientId, scheduleId },
      path: () => at(clientId, 'on-call', scheduleId),
      method: 'PATCH',
      body: { version, rotation, startAt },
      headers,
    });
  }

  /**
   * Somebody else takes calls from a time to a time. 409
   * `oncall_shift_overlap`: there is a change for that time already. Ask, then
   * send `replace: true`.
   *
   * With `level: 'plannedOff'` no one is on call then, on purpose. `person` is
   * who to contact in an emergency, without one a message is taken. `note` is
   * for whoever answers the calls, and is only kept for this level.
   * The answer has `isContactTold: false` when that person cannot sign in here,
   * so somebody has to tell them.
   * @param {string} clientId
   * @param {string} scheduleId
   * @param {object} change
   * @param {number} change.version from get()
   * @param {{type: 'contact', id: string}} [change.person] required, except
   *   with plannedOff
   * @param {string} change.startAt ISO time
   * @param {string} change.endAt ISO time
   * @param {'first'|'backup'|'plannedOff'} [change.level]
   * @param {string} [change.note]
   * @param {boolean} [change.replace]
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   */
  async addChange(
    clientId,
    scheduleId,
    { version, person, startAt, endAt, level, note, replace } = {},
    { headers } = {},
  ) {
    return send(this.sdk, {
      needs: { clientId, scheduleId, startAt, endAt },
      path: () => at(clientId, 'on-call', scheduleId, 'shifts'),
      method: 'POST',
      body: { version, person, startAt, endAt, level, note, replace },
      headers,
    });
  }

  /**
   * Back to the normal turn.
   * @param {string} clientId
   * @param {string} scheduleId
   * @param {string} changeId id in changes of get()
   * @param {object} from
   * @param {number} from.version from get()
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   */
  async removeChange(
    clientId,
    scheduleId,
    changeId,
    { version } = {},
    { headers } = {},
  ) {
    return send(this.sdk, {
      needs: { clientId, scheduleId, changeId },
      path: () => at(clientId, 'on-call', scheduleId, 'shifts', changeId),
      method: 'DELETE',
      query: { version },
      headers,
    });
  }

  /**
   * A cover that somebody accepted and that waits for approval.
   * @param {string} clientId
   * @param {string} scheduleId
   * @param {string} requestId id in requests of get()
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   */
  async approveCover(clientId, scheduleId, requestId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId, scheduleId, requestId },
      path: () =>
        at(clientId, 'on-call', scheduleId, 'requests', requestId, 'approve'),
      method: 'POST',
      headers,
    });
  }

  /** Stops a request for cover. See approveCover(). */
  async stopCover(clientId, scheduleId, requestId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId, scheduleId, requestId },
      path: () => at(clientId, 'on-call', scheduleId, 'requests', requestId),
      method: 'DELETE',
      headers,
    });
  }
}
