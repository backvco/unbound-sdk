import { internalRequest } from '../base.js';
import { ServiceProfilesAlertPlanService } from './serviceProfilesAlertPlan.js';
import { ServiceProfilesMessageTypesService } from './serviceProfilesMessageTypes.js';
import { ServiceProfilesNoteService } from './serviceProfilesNote.js';
import { ServiceProfilesOnCallService } from './serviceProfilesOnCall.js';
import { ServiceProfilesPortalPeopleService } from './serviceProfilesPortalPeople.js';

// CC Profiles (plans/tas-build-1-contract.md §4/§5). Mounted at
// /serviceProfiles (checkApiAuth). numbers/availableNumbers/
// previewNumberAssign/assignNumber/removeNumber are §5's numbers slice.
export class ServiceProfilesService {
  constructor(sdk) {
    this.sdk = sdk;
    this.alertPlan = new ServiceProfilesAlertPlanService(sdk);
    this.messageTypes = new ServiceProfilesMessageTypesService(sdk);
    this.note = new ServiceProfilesNoteService(sdk);
    this.onCall = new ServiceProfilesOnCallService(sdk);
    this.portal = new ServiceProfilesPortalPeopleService(sdk);
  }

  /**
   * List CC Profiles visible to the caller.
   * @param {Object} [options]
   * @param {string} [options.search] - matches name, spokenName, number or tags
   * @param {'draft'|'live'|'suspended'|'closed'} [options.status]
   * @param {string} [options.companyId] - only profiles linked to this company
   * @param {boolean} [options.shareable] - only profiles whose records another
   *   profile may share: the caller can change them. Medical ones are left out
   * @param {boolean} [options.medical] - with shareable: only medical ones,
   *   for a profile that is medical itself
   * @param {string} [options.excludeId] - leave this profile out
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
   *   accessGroups [{id,name}], numbers, version,
   *   recordSharing { mode: 'own'|'shared'|'common', canShare, profiles }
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
   * @param {string[]|null} [options.accessGroupIds] - the teams that can see
   *   it. null (the default) = all staff. An empty list is refused with a 400
   *   `{ code: 'teams_required' }`. Choosing teams, or sharing records, needs
   *   the permission `admin:serviceprofile:access`, else a 403
   *   `{ code: 'access_choice_not_allowed' }`.
   * @param {string} [options.shareRecordsWithProfileId] - use that profile's
   *   records instead of its own. The caller must be able to change that
   *   profile. Not together with accessGroupIds. Medical only shares with
   *   medical, after a confirmation (see confirmSamePracticeProfileIds).
   * @param {string[]} [options.confirmSamePracticeProfileIds] - an admin
   *   confirmed that these profiles are the same medical practice. Needed when
   *   medical profiles share records. Without it, or when it does not name
   *   every profile involved, the call is refused with a 409
   *   `{ code: 'medical_confirmation_required', conflicts: [{id,name}] }`:
   *   show those names, then repeat the call with their ids. Never fill it in
   *   without asking.
   * @param {boolean} [options.confirmLoseAccess] - the caller agreed that they
   *   will not see this profile themselves. Without it such a change is refused
   *   with a 409 `{ code: 'lose_access_confirmation_required', message }`: show
   *   the message, then repeat the call with true.
   * @returns {Promise<Object>} profile + sharesRecordsWith [{id,name}]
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
   * @param {string[]|null} [options.accessGroupIds] - teams, or null for all
   *   staff, as in create(). When records are shared this changes every
   *   profile sharing them, listed in `alsoChanged`. Every change to who can
   *   see a profile needs the permission `admin:serviceprofile:access`
   * @param {string|null} [options.shareRecordsWithProfileId] - an id to share
   *   that profile's records, null to go back to its own
   * @param {string[]} [options.confirmSamePracticeProfileIds] - as in create()
   * @param {boolean} [options.confirmLoseAccess] - as in create()
   * @param {Object} [options.settings] - replaces all settings, but leaving
   *   out `settings.alertPlan` keeps the saved one. null takes it away
   * @returns {Promise<Object>} profile + sharesRecordsWith, alsoChanged
   *   [{id,name}]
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

  /**
   * The teams that can be chosen for who can see a profile. Needs the
   * permission `admin:serviceprofile:access`.
   * @returns {Promise<{items: Array<{id: string, name: string}>}>}
   */
  async teams() {
    return internalRequest(this.sdk, '/serviceProfiles/teams', 'GET');
  }

  /** @param {string} profileId @returns {Promise<Object>} profile */
  async publish(profileId) {
    return this.#transition(profileId, 'publish');
  }

  /**
   * Stop a live profile's calls and messages, saying why.
   * @param {string} profileId
   * @param {Object} options
   * @param {'unpaidBill'|'clientAsked'|'seasonal'|'other'} options.reason
   * @param {string} [options.note] - up to 200 characters, required for 'other'
   * @returns {Promise<Object>} profile
   */
  async suspend(profileId, { reason, note } = {}) {
    this.sdk.validateParams(
      { reason },
      { reason: { type: 'string', required: true } },
    );
    return this.#transition(profileId, 'suspend', { body: { reason, note } });
  }

  /** @param {string} profileId @returns {Promise<Object>} profile */
  async reopen(profileId) {
    return this.#transition(profileId, 'reopen');
  }

  /** @param {string} profileId @returns {Promise<Object>} profile */
  async close(profileId) {
    return this.#transition(profileId, 'close');
  }

