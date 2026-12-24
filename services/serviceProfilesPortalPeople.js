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
   *   status, loginStatus, invitedAt, lastSeenAt}>}>}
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
   * have a portal login for this account, no new password link is sent.
   * @param {string} serviceProfileId
   * @param {Object} params
   * @param {string} params.peopleId
   * @param {'manager'|'oncall'|'viewer'} params.role
   */
  async invite(serviceProfileId, { peopleId, role }) {
    this.sdk.validateParams(
      { serviceProfileId, peopleId, role },
      {
        serviceProfileId: { type: 'string', required: true },
        peopleId: { type: 'string', required: true },
        role: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${serviceProfileId}/portal-people`,
      'POST',
      { body: { peopleId, role } },
    );
  }

  /** Send a fresh set-password / reminder link to an existing member. */
  async resend(serviceProfileId, peopleId) {
    this.sdk.validateParams(
      { serviceProfileId, peopleId },
      {
        serviceProfileId: { type: 'string', required: true },
        peopleId: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${serviceProfileId}/portal-people/${peopleId}/resend`,
      'POST',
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
