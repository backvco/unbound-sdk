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
}
