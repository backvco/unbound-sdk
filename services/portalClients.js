import { internalRequest } from '../base.js';

// Client portal slice 4 (plans/tas-portal-spec.md section 9): a portal
// visitor's own clients and Home, through the SAME endpoints the later
// app will use ("Ready for our own app" -- section 6). Mounted at
// /portal-clients, behind the portal session bearer token
// (checkPortalSessionAuth) -- construct the SDK with that token, same as
// portalTickets.
export class PortalClientsService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * Every client (CC Profile) this signed-in person has access to, for
   * the switcher.
   * @returns {Promise<{items: Array<{serviceProfileId, name, role, status}>}>}
   */
  async list() {
    return internalRequest(this.sdk, '/portal-clients', 'GET');
  }

  /**
   * One client's (almost empty) Home.
   * @param {string} clientId serviceProfileId
   */
  async home(clientId) {
    this.sdk.validateParams(
      { clientId },
      { clientId: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, `/portal-clients/${clientId}/home`, 'GET');
  }
}

export default PortalClientsService;
