import { internalRequest } from '../base.js';

const ID = { type: 'string', required: true };
const BASE = { type: 'object', required: true };

// Simple scripts (Setup > Scripts): the words and questions an agent sees on a
// task. Each one is a script workflow underneath. Mounted at /scripts.
// Anyone who may read workflows can read; writing needs permission to manage
// CC Profiles or the whole contact center, else 403 `missing_scope`.
export class ScriptsService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * @returns {Promise<{items: Array<{id, name, mode: 'simple'|'advanced',
   *   isPublished: boolean, hasDraft: boolean,
   *   usedBy: {queues: number, profiles: number}, updatedAt}>}>}
   */
  async list() {
    return internalRequest(this.sdk, '/scripts', 'GET');
  }

  /**
   * One script: the version being worked on, or the one asked for.
   * @param {string} scriptId
   * @param {Object} [options]
   * @param {string} [options.versionId] - look at one of its versions
   * @returns {Promise<{id, name, mode, script: {opening, questions, closing,
   *   addToDescription}|null, version: {id, rev, isPublished, isCurrent}|null,
   *   versions: Array<Object>, problems: Array<{message, question?}>,
   *   usedBy}>} script is null for one made in the workflow builder
   */
  async get(scriptId, { versionId } = {}) {
    this.sdk.validateParams({ scriptId }, { scriptId: ID });
    return internalRequest(this.sdk, `/scripts/${scriptId}`, 'GET', {
      query: versionId ? { versionId } : {},
    });
  }

  /**
   * The fields an answer can be saved to.
   * @returns {Promise<{groups: Array<{object: string, fields: Array<{path,
   *   label, fits: string[], maxLength?, options?, isCustom?}>}>}>}
   */
  async fields() {
    return internalRequest(this.sdk, '/scripts/fields', 'GET');
  }

  /**
   * @param {Object} options
   * @param {string} options.name
   * @param {'blank'|'message'|'visit'|'qualify'} [options.starter]
   * @param {string} [options.copyFrom] - id of the script to copy
   * @returns {Promise<{id: string}>}
   */
  async create({ name, starter, copyFrom }) {
    this.sdk.validateParams({ name }, { name: ID });
    const body = { name };
    if (starter) body.starter = starter;
    if (copyFrom) body.copyFrom = copyFrom;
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
   * @returns {Promise<Object>} as get()
   */
  async publish(scriptId, base) {
    this.sdk.validateParams({ scriptId, base }, { scriptId: ID, base: BASE });
    return internalRequest(this.sdk, `/scripts/${scriptId}/publish`, 'POST', {
      body: { base },
    });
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
