import { internalRequest } from '../base.js';

// CC Profiles (plans/tas-build-1-contract.md §4). Mounted at
// /serviceProfiles (checkApiAuth). This slice does not cover the /numbers
// routes -- those are a different builder's SDK methods on this same
// class in a later commit.
export class ServiceProfilesService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * List CC Profiles visible to the caller.
   * @param {Object} [options]
   * @param {string} [options.search] - matches name, spokenName, number or tags
   * @param {'draft'|'live'|'paused'|'closed'} [options.status]
   * @param {string} [options.cursor]
   * @param {number} [options.limit]
   * @returns {Promise<{items: Array<Object>, nextCursor: string|null}>}
   */
  async list(options = {}) {
    return internalRequest(this.sdk, '/serviceProfiles', 'GET', {
      query: options,
    });
  }

  /**
   * Get one CC Profile.
   * @param {string} profileId
   * @returns {Promise<Object>} profile + companyName, defaultQueueName,
   *   accessGroups [{id,name}], numbers, version
   */
  async get(profileId) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(this.sdk, `/serviceProfiles/${profileId}`, 'GET');
  }

  /**
   * Create a CC Profile (draft). createKey is required and makes the call
   * idempotent -- a repeat returns the first profile.
   * @param {Object} options
   * @param {string} options.name
   * @param {string} options.createKey
   * @param {'medical'|'legal'|'property'|'homeServices'|'other'} [options.kind]
   * @param {string} [options.spokenName]
   * @param {string} [options.companyId]
   * @param {string} [options.defaultQueueId]
   * @param {string[]} [options.accessGroupIds]
   * @returns {Promise<Object>} profile
   */
  async create(options) {
    this.sdk.validateParams(
      { name: options?.name, createKey: options?.createKey },
      {
        name: { type: 'string', required: true },
        createKey: { type: 'string', required: true },
      },
    );
    return internalRequest(this.sdk, '/serviceProfiles', 'POST', {
      body: options,
    });
  }

  /**
   * Update a CC Profile. `version` is required and must be the version on
   * the profile you loaded -- an old version is refused with a 409
   * `{ code: 'version_conflict', current }`.
   * @param {string} profileId
   * @param {Object} options
   * @param {number} options.version
   * @returns {Promise<Object>} profile
   */
  async update(profileId, options) {
    this.sdk.validateParams(
      { profileId, version: options?.version },
      {
        profileId: { type: 'string', required: true },
        version: { type: 'number', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}`,
      'PATCH',
      { body: options },
    );
  }

  /** @param {string} profileId @returns {Promise<Object>} profile */
  async publish(profileId) {
    return this.#transition(profileId, 'publish');
  }

  /** @param {string} profileId @returns {Promise<Object>} profile */
  async pause(profileId) {
    return this.#transition(profileId, 'pause');
  }

  /** @param {string} profileId @returns {Promise<Object>} profile */
  async reopen(profileId) {
    return this.#transition(profileId, 'reopen');
  }

  /** @param {string} profileId @returns {Promise<Object>} profile */
  async close(profileId) {
    return this.#transition(profileId, 'close');
  }

  async #transition(profileId, action) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/${action}`,
      'POST',
    );
  }

  /**
   * Go-live checklist for one profile.
   * @param {string} profileId
   * @returns {Promise<{items: Array<{key: string, label: string, state: 'done'|'needed'|'recommended', detail: string|null}>, canPublish: boolean}>}
   */
  async checklist(profileId) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/checklist`,
      'GET',
    );
  }

  /**
   * Profile history, newest first.
   * @param {string} profileId
   * @param {Object} [options]
   * @param {number} [options.limit]
   * @param {number} [options.offset]
   * @returns {Promise<{items: Array<Object>}>}
   */
  async history(profileId, options = {}) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/history`,
      'GET',
      { query: options },
    );
  }

  /**
   * Account-wide CC Profiles settings (label, fallback queue, default
   * contact-match mode). contactScopeMode is never exposed here.
   * @returns {Promise<{answersFor: string|null, labelOne: string, labelMany: string, fallbackQueueId: string|null, fallbackQueueName: string|null, contactMatchMode: string}>}
   */
  async getSettings() {
    return internalRequest(this.sdk, '/serviceProfiles/settings', 'GET');
  }

  /**
   * Update account-wide CC Profiles settings.
   * @param {Object} options
   * @param {'businesses'|'departments'|'brands'} [options.answersFor]
   * @param {string} [options.labelOne]
   * @param {string} [options.labelMany]
   * @param {string} [options.fallbackQueueId]
   * @param {'off'|'matchOnly'|'matchAndCreate'} [options.contactMatchMode]
   * @returns {Promise<Object>} the same shape as getSettings()
   */
  async updateSettings(options) {
    return internalRequest(this.sdk, '/serviceProfiles/settings', 'PATCH', {
      body: options,
    });
  }
}

export default ServiceProfilesService;
