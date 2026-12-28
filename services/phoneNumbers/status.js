import { internalRequest } from '../../base.js';

// phoneNumbers/status.js :: status methods :: manual carrier recheck for a pending number
export const statusMethods = {
  async checkStatus(id) {
    this.sdk.validateParams(
      { id },
      {
        id: { type: 'string', required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/phoneNumbers/${id}/status/check`,
      'POST',
      {},
    );
    return result;
  },
};
