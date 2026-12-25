import { internalRequest } from '../base.js';
import {
  PortalClientHoursService,
  PortalClientPeopleService,
} from './portalClientArea.js';
import { PortalClientMessagesService } from './portalClientMessages.js';
import { PortalClientMessageTypesService } from './portalClientMessageTypes.js';
import { PortalClientScheduleService } from './portalClientSchedule.js';
import { PortalClientNoteService } from './portalClientNote.js';
import {
  PortalClientGreetingService,
  PortalClientScriptService,
} from './portalClientScript.js';
import { PortalOnCallService } from './portalOnCall.js';

// Client portal slice 4 (plans/tas-portal-spec.md section 9): a portal
// visitor's own clients and Home, through the SAME endpoints the later
// app will use ("Ready for our own app" -- section 6). Mounted at
// /portal-clients, behind the portal session bearer token
// (checkPortalSessionAuth) -- construct the SDK with that token, same as
// portalTickets.
export class PortalClientsService {
  constructor(sdk) {
    this.sdk = sdk;
    this.onCall = new PortalOnCallService(sdk);
    this.people = new PortalClientPeopleService(sdk);
    this.hours = new PortalClientHoursService(sdk);
    this.schedule = new PortalClientScheduleService(sdk);
    this.script = new PortalClientScriptService(sdk);
    this.greeting = new PortalClientGreetingService(sdk);
    this.note = new PortalClientNoteService(sdk);
    this.messages = new PortalClientMessagesService(sdk);
    this.messageTypes = new PortalClientMessageTypesService(sdk);
  }

  /**
   * Every client (CC Profile) this signed-in person has access to, for
   * the switcher.
   * @param {object} [options]
   * @param {object} [options.headers] forwarded-host headers, when a portal
   *   server calls for the visitor
   * @returns {Promise<{items: Array<{serviceProfileId, name, role, status}>}>}
   */
  async list({ headers = {} } = {}) {
    return internalRequest(this.sdk, '/portal-clients', 'GET', {
      headers: { ...headers },
    });
  }

  /**
   * One client's Home. `can` says what this person may see and change.
   * `can.messages.see`: they may read the client's messages (`messages`).
   * @param {string} clientId serviceProfileId
   * @param {object} [options]
   * @param {object} [options.headers] see list()
   */
  async home(clientId, { headers = {} } = {}) {
    this.sdk.validateParams(
      { clientId },
      { clientId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/portal-clients/${encodeURIComponent(clientId)}/home`,
      'GET',
      { headers: { ...headers } },
    );
  }
}

export default PortalClientsService;
