import { internalRequest } from '../base.js';

// What a client's people do for their own client in the portal: people and
// access, office hours. The on-call schedule is in portalClientSchedule.js.
// Part of sdk.portalClients, with the visitor's token.
// What is allowed is decided by the API on every call.
export const at = (clientId, ...rest) =>
  ['/portal-clients', clientId, ...rest]
    .map((part, i) => (i ? encodeURIComponent(part) : part))
    .join('/');

export function send(sdk, { needs = {}, path, method, body, query, headers = {} }) {
  sdk.validateParams(
    needs,
    Object.fromEntries(
      Object.keys(needs).map((key) => [
        key,
        {
          type: Array.isArray(needs[key]) ? 'array' : 'string',
          required: true,
        },
      ]),
    ),
  );
  return internalRequest(sdk, path(), method, {
    ...(body ? { body } : {}),
    ...(query ? { query } : {}),
    headers: { ...headers },
  });
}

export class PortalClientPeopleService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * Who of this client can sign in. For a manager.
   * @param {string} clientId serviceProfileId
   * @param {object} [options]
   * @param {object} [options.headers] forwarded-host headers
   * @returns {Promise<{items: Array<{id, name, email, role, groupId?,
   *   groupName, canChange, status, invitedAt, lastSeenAt, isYou, isOnCall,
   *   needsReview, reach}>, can: object, groups: Array<{role, groupId?, name,
   *   rights}>}>} groups: the ones this person may give, with what they come to
   *   at this client. canChange: not themselves, and not somebody who may do
   *   more. reach: { canCall, canText, canEmail } for who can be on call, else null
   */
  async list(clientId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'people'),
      method: 'GET',
      headers,
    });
  }

  /**
   * @param {string} clientId
   * @param {object} person
   * @param {string} person.firstName
   * @param {string} person.lastName
   * @param {string} person.email
   * @param {'manager'|'oncall'|'viewer'} [person.role] - a built-in group
   * @param {string} [person.groupId] - or another one, from list()
   * @param {string} [person.phone] - to reach them while on call. Somebody who
   *   has a number already keeps it
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   * @returns {Promise<{id: string, emailSent: boolean}>}
   */
  async invite(
    clientId,
    { firstName, lastName, email, role, groupId, phone } = {},
    { headers } = {},
  ) {
    return send(this.sdk, {
      needs: { clientId, firstName, lastName, email, role: groupId || role },
      path: () => at(clientId, 'people'),
      method: 'POST',
      body: {
        firstName,
        lastName,
        email,
        ...(groupId ? { groupId } : { role }),
        ...(phone ? { phone } : {}),
      },
      headers,
    });
  }

  /**
   * Send the invite again.
   * @param {string} clientId
   * @param {string} memberId id from list()
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   */
  async resend(clientId, memberId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId, memberId },
      path: () => at(clientId, 'people', memberId, 'resend'),
      method: 'POST',
      headers,
    });
  }

  /**
   * @param {string} clientId
   * @param {string} memberId id from list()
   * @param {object} change
   * @param {'manager'|'oncall'|'viewer'} [change.role] - a built-in group
   * @param {string} [change.groupId] - or another one, from list()
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   */
  async changeRole(
    clientId,
    memberId,
    { role, groupId } = {},
    { headers } = {},
  ) {
    return send(this.sdk, {
      needs: { clientId, memberId, role: groupId || role },
      path: () => at(clientId, 'people', memberId),
      method: 'PATCH',
      body: groupId ? { groupId } : { role },
      headers,
    });
  }

  /**
   * How one of them is reached while on call. Numbers only of people who
   * belong to this client alone; of the others only whether it works.
   * @param {string} clientId
   * @param {string} memberId id from list()
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   * @returns {Promise<{id: string, name: string|null, isYou: boolean,
   *   canEdit: boolean, canEditEmail: boolean, status: object|null,
   *   reach: object|null}>} reach: as `sdk.portalClients.onCall.reach`,
   *   without `texts`
   */
  async getReach(clientId, memberId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId, memberId },
      path: () => at(clientId, 'people', memberId, 'reach'),
      method: 'GET',
      headers,
    });
  }

  /**
   * @param {string} clientId
   * @param {string} memberId id from list()
   * @param {object} change
   * @param {object} change.choices `{ call, callSecond, text }`, each
   *   `{ id }`, `{ address }` for a new number, or null for the main one
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   */
  async saveReach(clientId, memberId, { choices } = {}, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId, memberId },
      path: () => at(clientId, 'people', memberId, 'reach'),
      method: 'PUT',
      body: { choices },
      headers,
    });
  }

  /**
   * Change the email of one of the client's own people. It is also what they
   * sign in with: they are signed out everywhere, open links to set a password
   * end, and the old address is told. Only when `canEditEmail` is true.
   * @param {string} clientId
   * @param {string} memberId id from list()
   * @param {object} change
   * @param {string} change.email
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   * @returns {Promise<object>} as getReach, with `needsInvite`: they never
   *   signed in, so send the invite again (`resend`). 403 `view_only`,
   *   `email_not_here`, 409 `email_not_usable`: somebody else signs in with it
   */
  async saveEmail(clientId, memberId, { email } = {}, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId, memberId, email },
      path: () => at(clientId, 'people', memberId, 'email'),
      method: 'PUT',
      body: { email },
      headers,
    });
  }

  /**
   * Their access to this client ends at once.
   * @param {string} clientId
   * @param {string} memberId id from list()
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   */
  async remove(clientId, memberId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId, memberId },
      path: () => at(clientId, 'people', memberId),
      method: 'DELETE',
      headers,
    });
  }
}

export class PortalClientHoursService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * Office hours and the days they are closed.
   * @param {string} clientId serviceProfileId
   * @param {object} [options]
   * @param {object} [options.headers] forwarded-host headers
   * @returns {Promise<{timezone, isSet, windows, closures, version,
   *   isOnCallWhenClosed, can, holidaySets}>} holidaySets only for who may
   *   change the hours. isOnCallWhenClosed: an on-call role covers the times
   *   the office is closed
   */
  async get(clientId, { headers } = {}) {
    return send(this.sdk, {
      needs: { clientId },
      path: () => at(clientId, 'hours'),
      method: 'GET',
      headers,
    });
  }

  /**
   * Replaces all of it. 409 version_conflict when somebody else saved since.
   * @param {string} clientId
   * @param {object} hours
   * @param {string} hours.version from get()
   * @param {Array<{dayOfWeek, startTime, endTime}>} hours.windows 0 = Sunday
   * @param {Array<{name, kind, config, partialDay}>} hours.closures
   * @param {object} [options]
   * @param {object} [options.headers] see get()
   */
  async save(
    clientId,
    { version, windows, closures } = {},
    { headers } = {},
  ) {
    return send(this.sdk, {
      needs: { clientId, version, windows, closures },
      path: () => at(clientId, 'hours'),
      method: 'PUT',
      body: { version, windows, closures },
      headers,
    });
  }
}
