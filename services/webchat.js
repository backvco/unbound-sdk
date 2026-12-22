import { WebchatIdentityService } from './webchatIdentity.js';
import { internalRequest } from '../base.js';
import { WebchatVisitorService } from './webchat/VisitorService.js';

// WebChat P0: agent-facing widget CRUD. Endpoints live under
// /webchat/widgets/ (checkApiAuth) -- deliberately not bare /webchat/, which
// is the (now-implemented, P7) unauthenticated visitor surface -- see
// `sdk.webchat.visitor` (./webchat/VisitorService.js) (plan §5/§10 Q7).
export class WebchatWidgetsService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * List WebChat widgets for the authenticated account.
   * @returns {Promise<Array<Object>>}
   */
  async list() {
    return internalRequest(this.sdk, '/webchat/widgets', 'GET');
  }

  /**
   * Get a single WebChat widget by id.
   * @param {string} widgetId
   * @returns {Promise<Object>}
   */
  async get(widgetId) {
    this.sdk.validateParams(
      { widgetId },
      { widgetId: { type: 'string', required: true } },
    );

    return internalRequest(this.sdk, `/webchat/widgets/${widgetId}`, 'GET');
  }

  /**
   * Create a WebChat widget. identitySecret is always server-generated and
   * returned once (plaintext) in this response only -- never on list/get.
   * @param {Object} options
   * @param {string} options.name
   * @param {'draft'|'active'|'paused'} [options.status]
   * @param {'workflow'|'queue'} [options.routeType]
   * @param {'full'|'first'|'firstLastInitial'} [options.agentNameDisplay]
   * @returns {Promise<Object>}
   */
  async create(options) {
    this.sdk.validateParams(
      { name: options?.name },
      { name: { type: 'string', required: true } },
    );

    const params = { body: { ...options } };

    return internalRequest(this.sdk, '/webchat/widgets', 'POST', params);
  }

  /**
   * Update a WebChat widget. Pass regenerateIdentitySecret:true to rotate
   * the identity secret (returned once, plaintext, in this response).
   * @param {string} widgetId
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async update(widgetId, options) {
    this.sdk.validateParams(
      { widgetId },
      { widgetId: { type: 'string', required: true } },
    );

    const params = { body: { ...options } };

    return internalRequest(
      this.sdk,
      `/webchat/widgets/${widgetId}`,
      'PUT',
      params,
    );
  }

  /**
   * Delete (soft) a WebChat widget.
   * @param {string} widgetId
   * @returns {Promise<Object>}
   */
  async delete(widgetId) {
    this.sdk.validateParams(
      { widgetId },
      { widgetId: { type: 'string', required: true } },
    );

    return internalRequest(
      this.sdk,
      `/webchat/widgets/${widgetId}`,
      'DELETE',
    );
  }
}

export class WebchatConversationMessagesService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * List messages for a webchat conversation (agent view).
   * @param {string} widgetId
   * @param {string} engagementSessionId
   * @param {Object} [options]
   * @param {string} [options.before] - cursor: return messages created before this
   * @param {number} [options.limit]
   * @returns {Promise<Array<Object>>}
   */
  async list(widgetId, engagementSessionId, options = {}) {
    this.sdk.validateParams(
      { widgetId, engagementSessionId },
      {
        widgetId: { type: 'string', required: true },
        engagementSessionId: { type: 'string', required: true },
      },
    );

    const { before, limit } = options;

    return internalRequest(
      this.sdk,
      `/webchat/widgets/${widgetId}/conversations/${engagementSessionId}/messages`,
      'GET',
      { query: { before, limit } },
    );
  }

  /**
   * Send a message into a webchat conversation as an agent.
   * @param {string} widgetId
   * @param {string} engagementSessionId
   * @param {Object} options
   * @param {string} [options.message]
   * @param {Object} [options.media]
   * @param {Object|Array} [options.card] - v1 chat card `{schemaVersion, blocks}` or a blocks array
   * @returns {Promise<Object>}
   */
  async send(widgetId, engagementSessionId, options) {
    this.sdk.validateParams(
      {
        widgetId,
        engagementSessionId,
        message: options?.message,
        media: options?.media,
        card: options?.card,
      },
      {
        widgetId: { type: 'string', required: true },
        engagementSessionId: { type: 'string', required: true },
        message: { type: 'string', required: false },
        media: { type: 'object', required: false },
        card: { type: 'object', required: false },
      },
    );

    const params = { body: { ...options } };

    return internalRequest(
      this.sdk,
      `/webchat/widgets/${widgetId}/conversations/${engagementSessionId}/messages`,
      'POST',
      params,
    );
  }

  /**
   * Hide a link preview on a webchat message (same as chat.hideUnfurl).
   * @param {string} widgetId
   * @param {string} engagementSessionId
   * @param {string} messageId
   * @param {Object} options
   * @param {string} options.url
   */
  async hideUnfurl(widgetId, engagementSessionId, messageId, { url } = {}) {
    this.sdk.validateParams(
      { widgetId, engagementSessionId, messageId, url },
      {
        widgetId: { type: 'string', required: true },
        engagementSessionId: { type: 'string', required: true },
        messageId: { type: 'string', required: true },
        url: { type: 'string', required: true },
      },
    );
    return internalRequest(
      this.sdk,
      `/webchat/widgets/${widgetId}/conversations/${engagementSessionId}/messages/${messageId}/unfurls/hide`,
      'POST',
      { body: { url } },
    );
  }
}

