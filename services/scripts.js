import { internalRequest } from '../base.js';

const ID = { type: 'string', required: true };
const BASE = { type: 'object', required: true };

// Simple scripts (Setup > Scripts): the words and questions an agent sees on a
// task. Each one is a script workflow underneath. Mounted at /scripts.
// Anyone who may read workflows can read; writing needs permission to manage
// CC Profiles, workflows or the whole contact center, else 403 `missing_scope`.
export class ScriptsService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * A page of scripts.
   * @param {Object} [options]
   * @param {string} [options.search] - in the name
   * @param {string} [options.serviceProfileId] - made for this CC Profile. The
   *   first page then has `inUse`: what its calls get now, wherever it was made
   * @param {boolean} [options.shared] - only those every queue and CC Profile
   *   can use
   * @param {boolean} [options.used] - by a queue or CC Profile, or by none
   * @param {boolean} [options.published] - has a published version, or none
   * @param {string} [options.folderId]
   * @param {'name'|'updatedAt'} [options.sort='name']
   * @param {'asc'|'desc'} [options.order='asc']
   * @param {string} [options.cursor] - nextCursor of the page before
   * @param {number} [options.limit=50] - at most 100
   * @returns {Promise<{items: Array<{id, name, mode: 'simple'|'advanced',
   *   isPublished: boolean, hasDraft: boolean,
   *   usedBy: {queues: number, profiles: number}, serviceProfileId,
   *   serviceProfileName, folderId, updatedAt}>, nextCursor: string|null,
   *   total?: number, inUse?: {from: 'profile'|'queue', script: Object|null}
   *   |null}>} total and inUse are on the first page only
   */
  async list(options = {}) {
    const query = {};
    for (const key of ['search', 'serviceProfileId', 'folderId', 'sort', 'order', 'cursor', 'limit']) {
      if (options[key]) query[key] = options[key];
    }
    if (options.shared) query.shared = 'yes';
    for (const key of ['used', 'published']) {
      if (options[key] !== undefined) query[key] = options[key] ? 'yes' : 'no';
    }
    return internalRequest(this.sdk, '/scripts', 'GET', { query });
  }

  /**
   * The published scripts that can be chosen: for a CC Profile its own first,
   * then the shared ones. Without a profile, for a queue, the shared ones.
   * @param {Object} [options]
   * @param {string} [options.serviceProfileId]
   * @param {string} [options.search]
   * @param {number} [options.limit=50] - at most 100
   * @returns {Promise<{items: Array<{id, name, mode, isShared: boolean}>,
   *   hasMore: boolean}>}
   */
  async choices({ serviceProfileId, search, limit } = {}) {
    const query = {};
    if (serviceProfileId) query.serviceProfileId = serviceProfileId;
    if (search) query.search = search;
    if (limit) query.limit = limit;
    return internalRequest(this.sdk, '/scripts/choices', 'GET', { query });
  }

  /**
   * One script: the version being worked on, or the one asked for.
   * @param {string} scriptId
   * @param {Object} [options]
   * @param {string} [options.versionId] - look at one of its versions
   * @returns {Promise<{id, name, mode, script: {opening, questions, closing,
   *   closingFor?, triggers?, addToDescription}|null, version: {id, rev, isPublished, isCurrent}|null,
   *   versions: Array<Object>, problems: Array<{message, questionKey?,
   *   triggerKey?}>,
   *   usedBy, folderId, serviceProfileId, serviceProfileName,
   *   lastChange?: {by, isClient: boolean, at}|null, review?: {status:
   *   'asked'|'sentBack', by, isClient, at, reviewNote?, reviewReason?}|null,
   *   webhookRewords: Array<{before, after}>,
   *   chatNames?: {channels: Object, people: Object}}>} chatNames: names by id
   *   of what triggers post to, without channels the caller cannot see. script
   *   is null
   *   for one made in the workflow builder. lastChange and review: only of a
   *   draft, who changed it last and what a client asked or was told.
   *   webhookRewords: questions reworded since the published version whose
   *   answers go to another system. In script.questions, {key, type: 'say',
   *   words, showWhen?} are words for the agent to say, not a question
   *   With paths: `paths: true` on a choice or yesNo question, and `path:
   *   {question, answer}` on what belongs to one of its answers, also on
   *   triggers and in script.pathClosings, [{path, words}]
   */
  async get(scriptId, { versionId } = {}) {
    this.sdk.validateParams({ scriptId }, { scriptId: ID });
    return internalRequest(this.sdk, `/scripts/${scriptId}`, 'GET', {
      query: versionId ? { versionId } : {},
    });
  }

  /**
   * The fields an answer can be saved to, and the values a question can start
   * with (`startWith: {from: path}`): of the call, a record or the CC Profile.
   * @returns {Promise<{groups: Array<{object: string, fields: Array<{path,
   *   label, fits: string[], maxLength?, options?, isCustom?}>}>,
   *   sources: Array<{object: string, fields: Array<{path, label,
   *   starts: string[]}>}>, canText: boolean, workflows: Array<{slug, name,
   *   versions: Array<{id, name, isCurrent: boolean, inputs?, outputs}>}>}>}
   *   canText: some queue has a number to text from. workflows: the published
   *   workflows of type Tool a trigger can use. `inputs` only for people who
   *   manage workflows, as only they can add one
   */
  async fields() {
    return internalRequest(this.sdk, '/scripts/fields', 'GET');
  }

  /**
   * @param {Object} options
   * @param {string} options.name
   * @param {'blank'|'message'|'visit'|'qualify'} [options.starter]
   * @param {string} [options.copyFrom] - id of the script to copy
   * @param {string} [options.serviceProfileId] - the CC Profile it is for. Left
   *   out, every queue and CC Profile can use it
   * @returns {Promise<{id: string, leftOut?: 'triggers'}>} leftOut: the copied
   *   script has triggers this person may not make (another system, a
   *   workflow, a private channel they are not in), so the copy has not
   */
  async create({ name, starter, copyFrom, serviceProfileId }) {
    this.sdk.validateParams({ name }, { name: ID });
    const body = { name };
    if (starter) body.starter = starter;
    if (copyFrom) body.copyFrom = copyFrom;
    if (serviceProfileId) body.serviceProfileId = serviceProfileId;
    return internalRequest(this.sdk, '/scripts', 'POST', { body });
  }

  /**
   * Save the draft. Calls keep using the published version.
   * @param {string} scriptId
   * @param {Object} options
   * @param {string} [options.name]
   * @param {Object} options.script
   * @param {{versionId: string, rev: number}} options.base - the version this
   *   edit started from. An old one is refused with 409 `script_changed`
   * @returns {Promise<Object>} as get()
   */
  async save(scriptId, { name, script, base }) {
    this.sdk.validateParams(
      { scriptId, script, base },
      { scriptId: ID, script: BASE, base: BASE },
    );
    const body = { script, base };
    if (name !== undefined) body.name = name;
    return internalRequest(this.sdk, `/scripts/${scriptId}`, 'PUT', { body });
  }

  /**
   * Publish the draft: new calls get it, calls under way keep theirs.
   * @param {string} scriptId
   * @param {{versionId: string, rev: number}} base - as in save()
   * @param {Object} [answer] - only when a client asked for it (`review` of
   *   get() is 'asked')
   * @param {string} [answer.reviewNote] - goes along in the email to the
   *   client's people, at most 1000 characters
   * @param {string[]} [answer.tell] - ids of `peopleToTell` of get(). Left
   *   out: who asked. []: nobody
   * @returns {Promise<Object>} as get()
   */
  async publish(scriptId, base, { reviewNote, tell } = {}) {
    this.sdk.validateParams({ scriptId, base }, { scriptId: ID, base: BASE });
    return internalRequest(this.sdk, `/scripts/${scriptId}/publish`, 'POST', {
      body: {
        base,
        ...(reviewNote ? { reviewNote } : {}),
        ...(tell ? { tell } : {}),
      },
    });
  }

  /**
   * A client's manager asked to publish the draft: back to them, with the
   * reason, which they read in an email and in the portal. The draft stays. Publishing it is
   * publish(). 409 `nothing_asked` when nobody waits.
   * @param {string} scriptId
   * @param {Object} options
   * @param {{versionId: string, rev: number}} options.base - as in save()
   * @param {string} options.reviewReason - at most 1000 characters
   * @param {string[]} [options.tell] - as in publish()
   * @returns {Promise<Object>} as get()
   */
  async sendBack(scriptId, { base, reviewReason, tell } = {}) {
    this.sdk.validateParams(
      { scriptId, base, reviewReason },
      { scriptId: ID, base: BASE, reviewReason: ID },
    );
    return internalRequest(this.sdk, `/scripts/${scriptId}/sendBack`, 'POST', {
      body: { base, reviewReason, ...(tell ? { tell } : {}) },
    });
  }

  /**
   * @param {string} scriptId
   * @param {string|null} folderId - a workflowFolders id, null for no folder
   * @returns {Promise<{id: string, folderId: string|null}>}
   */
  async move(scriptId, folderId) {
    this.sdk.validateParams({ scriptId }, { scriptId: ID });
    return internalRequest(this.sdk, `/scripts/${scriptId}/folder`, 'PUT', {
      body: { folderId: folderId || null },
    });
  }

  /**
   * Lets every queue and CC Profile use a script made for one. No way back.
   * @param {string} scriptId
   * @returns {Promise<Object>} as get()
   */
  async share(scriptId) {
    this.sdk.validateParams({ scriptId }, { scriptId: ID });
    return internalRequest(this.sdk, `/scripts/${scriptId}/share`, 'POST');
  }

  /**
   * Hands a script over to the workflow builder. No way back, and only for
   * people who may manage workflows. Queues and CC Profiles keep using it.
   * @param {string} scriptId
   * @returns {Promise<{id: string, mode: 'advanced'}>}
   */
  async convertToAdvanced(scriptId) {
    this.sdk.validateParams({ scriptId }, { scriptId: ID });
    return internalRequest(this.sdk, `/scripts/${scriptId}/advanced`, 'POST');
  }

  /**
   * Refused with 409 `script_in_use` while a queue or CC Profile uses it.
   * @param {string} scriptId
   * @returns {Promise<{id: string}>}
   */
  async delete(scriptId) {
    this.sdk.validateParams({ scriptId }, { scriptId: ID });
    return internalRequest(this.sdk, `/scripts/${scriptId}`, 'DELETE');
  }
}
