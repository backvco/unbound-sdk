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
   * @param {Object} [options]
   * @param {boolean} [options.withInserts] - for the editor: also
   *   `extraInserts`, the other task fields a type of this client can fill
   *   in, each `{ path, label }`. Empty for a medical client
   * @returns {Promise<{items: Array<Object>, extraInserts?: Array<Object>}>}
   *   the three built-ins first (isBuiltIn: true), then shared types, then
   *   this client's own. A shared type the client has its own copy of is
   *   left out. Each: { id, typeKey, isBuiltIn, isShared, isCopy, name,
   *   whenToUse, urgency, goesTo, scheduleId, responses, words, ownPlan,
   *   allowExtraVars, shortAnswers, isActive }
   */
  async list(profileId, { withInserts = false } = {}) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/messageTypes`,
      'GET',
      withInserts ? { query: { with: 'inserts' } } : {},
    );
  }

  /**
   * A client's own type. With options.copyOfId of a shared type: this
   * client's own copy of it, which keeps the shared typeKey and is what this
   * client sends from then on (409 `type_alreadyCopied` when it has one).
   * A role must be one of this client's own. `allowExtraVars` is refused
   * for a medical client (400 `type_extraVars_medical`).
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
