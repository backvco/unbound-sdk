import { internalRequest } from '../base.js';

// On-call message types (plans/oncall-message-types-design.md): a kind of
// on-call message a CC Profile can send, above urgency. Emergency, Urgent
// and Routine are always there, built in, and never created or deleted;
// list() returns them first.
export class ServiceProfilesMessageTypesService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * @param {string} profileId
   * @returns {Promise<{items: Array<Object>}>} the three built-ins first
   *   (isBuiltIn: true), then shared types, then this client's own. Each:
   *   { id, typeKey, isBuiltIn, isShared, copiedFromKey, name, whenToUse,
   *   urgency, goesTo, scheduleId, responses, isActive }
   */
  async list(profileId) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/messageTypes`,
      'GET',
    );
  }

  /**
   * A client's own type, or this client's copy of a shared one (options.copyOfId).
   * @param {string} profileId
   * @param {Object} options - { name, whenToUse, urgency, goesTo, scheduleId,
   *   responses: [{label, action, note}], words, allowExtraVars,
   *   shortAnswers, ownPlan, copyOfId }
   */
  async create(profileId, options = {}) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/messageTypes`,
      'POST',
      { body: options },
    );
  }

  async update(profileId, typeId, options = {}) {
    this.sdk.validateParams(
      { profileId, typeId },
      {
        profileId: { type: 'string', required: true },
        typeId: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/messageTypes/${typeId}`,
      'PATCH',
      { body: options },
    );
  }

  async disable(profileId, typeId) {
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/messageTypes/${typeId}/disable`,
      'POST',
    );
  }

  async enable(profileId, typeId) {
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/messageTypes/${typeId}/enable`,
      'POST',
    );
  }

  /** The shared list: account-wide, no profileId. */
  async createShared(options = {}) {
    return internalRequest(this.sdk, `/serviceProfiles/messageTypes`, 'POST', {
      body: options,
    });
  }

  async updateShared(typeId, options = {}) {
    return internalRequest(
      this.sdk,
      `/serviceProfiles/messageTypes/${typeId}`,
      'PATCH',
      { body: options },
    );
  }

  async disableShared(typeId) {
    return internalRequest(
      this.sdk,
      `/serviceProfiles/messageTypes/${typeId}/disable`,
      'POST',
    );
  }

  async enableShared(typeId) {
    return internalRequest(
      this.sdk,
      `/serviceProfiles/messageTypes/${typeId}/enable`,
      'POST',
    );
  }
}