  async #transition(profileId, action, options) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/${action}`,
      'POST',
      ...(options ? [options] : []),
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
   * @returns {Promise<{items: Array<Object>}>} each with actorName, the name of
   *   the person who did it (null for the system or a deleted user)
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
   * Account-wide CC Profiles settings (label and default
   * contact-match mode). contactScopeMode is never exposed here.
   * @returns {Promise<{answersFor: string|null, labelOne: string, labelMany: string, contactMatchMode: string, alertPlan: Object|null}>}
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
   * @param {'off'|'matchOnly'|'matchAndCreate'} [options.contactMatchMode]
   * @param {Object|null} [options.alertPlan] - the default alert plan of all
   *   CC Profiles, null for the starting values. See `alertPlan.get()`
   * @returns {Promise<Object>} the same shape as getSettings()
   */
  async updateSettings(options) {
    return internalRequest(this.sdk, '/serviceProfiles/settings', 'PATCH', {
      body: options,
    });
  }

  /**
   * Numbers currently owned by this profile.
   * @param {string} profileId
   * @returns {Promise<{items: Array<{id: string, phoneNumber: string, name: string|null, todayRoute: string, serviceProfileId: string}>}>}
   */
  async numbers(profileId) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/numbers`,
      'GET',
    );
  }

  /**
   * Numbers no profile owns yet, that this profile could take.
   * @param {string} profileId
   * @param {Object} [options]
   * @param {string} [options.search] - matches the number or its name
   * @param {number} [options.limit]
   * @returns {Promise<{items: Array<{id: string, phoneNumber: string, name: string|null, todayRoute: string, serviceProfileId: string|null}>}>}
   */
  async availableNumbers(profileId, options = {}) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/numbers/available`,
      'GET',
      { query: options },
    );
  }

  /**
   * Preview giving a number to this profile -- today/after in plain
   * words, plus the confirmToken to pass to assignNumber().
   * @param {string} profileId
   * @param {string} phoneNumberId
   * @returns {Promise<{today: string, after: string, confirmToken: string}>}
   */
  async previewNumberAssign(profileId, phoneNumberId) {
    this.sdk.validateParams(
      { profileId, phoneNumberId },
      {
        profileId: { type: 'string', required: true },
        phoneNumberId: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/numbers/preview`,
      'POST',
      { body: { phoneNumberId } },
    );
  }

  /**
   * Confirm giving a number to this profile, using the confirmToken from
   * previewNumberAssign(). Refused with a 409/400 if the number or the
   * profile changed since the preview.
   * @param {string} profileId
   * @param {string} phoneNumberId
   * @param {string} confirmToken
   * @returns {Promise<Object>} the updated number
   */
  async assignNumber(profileId, phoneNumberId, confirmToken) {
    this.sdk.validateParams(
      { profileId, phoneNumberId, confirmToken },
      {
        profileId: { type: 'string', required: true },
        phoneNumberId: { type: 'string', required: true },
        confirmToken: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/numbers`,
      'POST',
      { body: { phoneNumberId, confirmToken } },
    );
  }

  /**
   * Take a number back from this profile; its earlier routing is
   * restored.
   * @param {string} profileId
   * @param {string} phoneNumberId
   * @returns {Promise<Object>} the updated number
   */
  async removeNumber(profileId, phoneNumberId) {
    this.sdk.validateParams(
      { profileId, phoneNumberId },
      {
        profileId: { type: 'string', required: true },
        phoneNumberId: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/numbers/${phoneNumberId}`,
      'DELETE',
    );
  }

  /**
   * Channels (mailbox/faxMailbox/webchatWidget) currently owned by this
   * profile (contract §8).
   * @param {string} profileId
   * @returns {Promise<{items: Array<{type: string, id: string, name: string|null, serviceProfileId: string}>}>}
   */
  async channels(profileId) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/channels`,
      'GET',
    );
  }

  /**
   * Channels of one kind no profile owns yet.
   * @param {string} profileId
   * @param {'mailbox'|'faxMailbox'|'webchatWidget'} type
   * @param {Object} [options]
   * @param {string} [options.search]
   * @param {number} [options.limit]
   * @returns {Promise<{items: Array<{type: string, id: string, name: string|null, serviceProfileId: string|null}>}>}
   */
  async availableChannels(profileId, type, options = {}) {
    this.sdk.validateParams(
      { profileId, type },
      {
        profileId: { type: 'string', required: true },
        type: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/channels/available`,
      'GET',
      { query: { ...options, type } },
    );
  }

  /**
   * Give an existing mailbox/faxMailbox/webchatWidget to this profile.
   * Personal mailboxes (a userId set) are refused.
   * @param {string} profileId
   * @param {'mailbox'|'faxMailbox'|'webchatWidget'} type
   * @param {string} channelId
   * @returns {Promise<Object>} the updated channel
   */
  async addChannel(profileId, type, channelId) {
    this.sdk.validateParams(
      { profileId, type, channelId },
      {
        profileId: { type: 'string', required: true },
        type: { type: 'string', required: true },
        channelId: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/channels`,
      'POST',
      { body: { type, id: channelId } },
    );
  }

  /**
   * Take a channel back from this profile; its earlier record type is
   * restored.
   * @param {string} profileId
   * @param {'mailbox'|'faxMailbox'|'webchatWidget'} type
   * @param {string} channelId
   * @returns {Promise<Object>} the updated channel
   */
  async removeChannel(profileId, type, channelId) {
    this.sdk.validateParams(
      { profileId, type, channelId },
      {
        profileId: { type: 'string', required: true },
        type: { type: 'string', required: true },
        channelId: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/channels/${type}/${channelId}`,
      'DELETE',
    );
  }
}

export default ServiceProfilesService;
