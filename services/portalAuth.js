import { internalRequest } from '../base.js';

// Staying signed in on a customer portal, for the portal's own server and
// later our app. Not the Unbound sign-in (sdk.login): the person is a contact
// of the account, and these tokens are worth nothing outside their portal.
export class PortalAuthService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * Renew the session of a remembered device. The device token changes with
   * every call: keep the new one, the old one stops working after a minute.
   * @param {object} params
   * @param {string} params.deviceToken from sign-in or the previous refresh
   * @param {object} [params.headers] forwarded-host headers
   * @returns {Promise<{token: string, deviceToken?: string,
   *   deviceExpiresAt?: string}>} without deviceToken: keep the one you have
   */
  async refresh({ deviceToken, headers = {} }) {
    this.sdk.validateParams(
      { deviceToken },
      { deviceToken: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, '/portal-auth/refresh', 'POST', {
      body: { deviceToken },
      headers: { ...headers },
    });
  }

  /**
   * The person is using the page: keeps an idle sign-out away. Call it at most
   * once a minute, with the portal session as the SDK token.
   * @param {object} [options]
   * @param {object} [options.headers] forwarded-host headers
   */
  async activity({ headers = {} } = {}) {
    return internalRequest(this.sdk, '/portal-auth/activity', 'POST', {
      headers: { ...headers },
    });
  }

  /**
   * Sign out. Ends a remembered device on the server too.
   * @param {object} [options]
   * @param {string} [options.deviceToken] when the session token is gone
   * @param {object} [options.headers] forwarded-host headers
   */
  async logout({ deviceToken, headers = {} } = {}) {
    return internalRequest(this.sdk, '/portal-auth/logout', 'POST', {
      body: deviceToken ? { deviceToken } : {},
      headers: { ...headers },
    });
  }
}

export default PortalAuthService;
