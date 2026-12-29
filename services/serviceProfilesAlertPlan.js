import { internalRequest } from '../base.js';

// The alert plan of a CC Profile: who is messaged about an on-call message, how
// often, and when an agent gets the task back.
export class ServiceProfilesAlertPlanService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * What is chosen, what is used, and what would happen now for each on-call
   * role. Sends nothing. A plan is saved with
   * `serviceProfiles.update(id, { version, settings: { ...settings, alertPlan } })`
   * and the default of the account with
   * `serviceProfiles.updateSettings({ alertPlan })`. Settings left out keep
   * following the default.
   * @param {string} profileId
   * @returns {Promise<{saved: Object|null, account: Object|null,
   *   inherited: Object, starting: Object, plans: Object, queue: Object|null,
   *   roles: Array<Object>, checkedAt: string}>} `plans` and each role's
   *   `happens` have a key per urgency: emergency, urgent and routine.
   *   Routine messages can go to the client's office: the plan takes
   *   `officeEmails` (up to 5 addresses, a CC Profile only),
   *   `routine: { goesTo: 'office'|'onCall', when: 'now'|'officeOpens'|
   *   'dailySummary', summaryAt: 'HH:mm' }` and the words `officeSubject` and
   *   `officeBody`. `office` says what that gives now: `{ chosen, goesTo,
   *   hasNoAddress, emails, maxEmails, suggestedEmails, when, whenChoices,
   *   startingSummaryAt, hasHours, timezone, hasPortal, isMedical,
   *   startingWords, noLinkLine }`
   */
  async get(profileId) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/alertPlan`,
      'GET',
    );
  }

  /**
   * The same answer as get(), as it would be with this plan. Saves nothing.
   * Needs the permission `admin:serviceprofile:manage`.
   * @param {string} profileId
   * @param {Object} options
   * @param {Object|null} options.alertPlan
   * @param {'profile'|'account'} [options.level] - whose plan it is. The
   *   account's default has no maximum time, that one is set on the queue
   * @returns {Promise<Object>} a plan that is not right is refused with a 400
   *   `{ code: 'alert_plan_invalid', problems: [{ urgency, field, message }] }`
   */
  async preview(profileId, { alertPlan, level } = {}) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/alertPlan/preview`,
      'POST',
      { body: { alertPlan, level } },
    );
  }

  /**
   * The numbers the on-call alerts (texts and automatic calls) of this CC
   * Profile can come from: the active numbers of the account. The choice is
   * saved in the plan as `fromNumberId`. Left out, the client's own number is
   * used. get() says what is used now in `from`: `{ chosen, text, call,
   * chosenEmail, email, warnings }`. Needs `admin:serviceprofile:manage`.
   * @param {string} profileId
   * @param {Object} [options]
   * @param {string} [options.search] - part of a number or of its name
   * @param {number} [options.limit] - 100, at most 200
   * @returns {Promise<{items: Array<{id: string, phoneNumber: string,
   *   name: string|null, canText: boolean, usedBy: 'thisClient'|'client'|
   *   'anotherClient'|null, clientName?: string}>, hasMore: boolean}>}
   */
  async numbers(profileId, options = {}) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/alertPlan/numbers`,
      'GET',
      { query: options },
    );
  }

  /**
   * The addresses the on-call emails of this CC Profile can come from: the
   * verified addresses of the account and its team mailboxes on a verified
   * domain. The choice is saved in the plan as `fromEmail: { kind, id }`.
   * Left out, the client's own mailbox is used, else the account's address.
   * Needs `admin:serviceprofile:manage`.
   * @param {string} profileId
   * @param {Object} [options]
   * @param {string} [options.search] - part of an address or mailbox name
   * @returns {Promise<{items: Array<{kind: 'address'|'mailbox', id: string,
   *   address: string, name: string|null, usedBy: 'thisClient'|'client'|
   *   'anotherClient'|null, clientName?: string}>, hasMore: boolean}>}
   */
  async addresses(profileId, options = {}) {
    this.sdk.validateParams(
      { profileId },
      { profileId: { type: 'string', required: true } },
    );
    return internalRequest(
      this.sdk,
      `/serviceProfiles/${profileId}/alertPlan/addresses`,
      'GET',
      { query: options },
    );
  }
}
