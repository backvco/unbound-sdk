import { internalRequest } from '../base.js';

/** Changes visitors asked for in a chat or form, waiting for staff. */
export class ContactChangesService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * @param {Object} options
   * @param {'people'|'company'} options.objectName
   * @param {string} options.recordId
   * @returns {Promise<{changes: Array}>}
   */
  async list({ objectName, recordId } = {}) {
    this.sdk.validateParams(
      { objectName, recordId },
      {
        objectName: { type: 'string', required: true },
        recordId: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/object/contactChanges/${objectName}/${recordId}`,
      'GET',
    );
  }

  /**
   * @param {string} id
   * @param {Object} options
   * @param {'add'|'makePrimary'|'update'|'decline'} options.action
   * @param {string} [options.note] How identity was checked. Marks a new
   *   phone or email as verified by staff.
   * @returns {Promise<{id: string, status: string, resolution?: string}>}
   */
  async resolve(id, { action, note } = {}) {
    this.sdk.validateParams(
      { id, action, note },
      {
        id: { type: 'string', required: true },
        action: { type: 'string', required: true },
        note: { type: 'string', required: false },
      },
    );
    return internalRequest(
      this.sdk,
      `/object/contactChanges/${id}/resolve`,
      'POST',
      { body: { action, note } },
    );
  }
}
