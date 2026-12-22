import { internalRequest } from '../base.js';

const ID = { engagementSessionId: { type: 'string', required: true } };

/**
 * Who is on the other end of a web chat. A typed email is only a possible
 * match until a one-time code or a person confirms it.
 */
export class WebchatIdentityService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * Send the visitor a one-time code, to an address they typed that is
   * already on the matching contact.
   * @param {string} engagementSessionId
   * @returns {Promise<{status: 'sent'|'unavailable', reason?: string, channelType?: string}>}
   */
  async sendCode(engagementSessionId) {
    this.sdk.validateParams({ engagementSessionId }, ID);
    return internalRequest(
      this.sdk,
      `/webchat/widgets/conversations/${engagementSessionId}/identity/code`,
      'POST',
    );
  }

  /**
   * Staff checked who this is another way. Links the chat to the contact.
   * @param {string} engagementSessionId
   * @param {Object} options
   * @param {string} options.note How they checked. Kept on the conversation.
   * @returns {Promise<Object>}
   */
  async confirm(engagementSessionId, { note } = {}) {
    this.sdk.validateParams(
      { engagementSessionId, note },
      { ...ID, note: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/webchat/widgets/conversations/${engagementSessionId}/identity/confirm`,
      'POST',
      { body: { note } },
    );
  }

  /**
   * The visitor asked to add or remove a phone or email. The API decides
   * what happens; report the returned status, not the request.
   * @param {string} engagementSessionId
   * @param {Object} options
   * @param {'phone'|'email'} options.type
   * @param {string} options.address
   * @param {boolean} [options.makePrimary] Only when they said yes.
   * @param {boolean} [options.remove]
   * @returns {Promise<{status: 'codeSent'|'sentToStaff'|'alreadyOnFile'|'notSaved'}>}
   */
  async changeChannel(engagementSessionId, options = {}) {
    const { type, address, makePrimary = false, remove = false } = options;
    this.sdk.validateParams(
      { engagementSessionId, type, address, makePrimary, remove },
      {
        ...ID,
        type: { type: 'string', required: true },
        address: { type: 'string', required: true },
        makePrimary: { type: 'boolean', required: false },
        remove: { type: 'boolean', required: false },
      },
    );
    return internalRequest(
      this.sdk,
      `/webchat/widgets/conversations/${engagementSessionId}/identity/channel`,
      'POST',
      { body: { type, address, makePrimary, remove } },
    );
  }
}
