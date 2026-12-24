import { internalRequest } from '../base.js';
import { WorkflowToolsService, WorkflowMcpTokensService } from './workflowTools.js';

export class WorkflowsService {
  constructor(sdk) {
    this.sdk = sdk;
    this.items = new WorkflowItemsService(sdk);
    this.connections = new WorkflowConnectionsService(sdk);
    this.sessions = new WorkflowSessionsService(sdk);
    // P5: MCP tools/tokens surface (workflows-v2-plan.md "REST twin + SDK" row).
    this.tools = new WorkflowToolsService(sdk);
    this.mcpTokens = new WorkflowMcpTokensService(sdk);
  }

  async listModules({ workflowType } = {}) {
    const params = {
      query: workflowType ? { workflowType } : {},
    };

    const result = await internalRequest(this.sdk, '/workflows/modules', 'GET', params);
    return result;
  }

  // Places every module on a version. Main path goes down, branches sit
  // beside the module they leave. Published versions are rejected.
  async layoutVersion(workflowVersionId) {
    this.sdk.validateParams(
      { workflowVersionId },
      {
        workflowVersionId: { type: 'string', required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/workflows/${workflowVersionId}/layout`,
      'POST',
      { body: {} },
    );
    return result;
  }

  async listFormulaFunctions() {
    const result = await internalRequest(this.sdk, 
      '/workflows/formula-functions',
      'GET',
    );
    return result;
  }

  async getAvailableHolidaySets() {
    const result = await internalRequest(this.sdk, 
      '/workflows/holiday-sets',
      'GET',
    );
    return result;
  }

  async simulateWebhook(webhookSettings) {
    this.sdk.validateParams(
      { webhookSettings },
      {
        webhookSettings: { type: 'object', required: true },
      },
    );

    const params = {
      body: { webhookSettings },
    };

    const result = await internalRequest(this.sdk, 
      '/workflows/webhook/simulate',
      'POST',
      params,
    );
    return result;
  }

  async simulateLookup(lookupSettings) {
    this.sdk.validateParams(
      { lookupSettings },
      {
        lookupSettings: { type: 'object', required: true },
      },
    );

    const params = {
      body: { lookupSettings },
    };

    const result = await internalRequest(this.sdk, 
      '/workflows/lookup/simulate',
      'POST',
      params,
    );
    return result;
  }

  async simulateTimeControl(timeControlSettings, testDateTime = null) {
    this.sdk.validateParams(
      { timeControlSettings },
      {
        timeControlSettings: { type: 'object', required: true },
      },
    );

    const params = {
      body: { timeControlSettings, testDateTime },
    };

    const result = await internalRequest(this.sdk, 
      '/workflows/timeControl/simulate',
      'POST',
      params,
    );
    return result;
  }

  // Delete guard (soft-delete workflows / hard-delete draft versions):
  // resolves everything a workflow (or a specific draft version) is
  // referenced by, so the client can block the delete with a named list
  // instead of a generic FK error. Exactly one of workflowId/
  // workflowVersionId is expected.
  async references({ workflowId, workflowVersionId } = {}) {
    this.sdk.validateParams(
      { workflowId, workflowVersionId },
      {
        workflowId: { type: 'string', required: false },
        workflowVersionId: { type: 'string', required: false },
      },
    );

    const query = {};
    if (workflowId) query.workflowId = workflowId;
    if (workflowVersionId) query.workflowVersionId = workflowVersionId;

    const result = await internalRequest(this.sdk, '/workflows/references', 'GET', {
      query,
    });
    return result;
  }

  // P6 §6 — variable catalogue (inputs/system/context/module outputs) for
  // the designer's `{{` autocomplete + variables panel.
  async variables(versionId) {
    this.sdk.validateParams(
      { versionId },
      {
        versionId: { type: 'string', required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/workflows/${versionId}/variables`,
      'GET',
    );
    return result;
  }
}

export class WorkflowItemsService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  async delete(id) {
    this.sdk.validateParams(
      { id },
      {
        id: { type: 'string', required: true },
      },
    );

    const params = {
      body: {
        where: {
          id,
        },
      },
    };

    const result = await internalRequest(this.sdk, 
      '/object/workflowItems',
      'DELETE',
      params,
    );
    return result;
  }

  async list(workflowVersionId) {
    this.sdk.validateParams(
      { workflowVersionId },
      {
        workflowVersionId: { type: 'string', required: true },
      },
    );

    const params = {
      query: {
        expandDetails: true,
        workflowVersionId,
      },
    };

    const result = await internalRequest(this.sdk, 
      '/object/workflowItems',
      'GET',
      params,
    );
    return result;
  }

  async get(id) {
    this.sdk.validateParams(
      { id },
      {
        id: { type: 'string', required: true },
      },
    );

    return this.sdk.objects.byId({
      object: 'workflowItems',
      id,
    });
  }

  async create({
    workflowVersionId,
    category,
    type,
    description,
    position,
    settings,
  }) {
    this.sdk.validateParams(
      { workflowVersionId, category, type },
      {
        workflowVersionId: { type: 'string', required: true },
        category: { type: 'string', required: true },
        type: { type: 'string', required: true },
        description: { type: 'string', required: false },
        position: { type: 'object', required: false },
        settings: { type: 'object', required: false },
      },
    );

    const params = {
      body: {
        workflowVersionId,
        category,
        type,
        description,
        position,
        settings,
      },
    };

    const result = await internalRequest(this.sdk, 
      '/object/workflowItems',
      'POST',
      params,
    );
    return result;
  }

  async update({
    id,
    description,
    label,
    labelBgColor,
    labelTextColor,
    descriptionBgColor,
    descriptionTextColor,
    icon,
    iconBgColor,
    iconTextColor,
    ports,
    connections,
    position,
    settings,
  }) {
    this.sdk.validateParams(
      { id },
      {
        id: { type: 'string', required: true },
        description: { type: 'string', required: false },
        label: { type: 'string', required: false },
        labelBgColor: { type: 'string', required: false },
        labelTextColor: { type: 'string', required: false },
        descriptionBgColor: { type: 'string', required: false },
        descriptionTextColor: { type: 'string', required: false },
        icon: { type: 'string', required: false },
        iconBgColor: { type: 'string', required: false },
        iconTextColor: { type: 'string', required: false },
        ports: { type: 'array', required: false },
        connections: { type: 'object', required: false },
        position: { type: 'object', required: false },
        settings: { type: 'object', required: false },
      },
    );

    const updateData = {};
    if (description !== undefined) updateData.description = description;
    if (label !== undefined) updateData.label = label;
    if (labelBgColor !== undefined) updateData.labelBgColor = labelBgColor;
    if (labelTextColor !== undefined)
      updateData.labelTextColor = labelTextColor;
    if (descriptionBgColor !== undefined)
      updateData.descriptionBgColor = descriptionBgColor;
    if (descriptionTextColor !== undefined)
      updateData.descriptionTextColor = descriptionTextColor;
    if (icon !== undefined) updateData.icon = icon;
    if (iconBgColor !== undefined) updateData.iconBgColor = iconBgColor;
    if (iconTextColor !== undefined) updateData.iconTextColor = iconTextColor;
    if (ports !== undefined) updateData.ports = ports;
    if (position !== undefined) updateData.position = position;
    if (settings !== undefined) updateData.settings = settings;

    const params = {
      body: {
        where: {
          id,
        },
        update: updateData,
      },
    };

    const result = await internalRequest(this.sdk, 
      '/object/workflowItems',
      'PUT',
      params,
    );
    return result;
  }
}

export class WorkflowConnectionsService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  async delete(
    workflowItemId,
    workflowItemPortId,
    inWorkflowItemId,
    inWorkflowItemPortId,
  ) {
    this.sdk.validateParams(
      {
        workflowItemId,
        workflowItemPortId,
        inWorkflowItemId,
        inWorkflowItemPortId,
      },
      {
        workflowItemId: { type: 'string', required: true },
        workflowItemPortId: { type: 'string', required: true },
        inWorkflowItemId: { type: 'string', required: true },
        inWorkflowItemPortId: { type: 'string', required: true },
      },
    );

    const params = {
      body: {
        where: {
          workflowItemId,
          workflowItemPortId,
          inWorkflowItemId,
          inWorkflowItemPortId,
        },
      },
    };

    const result = await internalRequest(this.sdk, 
      '/object/workflowItemConnections',
      'DELETE',
      params,
    );
    return result;
  }

  async create({
    workflowItemPortId,
    workflowItemId,
    inWorkflowItemId,
    inWorkflowItemPortId,
  }) {
    this.sdk.validateParams(
      {
        workflowItemPortId,
        workflowItemId,
        inWorkflowItemId,
        inWorkflowItemPortId,
      },
      {
        workflowItemPortId: { type: 'string', required: true },
        workflowItemId: { type: 'string', required: true },
        inWorkflowItemId: { type: 'string', required: true },
        inWorkflowItemPortId: { type: 'string', required: true },
      },
    );

    const params = {
      body: {
        workflowItemPortId,
        workflowItemId,
        inWorkflowItemId,
        inWorkflowItemPortId,
      },
    };

    const result = await internalRequest(this.sdk, 
      '/object/workflowItemConnections',
      'POST',
      params,
    );
    return result;
  }
}

export class WorkflowSessionsService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  async create(workflowVersionId, sessionData) {
    this.sdk.validateParams(
      { workflowVersionId, sessionData },
      {
        workflowVersionId: { type: 'string', required: true },
        sessionData: { type: 'object', required: false },
      },
    );

    const params = {
      body: sessionData,
    };

    const result = await internalRequest(this.sdk, 
      `/workflows/session/${workflowVersionId}`,
      'POST',
      params,
    );
    return result;
  }

  async get(sessionId) {
    this.sdk.validateParams(
      { sessionId },
      {
        sessionId: { type: 'string', required: true },
      },
    );

    return this.sdk.objects.byId({
      object: 'workflowSessions',
      id: sessionId,
    });
  }

  /**
   * @param {string} sessionId
   * @param {Object} [updateData]
   * @param {Object} [options]
   * @param {boolean} [options.httpOnly=false] - send it over HTTP, for a step
   *   that can take longer than the live connection waits (30 seconds)
   */
  async update(sessionId, updateData, { httpOnly = false } = {}) {
    this.sdk.validateParams(
      { sessionId, updateData },
      {
        sessionId: { type: 'string', required: true },
        updateData: { type: 'object', required: false },
      },
    );

    const params = {
      body: updateData,
      ...(httpOnly ? { httpOnly: true } : {}),
    };

    const result = await internalRequest(this.sdk, 
      `/workflows/session/${sessionId}`,
      'PUT',
      params,
    );
    return result;
  }

  /**
   * @param {string} sessionId
   * @param {string} [reason] - passed through as body.reason -- the
   *   sessionComplete.js controller already accepts this (defaults to
   *   'completed' server-side); P7's exitProgramMember.js passes
   *   'programExit'. Backward compatible -- omitting it is unchanged.
   */
  async complete(sessionId, reason) {
    this.sdk.validateParams(
      { sessionId, reason },
      {
        sessionId: { type: 'string', required: true },
        reason: { type: 'string', required: false },
      },
    );

    const params = reason ? { body: { reason } } : {};

    const result = await internalRequest(this.sdk,
      `/workflows/session/${sessionId}/complete`,
      'PUT',
      params,
    );
    return result;
  }

  async logTranscript(sessionId, transcriptData) {
    this.sdk.validateParams(
      { sessionId },
      {
        sessionId: { type: 'string', required: true },
      },
    );

    const params = {
      body: transcriptData,
    };

    const result = await internalRequest(this.sdk, 
      `/workflows/session/${sessionId}/transcript`,
      'POST',
      params,
    );
    return result;
  }

  async replay(sessionId) {
    this.sdk.validateParams(
      { sessionId },
      {
        sessionId: { type: 'string', required: true },
      },
    );

    const result = await internalRequest(this.sdk, 
      `/workflows/session/${sessionId}/replay`,
      'GET',
    );
    return result;
  }

  // search: phone/email/name, same matching as sessions.list(). allVersions:
  // widen the summary cards + abandoned-by-module to every version of this
  // version's workflow (module/connector traffic on the canvas always
  // stays scoped to workflowVersionId -- the canvas is per-version).
  async analytics(
    workflowVersionId,
    { startDate, endDate, search, allVersions } = {},
  ) {
    this.sdk.validateParams(
      { workflowVersionId, startDate, endDate },
      {
        workflowVersionId: { type: 'string', required: true },
        startDate: { type: 'string', required: true },
        endDate: { type: 'string', required: true },
      },
    );

    const query = { startDate, endDate };
    if (search) query.search = search;
    if (allVersions) query.allVersions = true;

    const result = await internalRequest(this.sdk,
      `/workflows/${workflowVersionId}/analytics`,
      'GET',
      { query },
    );
    return result;
  }

  // P10 click-to-filter: GET /workflows/:workflowVersionId/sessions ->
  // {sessionIds}. filter is {workflowItemId?, fromItemId?, toItemId?,
  // startDate?, endDate?} -- workflowItemId alone, or fromItemId+toItemId
  // together, is required (validated server-side in sessionsByPath.js).
  async sessionsByPath(workflowVersionId, filter = {}) {
    this.sdk.validateParams(
      { workflowVersionId },
      {
        workflowVersionId: { type: 'string', required: true },
      },
    );

    const { workflowItemId, fromItemId, toItemId, startDate, endDate } =
      filter || {};
    const query = {};
    if (workflowItemId) query.workflowItemId = workflowItemId;
    if (fromItemId) query.fromItemId = fromItemId;
    if (toItemId) query.toItemId = toItemId;
    if (startDate) query.startDate = startDate;
    if (endDate) query.endDate = endDate;

    const result = await internalRequest(
      this.sdk,
      `/workflows/${workflowVersionId}/sessions`,
      'GET',
      { query },
    );
    return result;
  }

  // Sessions page rebuild: sessions for a workflow across every version
  // (pass workflowId) or one version (pass workflowVersionId), with
  // server-side search across phone/email/caller-name so the list shows a
  // real caller instead of a raw session id. GET /workflows/sessions/list.
  // Either workflowId or workflowVersionId is required; the rest is
  // optional (workflowItemId / fromItemId+toItemId reuse the same P10
  // path-filter shape as sessionsByPath, and require workflowVersionId).
  async list({
    workflowId,
    workflowVersionId,
    search,
    workflowItemId,
    fromItemId,
    toItemId,
    startDate,
    endDate,
    limit,
    before,
    activeOnly,
    source,
  } = {}) {
    this.sdk.validateParams(
      { workflowId, workflowVersionId },
      {
        workflowId: { type: 'string', required: false },
        workflowVersionId: { type: 'string', required: false },
      },
    );
    if (!workflowId && !workflowVersionId) {
      throw new Error('workflowId or workflowVersionId is required.');
    }

    const query = {};
    if (workflowId) query.workflowId = workflowId;
    if (workflowVersionId) query.workflowVersionId = workflowVersionId;
    if (search) query.search = search;
    if (workflowItemId) query.workflowItemId = workflowItemId;
    if (fromItemId) query.fromItemId = fromItemId;
    if (toItemId) query.toItemId = toItemId;
    if (startDate) query.startDate = startDate;
    if (endDate) query.endDate = endDate;
    if (limit) query.limit = limit;
    if (before) query.before = before;
    if (activeOnly) query.activeOnly = true;
    if (source) query.source = source;

    const result = await internalRequest(this.sdk, '/workflows/sessions/list', 'GET', {
      query,
    });
    return result;
  }
}