export class WebchatConversationsService {
  constructor(sdk) {
    this.sdk = sdk;
    this.messages = new WebchatConversationMessagesService(sdk);
    this.identity = new WebchatIdentityService(sdk);
  }

  /**
   * Send a typing indicator into a webchat conversation as an agent.
   * @param {string} widgetId
   * @param {string} engagementSessionId
   * @param {boolean} isTyping
   * @returns {Promise<Object>}
   */
  async typing(widgetId, engagementSessionId, isTyping) {
    this.sdk.validateParams(
      { widgetId, engagementSessionId },
      {
        widgetId: { type: 'string', required: true },
        engagementSessionId: { type: 'string', required: true },
      },
    );

    const params = { body: { isTyping: isTyping !== false } };

    return internalRequest(
      this.sdk,
      `/webchat/widgets/${widgetId}/conversations/${engagementSessionId}/typing`,
      'POST',
      params,
    );
  }

  /**
   * Look up a webchat conversation by engagementSessionId -- resolves the
   * widgetId + verified-visitor badge data for the agent thread.
   * @param {string} engagementSessionId
   * @returns {Promise<Object>}
   */
  async get(engagementSessionId) {
    this.sdk.validateParams(
      { engagementSessionId },
      { engagementSessionId: { type: 'string', required: true } },
    );

    return internalRequest(
      this.sdk,
      `/webchat/widgets/conversations/${engagementSessionId}`,
      'GET',
    );
  }

  /**
   * Agent-initiated "End chat" -- ends the webchat session only (same
   * completeConversation() path as visitor end / idle timeout, reason
   * 'agentEnded'). Only offered client-side when another channel (open
   * text conversation or a live call) is still open on the task; the task
   * itself keeps running (task-park-webchat-endchat-plan.md R2).
   * @param {string} widgetId
   * @param {string} engagementSessionId
   * @returns {Promise<Object>}
   */
  async end(widgetId, engagementSessionId) {
    this.sdk.validateParams(
      { widgetId, engagementSessionId },
      {
        widgetId: { type: 'string', required: true },
        engagementSessionId: { type: 'string', required: true },
      },
    );

    return internalRequest(
      this.sdk,
      `/webchat/widgets/${widgetId}/conversations/${engagementSessionId}/end`,
      'POST',
    );
  }
}

export class WebchatService {
  constructor(sdk) {
    this.sdk = sdk;
    this.widgets = new WebchatWidgetsService(sdk);
    this.conversations = new WebchatConversationsService(sdk);
    // Public visitor surface (plan §10 Q7, esign.public pattern) -- no
    // agent token required; a custom-UI integration constructs its own sdk
    // instance with just `{namespace}` and uses only this namespace.
    this.visitor = new WebchatVisitorService(sdk);
  }

  /**
   * Send an agent webchat message on a task. The server resolves the
   * widget + engagement from the task — callers must not UOQL
   * webchatConversations for widgetId.
   *
   * @param {Object} options
   * @param {string} options.taskId
   * @param {string} [options.message]
   * @param {Object} [options.media]
   * @param {Object|Array} [options.card]
   * @returns {Promise<Object>}
   */
  async sendOnTask(options = {}) {
    const { taskId, message, media, card } = options;

    this.sdk.validateParams(
      { taskId, message, media, card },
      {
        taskId: { type: 'string', required: true },
        message: { type: 'string', required: false },
        media: { type: 'object', required: false },
        card: { type: 'object', required: false },
      },
    );

    const body = {};
    if (message !== undefined) body.message = message;
    if (media !== undefined) body.media = media;
    if (card !== undefined) body.card = card;

    return internalRequest(
      this.sdk,
      `/webchat/tasks/${taskId}/messages`,
      'POST',
      { body },
    );
  }

  /**
   * Agent/bot typing indicator on a task's webchat. Server resolves the
   * engagement from the task — callers must not UOQL widgetId.
   *
   * @param {Object} options
   * @param {string} options.taskId
   * @param {boolean} options.isTyping
   * @returns {Promise<Object>}
   */
  async typingOnTask(options = {}) {
    const { taskId, isTyping } = options;

    this.sdk.validateParams(
      { taskId, isTyping },
      {
        taskId: { type: 'string', required: true },
        isTyping: { type: 'boolean', required: true },
      },
    );

    return internalRequest(
      this.sdk,
      `/webchat/tasks/${taskId}/typing`,
      'POST',
      { body: { isTyping } },
    );
  }

  /**
   * Staff-only system note on a task's webchat feed (visibility=internal).
   * Not sent to the visitor. Server resolves engagement from the task.
   *
   * @param {Object} options
   * @param {string} options.taskId
   * @param {string} options.message
   * @returns {Promise<Object>}
   */
  async noteOnTask(options = {}) {
    const { taskId, message } = options;

    this.sdk.validateParams(
      { taskId, message },
      {
        taskId: { type: 'string', required: true },
        message: { type: 'string', required: true },
      },
    );

    return internalRequest(
      this.sdk,
      `/webchat/tasks/${taskId}/notes`,
      'POST',
      { body: { message } },
    );
  }
}
