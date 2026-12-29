import { internalRequest } from '../base.js';

// Client portal slice 4 (plans/tas-portal-spec.md section 9): staff invite
// a client's person to the customer portal, resend, remove at once, and
// see who has access. Mounted under /serviceProfiles/:id/portal-people
// (checkApiAuth, admin:serviceprofile:manage for writes).
export class ServiceProfilesPortalPeopleService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * Who has portal access to this client, and their status.
   * @param {string} serviceProfileId
   * @returns {Promise<{items: Array<{id, peopleId, name, email, role,
   *   groupId?, groupName?, status, portalId, loginStatus, invitedAt,
   *   lastSeenAt}>, portals: Array<{id, name, hostedDomain}>,
   *   groups: Array<{role, groupId?, name, rights}>}>} portals: the ones that
   *   show this client. groups: the permission groups somebody can be given.
   *   role is 'custom' for one the account made, which has a groupId
   */
  async listMembers(serviceProfileId) {
    this.sdk.validateParams(
      { serviceProfileId },
      { serviceProfileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${serviceProfileId}/portal-people`,
      'GET',
    );
  }

  /**
   * The contacts on the on-call teams of this client, and their portal access
   * to it. Two separate things about the same person: neither follows from
   * the other. Staff on a team come along by name only.
   * @param {string} serviceProfileId
   * @param {Object} [options]
   * @param {string[]} [options.peopleIds] contacts who are about to be put on
   *   a team, at most 100. Only for who may invite; one the caller cannot see
   *   is left out
   * @returns {Promise<{clientName: string,
   *   portals: Array<{id, name, hostedDomain}>,
   *   can: {invite: boolean, remove: boolean},
   *   people: Array<{type: 'contact'|'user', id, name, access: {role, status, groupName?, isOnCall?}|null,
   *   teams: Array<{scheduleId, name}>, canInvite: boolean,
   *   email?: string|null}>}>} email: where the invite would go, only with
   *   canInvite. null: the contact has none. access.isOnCall: for a group the
   *   account made, whether it opens on-call messages
   */
  async listOnCallAccess(serviceProfileId, { peopleIds } = {}) {
    this.sdk.validateParams(
      { serviceProfileId, peopleIds },
      {
        serviceProfileId: { type: 'string', required: true },
        peopleIds: { type: 'array', required: false },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${serviceProfileId}/portal-people/on-call`,
      'GET',
      peopleIds?.length ? { query: { peopleIds: peopleIds.join(',') } } : {},
    );
  }

  /**
   * Invite a client's person by role. Adds a membership; if they already
   * have a working portal login they get a "you were added" email with a
   * sign-in link, everybody else a link to set a password.
   * @param {string} serviceProfileId
   * @param {Object} params
   * @param {string} params.peopleId
   * @param {'manager'|'oncall'|'viewer'} [params.role] a built-in group
   * @param {string} [params.groupId] or a permission group of the account,
   *   from listMembers(). One of the two is needed
   * @param {string} [params.portalId] needed when several portals show this
   *   client (error code `choose_portal`)
   * @returns {Promise<{id, peopleId, role, status, portalId, emailSent}>}
   */
  async invite(serviceProfileId, { peopleId, role, groupId, portalId }) {
    this.sdk.validateParams(
      { serviceProfileId, peopleId, role: groupId || role, portalId },
      {
        serviceProfileId: { type: 'string', required: true },
        peopleId: { type: 'string', required: true },
        role: { type: 'string', required: true },
        portalId: { type: 'string', required: false },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${serviceProfileId}/portal-people`,
      'POST',
      {
        body: {
          peopleId,
          ...(groupId ? { groupId } : { role }),
          ...(portalId ? { portalId } : {}),
        },
      },
    );
  }

  /**
   * Send the access email again: a sign-in link when their login works, a
   * link to set a password when it does not.
   * @param {string} serviceProfileId
   * @param {string} peopleId
   * @param {object} [options]
   * @param {string} [options.portalId] another portal than the invite was for
   */
  async resend(serviceProfileId, peopleId, { portalId } = {}) {
    this.sdk.validateParams(
      { serviceProfileId, peopleId, portalId },
      {
        serviceProfileId: { type: 'string', required: true },
        peopleId: { type: 'string', required: true },
        portalId: { type: 'string', required: false },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${serviceProfileId}/portal-people/${peopleId}/resend`,
      'POST',
      { body: portalId ? { portalId } : {} },
    );
  }

  /**
   * Another permission group for this person. Counts at once, and no email
   * goes out.
   * @param {string} serviceProfileId
   * @param {string} peopleId
   * @param {{role?: string, groupId?: string}} group - a built-in group by
   *   role, or one of the account by groupId
   * @returns {Promise<{peopleId, role, groupId?, groupName}>}
   */
  async changeGroup(serviceProfileId, peopleId, { role, groupId } = {}) {
    this.sdk.validateParams(
      { serviceProfileId, peopleId, group: groupId || role },
      {
        serviceProfileId: { type: 'string', required: true },
        peopleId: { type: 'string', required: true },
        group: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${serviceProfileId}/portal-people/${peopleId}`,
      'PATCH',
      { body: groupId ? { groupId } : { role } },
    );
  }

  /** Ends this person's access to this one client at once. */
  async remove(serviceProfileId, peopleId) {
    this.sdk.validateParams(
      { serviceProfileId, peopleId },
      {
        serviceProfileId: { type: 'string', required: true },
        peopleId: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${serviceProfileId}/portal-people/${peopleId}`,
      'DELETE',
    );
  }

  /**
   * The greeting a client's manager proposed in the portal goes back to them,
   * with the reason, which they get by email. To use the words, see
   * publishGreeting(). Saving other words with sdk.serviceProfiles.update() as
   * `settings.greeting` answers the client as well.
   * @param {string} serviceProfileId
   * @param {Object} options
   * @param {string} options.version - `greetingDraft.version` of
   *   sdk.serviceProfiles.get()
   * @param {string} options.reviewReason - at most 1000 characters
   * @param {string[]} [options.tell] - ids of `greetingDraft.peopleToTell`.
   *   Left out: who asked. []: nobody
   * @returns {Promise<{id: string}>}
   */
  async sendBackGreeting(
    serviceProfileId,
    { version, reviewReason, tell } = {},
  ) {
    const text = { type: 'string', required: true };
    this.sdk.validateParams(
      { serviceProfileId, version, reviewReason },
      { serviceProfileId: text, version: text, reviewReason: text },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${serviceProfileId}/greeting/sendBack`,
      'POST',
      { body: { version, reviewReason, ...(tell ? { tell } : {}) } },
    );
  }

  /**
   * Agents say the words a client's manager proposed from now on.
   * @param {string} serviceProfileId
   * @param {Object} options
   * @param {string} options.version - as in sendBackGreeting()
   * @param {string} [options.reviewNote] - goes along in the email
   * @param {string[]} [options.tell] - as in sendBackGreeting()
   * @returns {Promise<{id: string}>}
   */
  async publishGreeting(
    serviceProfileId,
    { version, reviewNote, tell } = {},
  ) {
    const text = { type: 'string', required: true };
    this.sdk.validateParams(
      { serviceProfileId, version },
      { serviceProfileId: text, version: text },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${serviceProfileId}/greeting/publish`,
      'POST',
      {
        body: {
          version,
          ...(reviewNote ? { reviewNote } : {}),
          ...(tell ? { tell } : {}),
        },
      },
    );
  }
}

export default ServiceProfilesPortalPeopleService;
