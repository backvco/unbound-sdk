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
   *   status, portalId, loginStatus, invitedAt, lastSeenAt}>,
   *   portals: Array<{id, name, hostedDomain}>}>} portals: the ones that show
   *   this client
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
   * Invite a client's person by role. Adds a membership; if they already
   * have a working portal login they get a "you were added" email with a
   * sign-in link, everybody else a link to set a password.
   * @param {string} serviceProfileId
   * @param {Object} params
   * @param {string} params.peopleId
   * @param {'manager'|'oncall'|'viewer'} params.role
   * @param {string} [params.portalId] needed when several portals show this
   *   client (error code `choose_portal`)
   * @returns {Promise<{id, peopleId, role, status, portalId, emailSent}>}
   */
  async invite(serviceProfileId, { peopleId, role, portalId }) {
    this.sdk.validateParams(
      { serviceProfileId, peopleId, role, portalId },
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
      { body: { peopleId, role, ...(portalId ? { portalId } : {}) } },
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
}

export default ServiceProfilesPortalPeopleService;
