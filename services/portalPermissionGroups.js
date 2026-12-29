import { internalRequest } from '../base.js';

const BASE = '/portals/permission-groups';
const text = { type: 'string', required: true };

// What the people of clients may do in the customer portal: one list of
// permission groups for the account. Manager, On-call person and Viewer are
// built in and cannot be changed. Giving one person a group is
// sdk.serviceProfiles.portal.invite() and changeGroup().
export class PortalPermissionGroupsService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * Every group, the built-in ones first.
   * @returns {Promise<{items: Array<{role: string, groupId?: string,
   *   name: string, isBuiltIn: boolean, rights: object, peopleCount: number,
   *   version?: number, updatedAt?: string, updatedBy?: string}>}>} role:
   *   'custom' for a group of the account, which has a groupId and a version.
   *   rights: scripts, greeting, note, messageTypes, hours and onCall are
   *   'none', 'view' or 'edit', messages is 'none', 'notMedical' or 'view',
   *   people and ownOnCall are true or false
   */
  async list() {
    return internalRequest(this.sdk, BASE, 'GET');
  }

  /**
   * @param {object} group
   * @param {string} group.name - clients can read it in the portal
   * @param {object} group.rights - every right, see list()
   * @returns {Promise<{groupId: string, name: string, rights: object,
   *   version: number}>}
   */
  async create({ name, rights } = {}) {
    this.sdk.validateParams(
      { name, rights },
      { name: text, rights: { type: 'object', required: true } },
    );
    return internalRequest(this.sdk, BASE, 'POST', { body: { name, rights } });
  }

  /**
   * Counts at once for everybody who has this group.
   * @param {string} groupId
   * @param {object} group
   * @param {string} group.name
   * @param {object} group.rights - every right, see list()
   * @param {number} group.version - from list(). When somebody else saved
   *   meanwhile the error code is `version_conflict`
   */
  async update(groupId, { name, rights, version } = {}) {
    this.sdk.validateParams(
      { groupId, name, rights, version },
      {
        groupId: text,
        name: text,
        rights: { type: 'object', required: true },
        version: { type: 'number', required: true },
      },
    );
    return internalRequest(this.sdk, `${BASE}/${groupId}`, 'PUT', {
      body: { name, rights, version },
    });
  }

  /**
   * @param {string} groupId
   * @param {object} [options]
   * @param {{role?: string, groupId?: string}} [options.moveTo] - the group
   *   its people get instead. Without it a group in use is refused with the
   *   error code `group_in_use`
   * @returns {Promise<{ok: true, moved: number}>}
   */
  async delete(groupId, { moveTo } = {}) {
    this.sdk.validateParams({ groupId }, { groupId: text });
    return internalRequest(this.sdk, `${BASE}/${groupId}`, 'DELETE', {
      body: moveTo ? { moveTo } : {},
    });
  }

  /**
   * Who changed this group, the newest first.
   * @param {string} groupId
   * @returns {Promise<{items: Array<{id: string, did: string,
   *   before: object|null, after: object|null, actorId: string|null,
   *   createdAt: string}>}>} did: 'created', 'changed' or 'deleted'
   */
  async history(groupId) {
    this.sdk.validateParams({ groupId }, { groupId: text });
    return internalRequest(this.sdk, `${BASE}/${groupId}/history`, 'GET');
  }
}

export default PortalPermissionGroupsService;
