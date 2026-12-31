import { internalRequest } from '../../base.js';
import { taskWorkspaceMethods } from './TaskWorkspaceMethods.js';
export class TaskService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * Create a new task in the task router system
   * Creates a task for routing to available workers based on skills and queue assignment.
   * Tasks can be phone calls, chats, emails, or other custom types.
   *
   * @param {Object} options - Parameters
   * @param {string} options.type - The type of task: 'chat', 'phoneCall', 'email', or 'other' (required)
   * @param {string} options.queueId - The queue ID to route the task to (required)
   * @param {string|string[]} [options.requiredSkills] - Required skill IDs that workers must have (single ID or array)
   * @param {string|string[]} [options.optionalSkills] - Optional skill IDs that are preferred but not required (single ID or array)
   * @param {string|string[]} [options.skills] - Alias for requiredSkills (single ID or array)
   * @param {number} [options.priority=0] - Task priority (higher values = higher priority)
   * @param {string} [options.subject] - Subject or title for the task (defaults to "New {type}" if not provided)
   * @param {string} [options.cdrId] - Call detail record ID to associate with this task (for voice tasks)
   * @param {string} [options.peopleId] - Person ID associated with this task
   * @param {string} [options.companyId] - Company ID associated with this task
   * @param {boolean} [options.createEngagement=false] - Whether to automatically create an engagement session for this task
   * @param {string} [options.relatedObject] - Related object type for metadata tracking (automatically set if createEngagement is true)
   * @param {string} [options.relatedId] - Related object ID for metadata tracking (automatically set if createEngagement is true)
   * @param {string} [options.parentTaskId] - Parent task id (wrapUp follow-up / requeue)
   * @param {string} [options.preferredWorkerId] - Preferred worker id persisted on create INSERT
   * @param {string} [options.direction] - Who started the contact: 'inbound' (the customer), 'outbound' (us) or 'internal' (between colleagues). A call with a `cdrId` takes it from the call when omitted.
   * @param {string} [options.from] - Number or address that started the contact. Saved on the task, and used for the closed-queue reply to a text. A call with a `cdrId` takes it from the call when omitted.
   * @param {string} [options.to] - Number or address that was contacted; a closed-queue reply to a text is sent from it. A call with a `cdrId` takes it from the call when omitted.
   * @param {number} [options.queueClosedHop] - How many closed queues this contact has already been sent on from
   * @param {string} [options.source] - Engagement `source` when `createEngagement` is true (e.g. `'portal'`)
   * @param {Object} [options.metadata] - Arbitrary metadata to attach to the task at creation (e.g. `{ textConversationId }`). Passed through as-is; whether it is persisted depends on the receiving endpoint honoring `metadata` in the request body.
   * @returns {Promise<Object>} Object containing the created task information
   * @returns {string} result.id - The unique identifier for the created task
   *
   * @example
   * // Create a basic phone call task
   * const task = await sdk.taskRouter.task.create({
   *   type: 'phoneCall',
   *   queueId: 'queue123'
   * });
   * console.log(task.id); // "task789"
   *
   * @example
   * // Create a chat task with required skills
   * const task = await sdk.taskRouter.task.create({
   *   type: 'chat',
   *   queueId: 'queue123',
   *   requiredSkills: ['skill456', 'skill789'],
   *   priority: 5,
   *   subject: 'Customer support inquiry'
   * });
   *
   * @example
   * // Create a voice task with CDR and auto-engagement
   * const task = await sdk.taskRouter.task.create({
   *   type: 'phoneCall',
   *   queueId: 'queue123',
   *   cdrId: 'cdr456',
   *   peopleId: 'person789',
   *   companyId: 'company123',
   *   createEngagement: true,
   *   subject: 'Inbound sales call'
   * });
   *
   * @example
   * // Create an email task with metadata
   * const task = await sdk.taskRouter.task.create({
   *   type: 'email',
   *   queueId: 'queue123',
   *   optionalSkills: 'skill999',
   *   relatedObject: 'supportTicket',
   *   relatedId: 'ticket123'
   * });
   */
  async create(options = {}) {
    const {
      type,
      queueId,
      requiredSkills,
      optionalSkills,
      skills,
      priority,
      subject,
      peopleId,
      companyId,
      createEngagement,
      relatedObject,
      relatedId,
      cdrId,
      sipCallId,
      aiChatSessionId,
      parentTaskId,
      preferredWorkerId,
      isRoutable,
      metadata,
      source,
      direction,
      from,
      to,
      queueClosedHop,
    } = options;

    this.sdk.validateParams(
      {
        type,
        queueId,
        requiredSkills,
        optionalSkills,
        skills,
        priority,
        subject,
        cdrId,
        peopleId,
        companyId,
        createEngagement,
        relatedObject,
        relatedId,
        sipCallId,
        aiChatSessionId,
        parentTaskId,
        preferredWorkerId,
        isRoutable,
        metadata,
        source,
        direction,
        from,
        to,
        queueClosedHop,
      },
      {
        type: { type: 'string', required: true },
        queueId: { type: 'string', required: true },
        // requiredSkills: { type: ['string', 'array'], required: false },
        // optionalSkills: { type: ['string', 'array'], required: false },
        // skills: { type: ['string', 'array'], required: false },
        priority: { type: 'number', required: false },
        subject: { type: 'string', required: false },
        cdrId: { type: 'string', required: false },
        peopleId: { type: 'string', required: false },
        companyId: { type: 'string', required: false },
        createEngagement: { type: 'boolean', required: false },
        relatedObject: { type: 'string', required: false },
        relatedId: { type: 'string', required: false },
        sipCallId: { type: 'string', required: false },
        aiChatSessionId: { type: 'string', required: false },
        parentTaskId: { type: 'string', required: false },
        preferredWorkerId: { type: 'string', required: false },
        isRoutable: { type: 'boolean', required: false },
        metadata: { type: 'object', required: false },
        source: { type: 'string', required: false },
        direction: { type: 'string', required: false },
        from: { type: 'string', required: false },
        to: { type: 'string', required: false },
        queueClosedHop: { type: 'number', required: false },
      },
    );

    const params = {
      body: {
        type,
        queueId,
      },
    };

    if (requiredSkills !== undefined) {
      params.body.requiredSkills = requiredSkills;
    }

    if (optionalSkills !== undefined) {
      params.body.optionalSkills = optionalSkills;
    }

    if (skills !== undefined) {
      params.body.skills = skills;
    }

    if (priority !== undefined) {
      params.body.priority = priority;
    }

    if (subject !== undefined) {
      params.body.subject = subject;
    }

    if (cdrId !== undefined) {
      params.body.cdrId = cdrId;
    }

    if (peopleId !== undefined) {
      params.body.peopleId = peopleId;
    }

    if (companyId !== undefined) {
      params.body.companyId = companyId;
    }

    if (createEngagement !== undefined) {
      params.body.createEngagement = createEngagement;
    }

    if (relatedObject !== undefined) {
      params.body.relatedObject = relatedObject;
    }

    if (relatedId !== undefined) {
      params.body.relatedId = relatedId;
    }

    if (sipCallId !== undefined) {
      params.body.sipCallId = sipCallId;
    }

    if (aiChatSessionId !== undefined) {
      params.body.aiChatSessionId = aiChatSessionId;
    }

    if (parentTaskId !== undefined) {
      params.body.parentTaskId = parentTaskId;
    }

    if (preferredWorkerId !== undefined) {
      params.body.preferredWorkerId = preferredWorkerId;
    }

    if (isRoutable !== undefined) {
      params.body.isRoutable = isRoutable;
    }

    if (metadata !== undefined) {
      params.body.metadata = metadata;
    }

    if (source !== undefined) {
      params.body.source = source;
    }

    if (direction !== undefined) {
      params.body.direction = direction;
    }

    if (from !== undefined) {
      params.body.from = from;
    }

    if (to !== undefined) {
      params.body.to = to;
    }

    if (queueClosedHop !== undefined) {
      params.body.queueClosedHop = queueClosedHop;
    }

    const result = await internalRequest(this.sdk, '/taskRouter/tasks', 'POST', params);
    return result;
  }

  /**
   * Create a call to connect a user to a task
   * Creates an outbound call to a user's extension to connect them with an active task.
   * The task must have an associated CDR (call detail record) with a bridge ID.
   * The task cannot be in 'completed' or 'wrapUp' status.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to create a call for (required)
   * @param {string} [options.userId] - The user ID to call. If not provided, uses the authenticated user's ID
   * @returns {Promise<Object>} Object containing the task, user, and bridge information
   * @returns {string} result.taskId - The task ID that was connected
   * @returns {string} result.userId - The user ID that was called
   * @returns {string} result.bridgeId - The bridge ID used to connect the call
   *
   * @example
   * // Create a call to connect authenticated user to a task
   * const result = await sdk.taskRouter.task.createCall({
   *   taskId: 'task123'
   * });
   * console.log(result.taskId); // "task123"
   * console.log(result.bridgeId); // "bridge456"
   *
   * @example
   * // Create a call to connect specific user to a task
   * const result = await sdk.taskRouter.task.createCall({
   *   taskId: 'task123',
   *   userId: 'user789'
   * });
   * console.log(result.userId); // "user789"
   */
  async createCall(options = {}) {
    const { taskId, userId } = options;

    this.sdk.validateParams(
      { taskId, userId },
      {
        taskId: { type: 'string', required: true },
        userId: { type: 'string', required: false },
      },
    );

    const params = {
      body: {
        taskId,
      },
    };

    if (userId !== undefined) {
      params.body.userId = userId;
    }

    const result = await internalRequest(this.sdk, 
      '/taskRouter/tasks/callWorker',
      'PUT',
      params,
    );
    return result;
  }

  /**
   * Accept an assigned task
   * When a worker accepts a task that has been assigned to them, this changes the task status to 'connected'.
   * The worker must match the task assignment. If userId is not provided, uses the authenticated user's ID.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to accept (required)
   * @param {string} [options.userId] - The user ID accepting the task. If not provided, uses the authenticated user's ID
   * @returns {Promise<Object>} Object containing the task and worker information
   * @returns {string} result.taskId - The task ID that was accepted
   * @returns {string} result.workerId - The worker ID that accepted the task
   * @returns {string} result.userId - The user ID that accepted the task
   * @returns {string} result.workerSipCallId - The sipCallId of the worker who accepted the task
   *
   * @example
   * // Accept a task as authenticated user
   * const result = await sdk.taskRouter.task.accept({ taskId: 'task123' });
   * console.log(result.taskId); // "task123"
   * console.log(result.workerId); // "worker456"
   *
   * @example
   * // Accept a task for specific user
   * const result = await sdk.taskRouter.task.accept({
   *   taskId: 'task123',
   *   userId: 'user789'
   * });
   * @example
   * // Accept a task for specific user with a sipCallId
   * const result = await sdk.taskRouter.task.accept({
   *   taskId: 'task123',
   *   userId: 'user789'
   *   workerSipCallId: "a19ka-ada9a-adkadi198"
   * });
   */
  async accept(options = {}) {
    const { taskId, userId, workerId, workerSipCallId } = options;

    this.sdk.validateParams(
      { taskId, userId, workerSipCallId, workerId },
      {
        taskId: { type: 'string', required: true },
        userId: { type: 'string', required: false },
        workerSipCallId: { type: 'string', required: false },
        workerId: { type: 'string', required: false },
      },
    );

    const params = {
      body: {
        taskId,
      },
    };

    if (userId) {
      params.body.userId = userId;
    }
    if (workerId) {
      params.body.workerId = workerId;
    }
    if (workerSipCallId) {
      params.body.workerSipCallId = workerSipCallId;
    }

    const result = await internalRequest(this.sdk, 
      '/taskRouter/tasks/accept',
      'PUT',
      params,
    );
    return result;
  }

  /**
   * Reject an assigned task
   * When a worker rejects a task that has been assigned to them, the task is returned to the queue for reassignment.
   * The worker must match the task assignment. If userId is not provided, uses the authenticated user's ID.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to reject (required)
   * @param {string} [options.userId] - The user ID rejecting the task. If not provided, uses the authenticated user's ID
   * @returns {Promise<Object>} Object containing the task and worker information
   * @returns {string} result.taskId - The task ID that was rejected
   * @returns {string} result.workerId - The worker ID that rejected the task
   * @returns {string} result.userId - The user ID that rejected the task
   *
   * @example
   * // Reject a task as authenticated user
   * const result = await sdk.taskRouter.task.reject({ taskId: 'task123' });
   * console.log(result.taskId); // "task123"
   *
   * @example
   * // Reject a task for specific user
   * const result = await sdk.taskRouter.task.reject({
   *   taskId: 'task123',
   *   userId: 'user789'
   * });
   */
  async reject(options = {}) {
    const { taskId, userId } = options;

    this.sdk.validateParams(
      { taskId, userId },
      {
        taskId: { type: 'string', required: true },
        userId: { type: 'string', required: false },
      },
    );

    const params = {
      body: {
        taskId,
      },
    };

    if (userId) {
      params.body.userId = userId;
    }

    const result = await internalRequest(this.sdk, 
      '/taskRouter/tasks/reject',
      'PUT',
      params,
    );
    return result;
  }

  /**
   * Unassign a task back to pending (worker unlinked). Used by CC bot
   * drain for short-lived connected tasks — not park.
   *
   * @param {Object} options
   * @param {string} options.taskId
   * @returns {Promise<Object>}
   */
  async unassign(options = {}) {
    const { taskId, userId } = options;

    this.sdk.validateParams(
      { taskId, userId },
      {
        taskId: { type: 'string', required: true },
        userId: { type: 'string', required: false },
      },
    );

    const params = { body: { taskId } };
    if (userId) params.body.userId = userId;

    return internalRequest(
      this.sdk,
      '/taskRouter/tasks/unassign',
      'PUT',
      params,
    );
  }

  /**
   * Release a task back to the queue for a human (same queue, same task
   * id) — the bot-task-lifecycle release contract. Stamps
   * botEligible:false (when humanOnly) plus named release-reason
   * metadata and keeps the customer's original place in line. Voice:
   * 'live' keeps the call on hold music for the next human; 'callback'
   * ends the call and the task's primary channel becomes whatever is still
   * live (e.g. sms) — the human who accepts follows up like on any task.
   * This is not the queue-wait callback feature (no auto-dial).
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to release (required)
   * @param {'live'|'callback'} [options.mode] - Required for a voice task (has a live call); ignored for a digital task
   * @param {string} options.reasonCode - Release reason code (required) — e.g. 'callback_promised', 'human_requested', 'no_human_available', 'bot_cannot_resolve', 'customer_frustrated', 'review_failed', 'policy_human_only', 'other'
   * @param {string} options.reason - One-sentence reason shown to the next agent (required)
   * @param {string} [options.callbackNumber] - E.164 callback number ('callback' mode only; defaults to the task's `from`)
   * @param {boolean} [options.humanOnly=true] - Stamp botEligible:false so only a human is offered this task
   * @param {boolean} [options.hangup=true] - Hang up the customer leg ('callback' mode only)
   * @returns {Promise<Object>} { taskId, status: 'pending', mode, humanOnly, reasonCode }
   *
   * @example
   * // Caller confirmed a callback -- release and hang up
   * await sdk.taskRouter.task.release({
   *   taskId: 'task123',
   *   mode: 'callback',
   *   reasonCode: 'callback_promised',
   *   reason: 'Caller asked for a callback once an agent frees up',
   * });
   *
   * @example
   * // Caller wants to hold for a human -- release, keep the call live
   * await sdk.taskRouter.task.release({
   *   taskId: 'task123',
   *   mode: 'live',
   *   reasonCode: 'no_human_available',
   *   reason: 'No agents available, caller chose to hold',
   * });
   */
  async release(options = {}) {
    const {
      taskId,
      mode,
      reasonCode,
      reason,
      callbackNumber,
      humanOnly,
      hangup,
    } = options;

    this.sdk.validateParams(
      { taskId, mode, reasonCode, reason, callbackNumber, humanOnly, hangup },
      {
        taskId: { type: 'string', required: true },
        mode: { type: 'string', required: false },
        reasonCode: { type: 'string', required: true },
        reason: { type: 'string', required: true },
        callbackNumber: { type: 'string', required: false },
        humanOnly: { type: 'boolean', required: false },
        hangup: { type: 'boolean', required: false },
      },
    );

    const params = { body: { taskId, reasonCode, reason } };
    if (mode !== undefined) params.body.mode = mode;
    if (callbackNumber !== undefined) params.body.callbackNumber = callbackNumber;
    if (humanOnly !== undefined) params.body.humanOnly = humanOnly;
    if (hangup !== undefined) params.body.hangup = hangup;

    return await internalRequest(
      this.sdk,
      '/taskRouter/tasks/release',
      'PUT',
      params,
    );
  }

  /**
   * Staff-only internal note on a task (webchat/SMS/voice feed, or
   * timeline). Never sent to the customer.
   *
   * @param {Object} options
   * @param {string} options.taskId
   * @param {string} options.message
   * @returns {Promise<Object>}
   */
  async note(options = {}) {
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
      `/taskRouter/tasks/${taskId}/notes`,
      'POST',
      { body: { message } },
    );
  }

  /**
   * Change task priority
   * Modify the priority of a task to increase or decrease its routing priority.
   * Priority can be set to a specific value, increased, or decreased.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to modify (required)
   * @param {string} [options.action='set'] - The action to perform: 'set', 'increase', or 'decrease' (default: 'set')
   * @param {number} [options.value=0] - The priority value to set, increase by, or decrease by (default: 0)
   * @returns {Promise<Object>} Object containing the task ID and new priority
   * @returns {string} result.taskId - The task ID that was modified
   * @returns {number} result.priority - The new priority value (cannot be less than 0)
   *
   * @example
   * // Set task priority to 10
   * const result = await sdk.taskRouter.task.changePriority({
   *   taskId: 'task123',
   *   action: 'set',
   *   value: 10
   * });
   * console.log(result.priority); // 10
   *
   * @example
   * // Increase task priority by 5
   * const result = await sdk.taskRouter.task.changePriority({
   *   taskId: 'task123',
   *   action: 'increase',
   *   value: 5
   * });
   *
   * @example
   * // Decrease task priority by 3
   * const result = await sdk.taskRouter.task.changePriority({
   *   taskId: 'task123',
   *   action: 'decrease',
   *   value: 3
   * });
   */
  async changePriority(options = {}) {
    const { taskId, action = 'set', value = 0 } = options;

    this.sdk.validateParams(
      { taskId, action, value },
      {
        taskId: { type: 'string', required: true },
        action: { type: 'string', required: false },
        value: { type: 'number', required: false },
      },
    );

    const params = {
      body: {
        taskId,
        action,
        value,
      },
    };

    const result = await internalRequest(this.sdk, 
      '/taskRouter/tasks/priority',
      'PUT',
      params,
    );
    return result;
  }

  /**
   * Toggle or set task hold status
   * Place a connected task on hold or resume a held task.
   * If `held` is omitted, the current status is toggled: 'connected' -> 'hold'
   * and 'hold' -> 'connected'. If `held` is a boolean, it explicitly sets the
   * target status: `true` -> 'hold', `false` -> 'connected'.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to hold/resume (required)
   * @param {boolean} [options.held] - Explicit target hold state; omit for legacy toggle behavior
   * @returns {Promise<Object>} Object containing the task ID and new status
   * @returns {string} result.taskId - The task ID that was modified
   * @returns {string} result.status - The new status ('hold' or 'connected')
   * @returns {boolean} result.changed - Whether the status actually changed
   *
   * @example
   * // Put a connected task on hold
   * const result = await sdk.taskRouter.task.hold({ taskId: 'task123', held: true });
   * console.log(result.status); // "hold"
   *
   * @example
   * // Resume a held task
   * const result = await sdk.taskRouter.task.hold({ taskId: 'task123', held: false });
   * console.log(result.status); // "connected"
   *
   * @example
   * // Several people on the call: customers hear music, coworkers can talk.
   * // Also 'everyoneMusic' and 'stayConnected'. Default: the queue's setting.
   * await sdk.taskRouter.task.hold({ taskId: 'task123', held: true, mode: 'customersMusic' });
   *
   * @example
   * // Legacy toggle (no `held`)
   * const result = await sdk.taskRouter.task.hold({ taskId: 'task123' });
   */
  async hold(options = {}) {
    const { taskId, held, mode } = options;

    this.sdk.validateParams(
      { taskId, held, mode },
      {
        taskId: { type: 'string', required: true },
        held: { type: 'boolean', required: false },
        mode: { type: 'string', required: false },
      },
    );

    const params = {
      body: {
        taskId,
        ...(typeof held === 'boolean' && { held }),
        ...(mode && { mode }),
      },
    };

    const result = await internalRequest(this.sdk,
      '/taskRouter/tasks/hold',
      'PUT',
      params,
    );
    return result;
  }

  /**
   * Update task skill requirements
   * Add or remove required or optional skills from a task while it's pending, assigned, connected, or on hold.
   * This allows dynamic modification of routing requirements based on task progression.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to modify (required)
   * @param {string|string[]} options.skills - Skill ID or array of skill IDs to add/remove (required)
   * @param {string} options.action - The action to perform: 'add' or 'remove' (required)
   * @param {boolean} [options.required=false] - Whether to modify required skills (true) or optional skills (false). Default: false
   * @returns {Promise<Object>} Object containing the task ID and update parameters
   * @returns {string} result.taskId - The task ID that was modified
   * @returns {Object} result.params - The update parameters that were applied
   *
   * @example
   * // Add required skills to a task
   * const result = await sdk.taskRouter.task.updateSkills({
   *   taskId: 'task123',
   *   skills: ['skill456', 'skill789'],
   *   action: 'add',
   *   required: true
   * });
   *
   * @example
   * // Remove optional skills from a task
   * const result = await sdk.taskRouter.task.updateSkills({
   *   taskId: 'task123',
   *   skills: 'skill999',
   *   action: 'remove',
   *   required: false
   * });
   *
   * @example
   * // Add optional skills (default behavior)
   * const result = await sdk.taskRouter.task.updateSkills({
   *   taskId: 'task123',
   *   skills: ['skill111'],
   *   action: 'add'
   * });
   */
  async updateSkills(options = {}) {
    const { taskId, skills, action, required = false } = options;

    this.sdk.validateParams(
      { taskId, skills, action, required },
      {
        taskId: { type: 'string', required: true },
        skills: { type: ['string', 'array'], required: true },
        action: { type: 'string', required: true },
        required: { type: 'boolean', required: false },
      },
    );

    const params = {
      body: {
        taskId,
        skills,
        action,
        required,
      },
    };

    const result = await internalRequest(this.sdk, 
      '/taskRouter/tasks/skills',
      'PUT',
      params,
    );
    return result;
  }

  /**
   * Move task to wrap-up status
   * Transitions a connected or held task to 'wrapUp' status, indicating the worker is completing post-task activities.
   * This status allows workers to complete notes, dispositions, or other follow-up work before completing the task.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to move to wrap-up (required)
   * @param {boolean} [options.skipSipHangup] - Skip hanging up the worker's SIP leg (e.g. a voicemail
   *   drop already released the leg; see voicemail-drop-plan.md §4.2.4)
   * @param {string} [options.dispositionId] - Disposition to pre-fill/stamp for this wrap-up
   * @param {Object} [options.metadata] - Extra context to carry into wrap-up (e.g. voicemail drop id/duration)
   * @param {string} [options.reason] - Why this wrap-up started (e.g. 'draining' -- analytics-expansion
   *   D14/§4.13 bot containment capture; optional, most callers omit it)
   * @returns {Promise<Object>} Object containing the task ID and new status
   * @returns {string} result.taskId - The task ID that was modified
   * @returns {string} result.status - The new status ('wrapUp')
   *
   * @example
   * // Move a connected task to wrap-up
   * const result = await sdk.taskRouter.task.wrapUp({ taskId: 'task123' });
   * console.log(result.status); // "wrapUp"
   *
   * @example
   * // Move a held task to wrap-up
   * const result = await sdk.taskRouter.task.wrapUp({ taskId: 'task456' });
   * console.log(result.taskId); // "task456"
   *
   * @example
   * // Voicemail drop: leg already released, pre-fill disposition
   * const result = await sdk.taskRouter.task.wrapUp({
   *   taskId: 'task789',
   *   skipSipHangup: true,
   *   dispositionId: 'disp_leftVoicemail',
   *   metadata: { voicemailDropId: 'vmd_123', durationMs: 23000 },
   * });
   */
  async wrapUp(options = {}) {
    const { taskId, skipSipHangup, dispositionId, metadata, reason } = options;

    this.sdk.validateParams(
      { taskId, skipSipHangup, dispositionId, metadata, reason },
      {
        taskId: { type: 'string', required: true },
        skipSipHangup: { type: 'boolean', required: false },
        dispositionId: { type: 'string', required: false },
        metadata: { type: 'object', required: false },
        reason: { type: 'string', required: false },
      },
    );

    const body = { taskId };
    if (skipSipHangup !== undefined) body.skipSipHangup = skipSipHangup;
    if (dispositionId !== undefined) body.dispositionId = dispositionId;
    if (metadata !== undefined) body.metadata = metadata;
    if (reason !== undefined) body.reason = reason;

    const params = { body };

    const result = await internalRequest(this.sdk,
      '/taskRouter/tasks/wrapUp',
      'PUT',
      params,
    );
    return result;
  }

  /**
   * Extend wrap-up time for a task
   * Extends the wrap-up timer for a task that is currently in 'wrapUp' status.
   * This gives the worker additional time to complete post-task activities before the task is automatically completed.
   * If extend time is not provided, the queue's default wrapUpExtend value is used (typically 30 seconds).
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to extend wrap-up time for (required)
   * @param {number} [options.extend] - Number of seconds to extend the wrap-up timer. If not provided, uses the queue's default wrapUpExtend value (typically 30 seconds)
   * @returns {Promise<Object>} Object containing the task ID and extend duration
   * @returns {string} result.taskId - The task ID that was extended
   * @returns {number} result.extend - The number of seconds the wrap-up was extended by
   *
   * @example
   * // Extend wrap-up time by queue default (typically 30 seconds)
   * const result = await sdk.taskRouter.task.wrapUpExtend({ taskId: 'task123' });
   * console.log(result.extend); // 30
   *
   * @example
   * // Extend wrap-up time by 60 seconds
   * const result = await sdk.taskRouter.task.wrapUpExtend({
   *   taskId: 'task123',
   *   extend: 60
   * });
   * console.log(result.extend); // 60
   *
   * @example
   * // Give worker more time to complete notes
   * const result = await sdk.taskRouter.task.wrapUpExtend({
   *   taskId: 'task456',
   *   extend: 120
   * });
   * console.log(result.taskId); // "task456"
   */
  async wrapUpExtend(options = {}) {
    const { taskId, extend } = options;

    this.sdk.validateParams(
      { taskId, extend },
      {
        taskId: { type: 'string', required: true },
        extend: { type: 'number', required: false },
      },
    );

    const params = {
      body: {
        taskId,
      },
    };

    if (extend !== undefined) {
      params.body.extend = extend;
    }

    const result = await internalRequest(this.sdk,
      '/taskRouter/tasks/wrapUp/extend',
      'PUT',
      params,
    );
    return result;
  }

  /**
   * Reconnect call the customer on a wrapUp phone task (call-ends-then-call-
   * back-plan). The ONLY way a task may move from 'wrapUp' back to
   * 'connected' -- refused while the worker has any other live call or
   * pending offer. Dial the returned number with the usual webrtc call
   * primitive, tagged with the task's id, once this resolves.
   *
   * @param {Object} options
   * @param {string} options.taskId - Task ID, currently in 'wrapUp'
   * @param {string} [options.number] - Number to dial; defaults to the
   *   task's own `from` (who the customer called from).
   *
   * @returns {Promise<Object>} Response with { taskId, workerId, number }
   *
   * @example
   * const result = await sdk.taskRouter.task.reconnectCall({ taskId: 'task123' });
   * console.log(result.number); // the number being called back
   */
  async reconnectCall(options = {}) {
    const { taskId, number } = options;

    this.sdk.validateParams(
      { taskId, number },
      {
        taskId: { type: 'string', required: true },
        number: { type: 'string', required: false },
      },
    );

    const params = {
      body: {
        taskId,
      },
    };
    if (number !== undefined) {
      params.body.number = number;
    }

    const result = await internalRequest(
      this.sdk,
      '/taskRouter/tasks/reconnectCall',
      'PUT',
      params,
    );
    return result;
  }

  /**
   * Cancel an in-progress reconnect call (reconnect call item
   * 6) before any call has landed -- puts the task back in wrapUp at
   * once instead of waiting on the server-side guard. Call this from
   * the same catch block that reports a failed dial. A no-op (not an
   * error) if the task already moved on.
   *
   * @param {Object} options
   * @param {string} options.taskId
   *
   * @example
   * await sdk.taskRouter.task.cancelReconnectCall({ taskId: 'task123' });
   */
  async cancelReconnectCall(options = {}) {
    const { taskId } = options;

    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );

    const result = await internalRequest(
      this.sdk,
      '/taskRouter/tasks/reconnectCall/cancel',
      'PUT',
      { body: { taskId } },
    );
    return result;
  }

  /**
   * Complete a task
   * Marks a task as completed, ending its lifecycle in the task router.
   * Can be called from any status except 'completed'.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to complete (required)
   * @param {boolean} [options.confirmOnCallClose] - Close the task although an
   *   on-call message is open on it: the message ends with it and its people
   *   are told that it is no longer needed. Without it such a close is
   *   refused with status 409 and body.code 'on_call_message_open';
   *   body.conflicts lists the open messages ({ id, urgency, state: 'waiting'
   *   | 'accepted', person, sentAt, acceptedAt, isWaitingForDone }).
   *   Finishing a contact that is still worked never needs it: the task then
   *   goes on waiting for on-call (status 'dispatching').
   * @param {boolean} [options.asksNotSent] - This screen can ask about a
   *   message to on-call that the script of the task did not send yet. Such a
   *   close is then refused with status 409 and body.code
   *   'on_call_message_not_sent'; body.conflicts lists them ({ id,
   *   state: 'notSent', urgency, typeName, goesTo, person, problem,
   *   answerFirst, isWhenFinished, script }). confirmOnCallClose completes the
   *   task without sending them
   * @param {Object} [options.scriptOnScreen] - The script page that is open:
   *   { sessionId, pageId, variables, typed }. typed: the names of the
   *   questions the agent answered
   * @returns {Promise<Object>} Object containing the task ID and new status
   * @returns {string} result.taskId - The task ID that was completed
   * @returns {string} result.status - The new status ('completed')
   *
   * @example
   * // Complete a task in wrap-up status
   * const result = await sdk.taskRouter.task.complete({ taskId: 'task123' });
   * console.log(result.status); // "completed"
   *
   * @example
   * // Complete a task directly from connected status
   * const result = await sdk.taskRouter.task.complete({ taskId: 'task456' });
   * console.log(result.taskId); // "task456"
   */
  async complete(options = {}) {
    const {
      taskId,
      completedReason,
      confirmOnCallClose,
      asksNotSent,
      scriptOnScreen,
    } = options;

    this.sdk.validateParams(
      {
        taskId,
        completedReason,
        confirmOnCallClose,
        asksNotSent,
        scriptOnScreen,
      },
      {
        taskId: { type: 'string', required: true },
        completedReason: { type: 'string', required: false },
        confirmOnCallClose: { type: 'boolean', required: false },
        asksNotSent: { type: 'boolean', required: false },
        scriptOnScreen: { type: 'object', required: false },
      },
    );

    const params = {
      body: {
        taskId,
      },
    };

    if (completedReason) {
      params.body.completedReason = completedReason;
    }

    if (confirmOnCallClose === true) {
      params.body.confirmOnCallClose = true;
    }

    if (asksNotSent === true) {
      params.body.asksNotSent = true;
      if (scriptOnScreen) params.body.scriptOnScreen = scriptOnScreen;
    }

    const result = await internalRequest(this.sdk, 
      '/taskRouter/tasks/complete',
      'PUT',
      params,
    );
    return result;
  }

  /**
   * Status Change task event
   * Automated event anytime the status of a task is changed.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to complete (required)
   * @param {string} options.status - The new status (required)
   * @param {string} options.previousStatus - The previous status (required)
   * @returns {Promise<Object>} Object containing the task ID and new status
   * @returns {string} result.taskId - The task ID that was completed
   *
   * @example
   * const result = await sdk.taskRouter.task.statusEvent({ taskId: 'task123', status: 'completed', previousStatus: 'wrapUp' });
   * console.log(result.taskId); // "085000202601400010000345713108739"
   *
   */
  async statusEvent(options = {}) {
    const { taskId, status, previousStatus } = options;

    this.sdk.validateParams(
      { taskId, status, previousStatus },
      {
        taskId: { type: 'string', required: true },
        status: { type: 'string', required: true },
        previousStatus: { type: 'string', required: true },
      },
    );

    const params = {
      body: {
        taskId,
        status,
        previousStatus,
      },
    };

    const result = await internalRequest(this.sdk, 
      '/taskRouter/tasks/statusEvent',
      'PUT',
      params,
    );
    return result;
  }

  /**
   * Update task details
   * Updates the subject, disposition, or other metadata of an existing task.
   * This allows you to modify task information while it's in progress.
   * At least one of subject or disposition must be provided.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to update (required)
   * @param {string} [options.subject] - The new subject/title for the task
   * @param {string} [options.summary] - The overall summary for the task
   * @param {string} [options.disposition] - The disposition code or outcome for the task (e.g., 'resolved', 'escalated', 'callback-scheduled')
   * @param {boolean} [options.botEligible] - Routing flag. `false` = never offer this task to bot workers (human only); `true` re-allows bots
   * @param {?string} [options.humanFollowUp] - What a human still owes this customer: 'callback' | 'message' | 'dispatch' | 'quote' | 'other', or null to clear. Read by the caller-hangup safety net so an abandoned call with this set releases to the queue instead of completing.
   * @param {Object} [options.fields] - Field names and values to save on the task: `subject`, the standard fields `callReason`, `urgency` ('routine' | 'urgent' | 'emergency'), `callbackNumber`, `callerName`, `regardingName`, `messageFor`, and the account's custom task fields (`name__c`). A blank value clears a field. Any other name is refused and nothing is saved.
   * @returns {Promise<Object>} Object containing the task ID, and `savedFields` (names) when `fields` was sent
   * @returns {string} result.taskId - The task ID that was updated
   *
   * @example
   * // Update task subject
   * const result = await sdk.taskRouter.task.update({
   *   taskId: 'task123',
   *   subject: 'Updated customer inquiry about billing'
   * });
   * console.log(result.taskId); // "task123"
   *
   * @example
   * // Update task disposition
   * const result = await sdk.taskRouter.task.update({
   *   taskId: 'task456',
   *   disposition: 'resolved'
   * });
   * console.log(result.taskId); // "task456"
   *
   * @example
   * // Update both subject and disposition
   * const result = await sdk.taskRouter.task.update({
   *   taskId: 'task789',
   *   subject: 'Technical support - printer issue',
   *   disposition: 'escalated'
   * });
   * console.log(result.taskId); // "task789"
   *
   * @example
   * // Human-only routing: bot workers are no longer offered this task
   * await sdk.taskRouter.task.update({ taskId: 'task789', botEligible: false });
   *
   * @example
   * // Save what the caller said to fields on the task
   * await sdk.taskRouter.task.update({
   *   taskId: 'task789',
   *   fields: { callReason: 'No heat', urgency: 'urgent', unit__c: '4B' }
   * });
   */
  async update(options = {}) {
    const {
      taskId,
      subject,
      disposition,
      sipCallId,
      cdrId,
      summary,
      sentiment,
      botEligible,
      humanFollowUp,
      fields,
    } = options;

    this.sdk.validateParams(
      {
        taskId,
        subject,
        disposition,
        sipCallId,
        cdrId,
        summary,
        sentiment,
        botEligible,
        humanFollowUp,
        fields,
      },
      {
        taskId: { type: 'string', required: true },
        subject: { type: 'string', required: false },
        disposition: { type: 'string', required: false },
        cdrId: { type: 'string', required: false },
        sipCallId: { type: 'string', required: false },
        summary: { type: 'string', required: false },
        sentiment: { type: 'object', required: false },
        botEligible: { type: 'boolean', required: false },
        // validateParams already skips type-checking a null value (see
        // base.js) -- 'string' here only constrains the non-null case.
        humanFollowUp: { type: 'string', required: false },
        fields: { type: 'object', required: false },
      },
    );

    const params = {
      body: {
        taskId,
      },
    };

    if (botEligible !== undefined) {
      params.body.botEligible = botEligible;
    }

    if (humanFollowUp !== undefined) {
      params.body.humanFollowUp = humanFollowUp;
    }

    if (subject !== undefined) {
      params.body.subject = subject;
    }

    if (summary !== undefined) {
      params.body.summary = summary;
    }

    if (disposition !== undefined) {
      params.body.disposition = disposition;
    }

    if (cdrId !== undefined) {
      params.body.cdrId = cdrId;
    }

    if (sipCallId !== undefined) {
      params.body.sipCallId = sipCallId;
    }

    if (sentiment !== undefined) {
      params.body.sentiment = sentiment;
    }

    if (fields !== undefined) {
      params.body.fields = fields;
    }

    const result = await internalRequest(this.sdk, '/taskRouter/tasks/', 'PUT', params);
    return result;
  }

  /**
   * Park a task ("waiting for customer"). Clears the worker (freeing
   * capacity) and stamps preferredWorkerId with the parking worker so
   * unpark can offer the task back to them first.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to park (required)
   * @returns {Promise<Object>} { taskId, status: 'parked' }
   */
  async park(options = {}) {
    const { taskId } = options;

    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );

    const params = { body: { taskId } };

    return await internalRequest(
      this.sdk,
      '/taskRouter/tasks/park',
      'PUT',
      params,
    );
  }

  /**
   * Resume a parked task ("customer is back"). Flips the task back to
   * pending so the distributor re-offers it; preferredWorkerId (stamped by
   * park) is left alone so the parking worker gets first refusal.
   *
   * PUT /taskRouter/tasks/unpark
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The parked task ID (required)
   * @returns {Promise<Object>} { taskId, status: 'pending' }
   */
  async unpark(options = {}) {
    const { taskId } = options;

    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );

    const params = { body: { taskId } };

    return await internalRequest(
      this.sdk,
      '/taskRouter/tasks/unpark',
      'PUT',
      params,
    );
  }

  /**
   * Public reply on a ticket task: writes the customer-visible post and
   * emails requester + CCs (transactional) from the queue mailbox.
   *
   * POST /taskRouter/tasks/:id/public-reply
   *
   * @param {Object} options
   * @param {string} options.taskId
   * @param {string} [options.html]
   * @param {string} [options.text]
   * @param {string} [options.subject] - explicit subject (journey touch tasks / first email on a task); thread replies omit it and inherit
   * @param {string|string[]} [options.extraTo]
   * @param {string|string[]} [options.extraCc]
   * @param {string|string[]} [options.extraBcc]
   * @param {Object} [options.recipients] - Exact {to,cc,bcc} (each a
   *   string or string[]). When present it IS the recipient list -- the
   *   server adds nothing from the usual participant/contact resolution.
   *   `to` must be non-empty. Not combined with extraTo/extraCc/extraBcc.
   * @param {string} [options.from] - Chosen From address. Must be one of
   *   the addresses `getPublicReplyDefaults` lists for this task; the
   *   server rejects anything else with a 400. Omit to use the default.
   * @param {string} [options.fromMailboxId] - Optional cross-check: must
   *   match the mailbox `from` resolves to, if given.
   * @param {string|string[]} [options.attachments]
   * @param {boolean} [options.addExtrasToTicket]
   * @param {string} [options.retryVisitorMessageId]
   */
  async publicReply(options = {}) {
    const {
      taskId,
      html,
      text,
      subject,
      extraTo,
      extraCc,
      extraBcc,
      recipients,
      from,
      fromMailboxId,
      attachments,
      addExtrasToTicket,
      retryVisitorMessageId,
    } = options;

    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );

    const body = {};
    if (html !== undefined) body.html = html;
    if (text !== undefined) body.text = text;
    if (subject !== undefined) body.subject = subject;
    if (extraTo !== undefined) body.extraTo = extraTo;
    if (extraCc !== undefined) body.extraCc = extraCc;
    if (extraBcc !== undefined) body.extraBcc = extraBcc;
    if (recipients !== undefined) body.recipients = recipients;
    if (from !== undefined) body.from = from;
    if (fromMailboxId !== undefined) body.fromMailboxId = fromMailboxId;
    if (attachments !== undefined) body.attachments = attachments;
    if (addExtrasToTicket !== undefined) {
      body.addExtrasToTicket = addExtrasToTicket;
    }
    if (retryVisitorMessageId !== undefined) {
      body.retryVisitorMessageId = retryVisitorMessageId;
    }

    return await internalRequest(
      this.sdk,
      `/taskRouter/tasks/${taskId}/public-reply`,
      'POST',
      { body },
    );
  }

  /**
   * Read-only preview of what a public reply would send right now: the
   * resolved From address, its available From options, and the To/Cc a
   * send would use by default. Calls the SAME resolver the real send
   * uses, so this can never drift from it.
   *
   * GET /taskRouter/tasks/:id/public-reply-defaults
   *
   * @param {string} taskId
   * @returns {Promise<{from:string|null, fromMailboxId:string|null,
   *   fromReason:string|null, fromOptions:Array<{address:string,
   *   label:string, name:string|null, mailboxId:string, isDefault:boolean,
   *   isSystem:boolean}>, to:string[], cc:string[]}>}
   */
  async getPublicReplyDefaults(taskId) {
    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );

    return await internalRequest(
      this.sdk,
      `/taskRouter/tasks/${taskId}/public-reply-defaults`,
      'GET',
    );
  }

  /**
   * Mark a task's inbound messages as read for one channel (or all).
   * Channel ids: sms | webchat | email | whatsApp | rcs | all.
   * Clearing SMS also clears whatsApp/rcs until those get their own
   * timeline threads (`channel` may also be the group name `sms`).
   *
   * @param {Object} options
   * @param {string} options.taskId
   * @param {string} [options.channel='all']
   * @returns {Promise<{taskId:string, unreadByChannel:object, unreadTotal:number}>}
   */
  async markChannelRead(options = {}) {
    const { taskId, channel } = options;

    this.sdk.validateParams(
      { taskId, channel },
      {
        taskId: { type: 'string', required: true },
        channel: { type: 'string', required: false },
      },
    );

    const params = { body: { taskId } };
    if (channel !== undefined) params.body.channel = channel;

    return await internalRequest(
      this.sdk,
      '/taskRouter/tasks/unread/read',
      'PUT',
      params,
    );
  }

  /**
   * Read a task's live channel mix -- whether it has an open text
   * conversation, a live webchat session, or an active call, and whether
   * it's currently eligible to be parked (`canPark`). Used to show/hide
   * Park and webchat "End chat" without polling (task-park-webchat-endchat
   * decisions, 2026-09-04).
   *
   * @param {Object} options
   * @param {string} options.taskId
   * @returns {Promise<{channelState:{hasOpenText:boolean, webchatLive:boolean, callLive:boolean, canPark:boolean}}>}
   */
  async channelState(options = {}) {
    const { taskId } = options;

    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );

    return await internalRequest(
      this.sdk,
      `/taskRouter/tasks/${taskId}/channelState`,
      'GET',
    );
  }

  /**
   * Transfer a task to a different queue and/or worker. Every transfer
   * creates a new task in the target queue and re-points live channels to
   * it; the old task is completed with the target queue's transfer
   * disposition.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID to transfer (required)
   * @param {Object} options.target - Transfer target (required)
   * @param {string} [options.target.queueId] - Destination queue ID
   * @param {string} [options.target.workerId] - Destination worker ID
   * @param {string} [options.note] - Optional note for the receiving agent
   * @param {string} [options.reasonCode] - Transfer reason code — e.g. 'wrong_department', 'customer_requested', 'out_of_scope', 'policy_never_bot', 'language', 'other'. Required when the caller's worker is a bot.
   * @param {string} [options.reason] - One-sentence transfer reason. Required when the caller's worker is a bot.
   * @param {number} [options.priorityAdjust] - Amount to add to (or, negative, subtract from) the task's priority on the new task created in the target queue.
   * @returns {Promise<Object>} { taskId, newTaskId }
   *
   * @example
   * // Bot transferring to a configured queue target
   * await sdk.taskRouter.task.transfer({
   *   taskId: 'task123',
   *   target: { queueId: 'billingQueue1' },
   *   reasonCode: 'wrong_department',
   *   reason: 'Caller has a billing question',
   * });
   */
  async transfer(options = {}) {
    const { taskId, target, note, reasonCode, reason, priorityAdjust } =
      options;

    this.sdk.validateParams(
      { taskId, target, note, reasonCode, reason, priorityAdjust },
      {
        taskId: { type: 'string', required: true },
        target: { type: 'object', required: true },
        note: { type: 'string', required: false },
        reasonCode: { type: 'string', required: false },
        reason: { type: 'string', required: false },
        priorityAdjust: { type: 'number', required: false },
      },
    );

    const params = { body: { taskId, target } };
    if (note !== undefined) params.body.note = note;
    if (reasonCode !== undefined) params.body.reasonCode = reasonCode;
    if (reason !== undefined) params.body.reason = reason;
    if (priorityAdjust !== undefined)
      params.body.priorityAdjust = priorityAdjust;

    return await internalRequest(
      this.sdk,
      '/taskRouter/tasks/transfer',
      'PUT',
      params,
    );
  }

  /**
   * Advisory preview of where a transfer would land right now — calls the
   * same resolver the real transfer uses, so a UI can show "sent to Queue
   * Y" before the transfer completes. Never guaranteed to land there under
   * load; the real transfer re-resolves at claim time.
   *
   * @param {string} taskId - The task ID to preview a transfer destination for (required)
   * @param {Object} options - Parameters
   * @param {string} options.queueId - Candidate destination queue ID (required)
   * @returns {Promise<Object>} Resolved destination, shaped by the same logic `transfer` itself uses for this queue/task type.
   *
   * @example
   * const preview = await sdk.taskRouter.task.resolveTransferDestination('task123', {
   *   queueId: 'billingQueue1',
   * });
   */
  async resolveTransferDestination(taskId, options = {}) {
    const { queueId } = options;

    this.sdk.validateParams(
      { taskId, queueId },
      {
        taskId: { type: 'string', required: true },
        queueId: { type: 'string', required: true },
      },
    );

    return await internalRequest(
      this.sdk,
      `/taskRouter/tasks/${taskId}/resolveTransferDestination`,
      'POST',
      { body: { queueId } },
    );
  }

  /**
   * The queues the signed-in person may transfer this task to. The server
   * checks a transfer against the same list.
   *
   * @param {string} taskId
   * @returns {Promise<{queues: Array<{id: string, name: string, transferPriorityAdjust: number}>}>}
   */
  async getTransferTargetQueues(taskId) {
    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );
    return await internalRequest(
      this.sdk,
      `/taskRouter/tasks/${taskId}/transferTargets`,
      'GET',
    );
  }

  /**
   * Get the voice transcript for a task, keyed by the media-manager
   * bridgeId (not sipCallId) so it works across requeue/transfer.
   *
   * @param {string} taskId - The task ID to fetch a transcript for
   * @returns {Promise<Object>} { bridgeId, messages } — bridgeId is null
   *   and messages is [] for chat/email tasks or tasks with no bridge yet.
   */
  async getTranscript(taskId) {
    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );
    return await internalRequest(
      this.sdk,
      `/taskRouter/tasks/${taskId}/transcript`,
      'GET',
      {},
    );
  }

  /**
   * Get the attributed, cross-channel utterance list for a task (voice, SMS,
   * webchat, email, workflow), used by the playbook live-scoring engine.
   * Each row is shaped by `collectUtterances()`: `{ index, channel, role,
   * text, at, id, speakerUserId, speakerCdrId, participantId, kind }` where
   * `kind` is `'human' | 'bot' | 'workflow' | 'customer'`.
   *
   * @param {string} taskId - The task ID (required)
   * @param {Object} [options={}] - Query options
   * @param {string} [options.before] - Cursor (an `at` timestamp) to page
   *   back past the newest-400 window a loader keeps by default.
   * @returns {Promise<Array>} Utterance rows, oldest first.
   */
  async getUtterances(taskId, options = {}) {
    const { before } = options;
    this.sdk.validateParams(
      { taskId, before },
      {
        taskId: { type: 'string', required: true },
        before: { type: 'string', required: false },
      },
    );

    const query = {};
    if (before) query.before = before;

    return await internalRequest(
      this.sdk,
      `/taskRouter/tasks/${taskId}/utterances`,
      'GET',
      { query },
    );
  }

  /**
   * Broadcast a typing indicator to the other participants (owner + joined
   * helpers) on a task's channel. Fire-and-forget signal, not persisted;
   * app1-socket forwards it to each participant as a `task_typing` event.
   *
   * @param {Object} options - Parameters
   * @param {string} options.taskId - The task ID (required)
   * @param {string} options.channel - 'sms' | 'email' | 'webchat' | 'team' (required)
   * @param {boolean} options.isTyping - Whether the caller is currently typing (required)
   * @returns {Promise<Object>} { ok: true }
   */
  async typing(options = {}) {
    const { taskId, channel, isTyping } = options;

    this.sdk.validateParams(
      { taskId, channel, isTyping },
      {
        taskId: { type: 'string', required: true },
        channel: { type: 'string', required: true },
        isTyping: { type: 'boolean', required: true },
      },
    );

    return await internalRequest(
      this.sdk,
      `/taskRouter/tasks/${taskId}/typing`,
      'POST',
      { body: { channel, isTyping } },
    );
  }

  /**
   * Voice-join offer on an open non-voice task the caller already owns.
   * @param {string} taskId
   * @returns {Promise<{taskId: string, expiresAt: string|null, canAccept: boolean}>}
   */
  async voiceJoinState(taskId) {
    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );
    return await internalRequest(
      this.sdk,
      `/taskRouter/tasks/${taskId}/voice-join`,
      'GET',
      {},
    );
  }

  /** Bridge this worker's phone onto the waiting caller. Sets voiceJoin first. */
  async voiceJoinAccept(taskId) {
    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );
    return await internalRequest(
      this.sdk,
      `/taskRouter/tasks/${taskId}/voice-join/accept`,
      'POST',
      {},
    );
  }

  /** Release the task so a voice-capable worker can be found. */
  async voiceJoinRelease(taskId) {
    this.sdk.validateParams(
      { taskId },
      { taskId: { type: 'string', required: true } },
    );
    return await internalRequest(
      this.sdk,
      `/taskRouter/tasks/${taskId}/voice-join/release`,
      'POST',
      {},
    );
  }
}

// CC task-workspace methods (claim/observe/unobserve/observers/take/access)
// live in TaskWorkspaceMethods.js to keep this file from growing further.
Object.assign(TaskService.prototype, taskWorkspaceMethods);
