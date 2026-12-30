import { internalRequest } from "../../base.js";
/**
 * Playbooks Service - Manage AI-driven playbook sessions for guided workflows
 */
export class PlaybooksService {
  constructor(sdk) {
    this.sdk = sdk;
  }

  // ========================================
  // Playbook CRUD Methods
  // ========================================

  /**
   * Create a new playbook
   *
   * @param {Object} options - Playbook creation options
   * @param {string} options.name - Name of the playbook
   * @param {string} [options.recordTypeId] - Record type ID for tracking
   * @returns {Promise<Object>} Created playbook with id
   *
   * @example
   * const playbook = await sdk.ai.playbooks.createPlaybook({
   *   name: 'Sales Discovery Call'
   * });
   */
  async createPlaybook({ name, recordTypeId }) {
    this.sdk.validateParams(
      { name },
      {
        name: { type: "string", required: true },
        recordTypeId: { type: "string", required: false },
      },
    );

    const params = {
      body: { name, recordTypeId },
    };

    const result = await internalRequest(
      this.sdk,
      "/ai/playbooks",
      "POST",
      params,
    );
    return result;
  }

  /**
   * Get a playbook by ID
   *
   * @param {Object} options - Options
   * @param {string} options.playbookId - The ID of the playbook
   * @returns {Promise<Object>} Playbook object with goals
   *
   * @example
   * const playbook = await sdk.ai.playbooks.getPlaybook({
   *   playbookId: 'pb_123456'
   * });
   */
  async getPlaybook({ playbookId }) {
    this.sdk.validateParams(
      { playbookId },
      {
        playbookId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}`,
      "GET",
    );
    return result;
  }

  /**
   * List playbooks
   *
   * @param {Object} [options={}] - Query options
   * @param {number} [options.limit=100] - Maximum number of results
   * @param {string} [options.orderBy='createdAt'] - Field to order by
   * @param {string} [options.orderDirection='DESC'] - Order direction
   * @param {boolean} [options.isPublished] - Filter by published status
   * @param {string} [options.recordTypeId] - Filter by record type
   * @returns {Promise<Object>} Object with results array
   *
   * @example
   * const playbooks = await sdk.ai.playbooks.listPlaybooks({
   *   isPublished: true,
   *   limit: 50
   * });
   */
  async listPlaybooks({
    limit,
    orderBy,
    orderDirection,
    isPublished,
    recordTypeId,
  } = {}) {
    const params = {
      query: { limit, orderBy, orderDirection, isPublished, recordTypeId },
    };

    const result = await internalRequest(
      this.sdk,
      "/ai/playbooks",
      "GET",
      params,
    );
    return result;
  }

  /**
   * Update a playbook
   *
   * @param {Object} options - Update options
   * @param {string} options.playbookId - The ID of the playbook
   * @param {string} [options.name] - New name
   * @param {boolean} [options.isPublished] - Published status
   * @param {string} [options.recordTypeId] - Record type ID
   * @param {number} [options.passScore] - Score needed to pass, 0 to 100
   * @param {number} [options.minGoalConfidence] - Confidence an agent goal needs to count, 10 to 95 percent
   * @returns {Promise<Object>} Updated playbook object
   *
   * @example
   * const updated = await sdk.ai.playbooks.updatePlaybook({
   *   playbookId: 'pb_123456',
   *   name: 'Updated Sales Call',
   *   isPublished: true
   * });
   */
  async updatePlaybook({
    playbookId,
    name,
    isPublished,
    recordTypeId,
    passScore,
    minGoalConfidence,
  }) {
    this.sdk.validateParams(
      { playbookId },
      {
        playbookId: { type: "string", required: true },
        name: { type: "string", required: false },
        isPublished: { type: "boolean", required: false },
        recordTypeId: { type: "string", required: false },
        passScore: { type: "number", required: false },
        minGoalConfidence: { type: "number", required: false },
      },
    );

    const params = {
      body: {
        name,
        isPublished,
        recordTypeId,
        passScore,
        minGoalConfidence,
      },
    };

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}`,
      "PUT",
      params,
    );
    return result;
  }

  /**
   * Delete a playbook (soft delete)
   *
   * @param {Object} options - Delete options
   * @param {string} options.playbookId - The ID of the playbook
   * @returns {Promise<Object>} Success response
   *
   * @example
   * await sdk.ai.playbooks.deletePlaybook({
   *   playbookId: 'pb_123456'
   * });
   */
  async deletePlaybook({ playbookId }) {
    this.sdk.validateParams(
      { playbookId },
      {
        playbookId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}`,
      "DELETE",
    );
    return result;
  }

  // ========================================
  // Playbook Goal CRUD Methods
  // ========================================

  /**
   * Create a playbook goal
   *
   * @param {Object} options - Goal creation options
   * @param {string} options.playbookId - The ID of the playbook
   * @param {string} options.goal - Goal description
   * @param {string} [options.description] - Detailed description
   * @param {Object} [options.criteria] - Goal criteria as JSON
   * @param {string} [options.scoreType='boolean'] - Score type ('boolean' or 'scale')
   * @param {number} [options.weight=0] - Goal weight (0-100)
   * @param {boolean} [options.requiredForPass=false] - Whether required for pass
   * @param {string} [options.visibility] - 'live' or 'reviewOnly'
   * @param {string} [options.transferRule] - When a call is transferred: 'oncePerCall', 'everyAgent' or 'beforeTransfer'
   * @param {string} [options.recordTypeId] - Record type ID
   * @param {string} [options.criteriaMode] - How multiple criteria combine: 'all' or 'any'
   * @returns {Promise<Object>} Created goal with id
   *
   * @example
   * const goal = await sdk.ai.playbooks.createPlaybookGoal({
   *   playbookId: 'pb_123456',
   *   goal: 'Identify customer pain points',
   *   description: 'Agent should discover at least 2 pain points',
   *   scoreType: 'scale',
   *   weight: 25,
   *   criteriaMode: 'any'
   * });
   */
  async createPlaybookGoal({
    playbookId,
    playbookGoalTypeId,
    playbookVersionId,
    goal,
    description,
    criteria,
    scoreType,
    weight,
    requiredForPass,
    role,
    signal,
    transferRule,
    window,
    windowTurns,
    visibility,
    recordTypeId,
    criteriaMode,
  }) {
    this.sdk.validateParams(
      {
        playbookId,
        playbookGoalTypeId,
        goal,
        playbookVersionId,
        description,
        criteria,
        scoreType,
        weight,
        requiredForPass,
        role,
        signal,
        transferRule,
        recordTypeId,
        criteriaMode,
      },
      {
        playbookId: { type: "string", required: true },
        playbookGoalTypeId: { type: "string", required: true },
        goal: { type: "string", required: true },
        playbookVersionId: { type: "string", required: true },
        description: { type: "string", required: false },
        criteria: { type: "object", required: false },
        scoreType: { type: "string", required: false },
        weight: { type: "number", required: false },
        requiredForPass: { type: "boolean", required: false },
        role: { type: "string", required: false },
        signal: { type: "string", required: false },
        transferRule: { type: "string", required: false },
        window: { type: "string", required: false },
        windowTurns: { type: "number", required: false },
        visibility: { type: "string", required: false },
        recordTypeId: { type: "string", required: false },
        criteriaMode: { type: "string", required: false },
      },
    );

    const params = {
      body: {
        playbookGoalTypeId,
        playbookVersionId,
        goal,
        description,
        criteria,
        scoreType,
        weight,
        requiredForPass,
        role,
        signal,
        transferRule,
        window,
        windowTurns,
        visibility,
        recordTypeId,
        ...(criteriaMode !== undefined ? { criteriaMode } : {}),
      },
    };

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/goals`,
      "POST",
      params,
    );
    return result;
  }

  /**
   * Get a playbook goal by ID
   *
   * @param {Object} options - Options
   * @param {string} options.playbookId - The ID of the playbook
   * @param {string} options.goalId - The ID of the goal
   * @returns {Promise<Object>} Goal object
   *
   * @example
   * const goal = await sdk.ai.playbooks.getPlaybookGoal({
   *   playbookId: 'pb_123456',
   *   goalId: 'goal_789'
   * });
   */
  async getPlaybookGoal({ playbookId, goalId }) {
    this.sdk.validateParams(
      { playbookId, goalId },
      {
        playbookId: { type: "string", required: true },
        goalId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/goals/${goalId}`,
      "GET",
    );
    return result;
  }

  /**
   * List playbook goals
   *
   * @param {Object} options - Options
   * @param {string} options.playbookId - The ID of the playbook
   * @returns {Promise<Object>} Object with results array
   *
   * @example
   * const goals = await sdk.ai.playbooks.listPlaybookGoals({
   *   playbookId: 'pb_123456'
   * });
   */
  async listPlaybookGoals({ playbookId }) {
    this.sdk.validateParams(
      { playbookId },
      {
        playbookId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/goals`,
      "GET",
    );
    return result;
  }

  /**
   * Update a playbook goal
   *
   * @param {Object} options - Update options
   * @param {string} options.goalId - The ID of the goal
   * @param {string} [options.goal] - Goal description
   * @param {string} [options.description] - Detailed description
   * @param {Object} [options.criteria] - Goal criteria as JSON
   * @param {string} [options.scoreType] - Score type ('boolean' or 'scale')
   * @param {number} [options.weight] - Goal weight (0-100)
   * @param {boolean} [options.requiredForPass] - Whether required for pass
   * @param {string} [options.visibility] - 'live' or 'reviewOnly'
   * @param {string} [options.transferRule] - When a call is transferred: 'oncePerCall', 'everyAgent' or 'beforeTransfer'
   * @param {string} [options.recordTypeId] - Record type ID
   * @param {string} [options.criteriaMode] - How multiple criteria combine: 'all' or 'any'
   * @returns {Promise<Object>} Updated goal object
   *
   * @example
   * const updated = await sdk.ai.playbooks.updatePlaybookGoal({
   *   goalId: 'goal_789',
   *   weight: 30,
   *   description: 'Updated description',
   *   criteriaMode: 'all'
   * });
   */
  async updatePlaybookGoal({
    goalId,
    playbookGoalTypeId,
    goal,
    description,
    criteria,
    scoreType,
    weight,
    requiredForPass,
    role,
    signal,
    transferRule,
    window,
    windowTurns,
    visibility,
    recordTypeId,
    criteriaMode,
  }) {
    this.sdk.validateParams(
      {
        goalId,
        playbookGoalTypeId,
        goal,
        description,
        criteria,
        scoreType,
        weight,
        requiredForPass,
        role,
        signal,
        transferRule,
        recordTypeId,
        criteriaMode,
      },
      {
        goalId: { type: "string", required: true },
        playbookGoalTypeId: { type: "string", required: true },
        goal: { type: "string", required: false },
        description: { type: "string", required: false },
        criteria: { type: "object", required: false },
        scoreType: { type: "string", required: false },
        weight: { type: "number", required: false },
        requiredForPass: { type: "boolean", required: false },
        role: { type: "string", required: false },
        signal: { type: "string", required: false },
        transferRule: { type: "string", required: false },
        window: { type: "string", required: false },
        windowTurns: { type: "number", required: false },
        visibility: { type: "string", required: false },
        recordTypeId: { type: "string", required: false },
        criteriaMode: { type: "string", required: false },
      },
    );

    const params = {
      body: {
        playbookGoalTypeId,
        goal,
        description,
        criteria,
        scoreType,
        weight,
        requiredForPass,
        role,
        signal,
        transferRule,
        window,
        windowTurns,
        visibility,
        recordTypeId,
        ...(criteriaMode !== undefined ? { criteriaMode } : {}),
      },
    };

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/goals/${goalId}`,
      "PUT",
      params,
    );
    return result;
  }

  /**
   * Delete a playbook goal (soft delete)
   *
   * @param {Object} options - Delete options
   * @param {string} options.goalId - The ID of the goal
   * @returns {Promise<Object>} Success response
   *
   * @example
   * await sdk.ai.playbooks.deletePlaybookGoal({
   *   goalId: 'goal_789'
   * });
   */
  async deletePlaybookGoal({ goalId }) {
    this.sdk.validateParams(
      { goalId },
      {
        goalId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/goals/${goalId}`,
      "DELETE",
    );
    return result;
  }

  /**
   * Reorder playbook goals
   *
   * @param {Object} options - Reorder options
   * @param {string} options.playbookId - The ID of the playbook
   * @param {string[]} options.goalOrder - Array of goal IDs in desired order
   * @returns {Promise<Object>} Success response
   *
   * @example
   * await sdk.ai.playbooks.reorderPlaybookGoals({
   *   playbookId: 'pb_123',
   *   goalOrder: ['goal_3', 'goal_1', 'goal_2']
   * });
   */
  async reorderPlaybookGoals({ playbookId, playbookVersionId, goalOrder }) {
    this.sdk.validateParams(
      { playbookId, playbookVersionId, goalOrder },
      {
        playbookId: { type: "string", required: true },
        playbookVersionId: { type: "string", required: true },
        goalOrder: { type: "array", required: true },
      },
    );

    const params = {
      body: {
        playbookVersionId,
        goalOrder,
      },
    };

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/goals/reorder`,
      "PUT",
      params,
    );
    return result;
  }

  // ========================================
  // Playbook Goal Type CRUD Methods
  // ========================================

  /**
   * Create a playbook goal type
   *
   * @param {Object} options - Goal type creation options
   * @param {string} options.name - Name of the goal type
   * @param {string} [options.description] - Description
   * @param {Array} [options.keywords] - Keywords array for matching
   * @param {string} [options.recommendedPhase] - Recommended phase ('early', 'middle', 'late', 'any')
   * @param {string} [options.recordTypeId] - Record type ID
   * @returns {Promise<Object>} Created goal type with id
   *
   * @example
   * const goalType = await sdk.ai.playbooks.createPlaybookGoalType({
   *   name: 'Opening/Greeting',
   *   description: 'Initial greeting and rapport building',
   *   keywords: ['hello', 'hi', 'good morning', 'thanks for taking the call'],
   *   recommendedPhase: 'early'
   * });
   */
  async createPlaybookGoalType({
    name,
    description,
    keywords,
    recommendedPhase,
    window,
    windowTurns,
    role,
    signal,
    recordTypeId,
  }) {
    this.sdk.validateParams(
      { name },
      {
        name: { type: "string", required: true },
        description: { type: "string", required: false },
        keywords: { type: "array", required: false },
        recommendedPhase: { type: "string", required: false },
        window: { type: "string", required: false },
        windowTurns: { type: "number", required: false },
        role: { type: "string", required: false },
        signal: { type: "string", required: false },
        recordTypeId: { type: "string", required: false },
      },
    );

    const params = {
      body: {
        name,
        description,
        keywords,
        recommendedPhase,
        window,
        windowTurns,
        role,
        signal,
        recordTypeId,
      },
    };

    const result = await internalRequest(
      this.sdk,
      "/ai/playbooks/goalTypes",
      "POST",
      params,
    );
    return result;
  }

  /**
   * Get a playbook goal type by ID
   *
   * @param {Object} options - Options
   * @param {string} options.goalTypeId - The ID of the goal type
   * @returns {Promise<Object>} Goal type object
   *
   * @example
   * const goalType = await sdk.ai.playbooks.getPlaybookGoalType({
   *   goalTypeId: 'gt_123456'
   * });
   */
  async getPlaybookGoalType({ goalTypeId }) {
    this.sdk.validateParams(
      { goalTypeId },
      {
        goalTypeId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/goalTypes/${goalTypeId}`,
      "GET",
    );
    return result;
  }

  /**
   * List playbook goal types
   *
   * @param {Object} [options={}] - Query options
   * @param {number} [options.limit=100] - Maximum number of results
   * @param {string} [options.orderBy='createdAt'] - Field to order by
   * @param {string} [options.orderDirection='DESC'] - Order direction
   * @param {string} [options.recommendedPhase] - Filter by recommended phase
   * @param {string} [options.recordTypeId] - Filter by record type
   * @returns {Promise<Object>} Object with results array
   *
   * @example
   * const goalTypes = await sdk.ai.playbooks.listPlaybookGoalTypes({
   *   recommendedPhase: 'early',
   *   limit: 50
   * });
   */
  async listPlaybookGoalTypes({
    limit,
    orderBy,
    orderDirection,
    recommendedPhase,
    recordTypeId,
  } = {}) {
    const params = {
      query: { limit, orderBy, orderDirection, recommendedPhase, recordTypeId },
    };

    const result = await internalRequest(
      this.sdk,
      "/ai/playbooks/goalTypes",
      "GET",
      params,
    );
    return result;
  }

  /**
   * Update a playbook goal type
   *
   * @param {Object} options - Update options
   * @param {string} options.goalTypeId - The ID of the goal type
   * @param {string} [options.name] - Name of the goal type
   * @param {string} [options.description] - Description
   * @param {Array} [options.keywords] - Keywords array
   * @param {string} [options.recommendedPhase] - Recommended phase
   * @param {string} [options.recordTypeId] - Record type ID
   * @returns {Promise<Object>} Updated goal type object
   *
   * @example
   * const updated = await sdk.ai.playbooks.updatePlaybookGoalType({
   *   goalTypeId: 'gt_123456',
   *   description: 'Updated description',
   *   keywords: ['hello', 'hi', 'greetings']
   * });
   */
  async updatePlaybookGoalType({
    goalTypeId,
    playbookGoalTypeId,
    name,
    description,
    keywords,
    recommendedPhase,
    window,
    windowTurns,
    role,
    signal,
    recordTypeId,
  }) {
    const id = goalTypeId || playbookGoalTypeId;
    this.sdk.validateParams(
      { goalTypeId: id },
      {
        goalTypeId: { type: "string", required: true },
        name: { type: "string", required: false },
        description: { type: "string", required: false },
        keywords: { type: "array", required: false },
        recommendedPhase: { type: "string", required: false },
        window: { type: "string", required: false },
        windowTurns: { type: "number", required: false },
        role: { type: "string", required: false },
        signal: { type: "string", required: false },
        recordTypeId: { type: "string", required: false },
      },
    );

    const params = {
      body: {
        name,
        description,
        keywords,
        recommendedPhase,
        window,
        windowTurns,
        role,
        signal,
        recordTypeId,
      },
    };

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/goalTypes/${id}`,
      "PUT",
      params,
    );
    return result;
  }

  /**
   * Delete a playbook goal type (soft delete)
   *
   * @param {Object} options - Delete options
   * @param {string} options.goalTypeId - The ID of the goal type
   * @returns {Promise<Object>} Success response
   *
   * @example
   * await sdk.ai.playbooks.deletePlaybookGoalType({
   *   goalTypeId: 'gt_123456'
   * });
   */
  async deletePlaybookGoalType({ goalTypeId }) {
    this.sdk.validateParams(
      { goalTypeId },
      {
        goalTypeId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/goalTypes/${goalTypeId}`,
      "DELETE",
    );
    return result;
  }

  // ========================================
  // Playbook Session Methods
  // ========================================

  /**
   * Create a new playbook session
   *
   * Initializes a new session for a published playbook, returning the session ID and
   * associated goals that need to be achieved.
   *
   * @param {Object} options - Session creation options
   * @param {string} options.playbookId - The ID of the playbook to create a session for
   * @param {string} [options.transcriptionSessionId] - Optional transcription session ID to associate
   * @param {string} [options.method='ai'] - Method used for the session ('ai' or other custom methods)
   * @param {string} [options.userId] - User ID for the session (defaults to authenticated user)
   * @param {string} [options.recordTypeId] - Record type ID for tracking
   * @returns {Promise<Object>} Session object with id, playbookId, method, and goals array
   *
   * @example
   * // Create a new playbook session
   * const session = await sdk.ai.playbooks.createSession({
   *   playbookId: 'pb_123456',
   *   method: 'ai',
   *   userId: 'user_789'
   * });
   * console.log(session.id); // 'pbs_abc123'
   * console.log(session.goals); // Array of goals for this playbook
   *
   * @example
   * // Create session with transcription
   * const session = await sdk.ai.playbooks.createSession({
   *   playbookId: 'pb_sales_call',
   *   transcriptionSessionId: 'trans_xyz',
   *   method: 'ai'
   * });
   */
  async createSession({
    playbookId,
    transcriptionSessionId,
    method,
    userId,
    recordTypeId,
    sipCallId,
    taskId,
    workerId,
  }) {
    this.sdk.validateParams(
      { playbookId, sipCallId, taskId, workerId },
      {
        playbookId: { type: "string", required: true },
        transcriptionSessionId: { type: "string", required: false },
        method: { type: "string", required: false },
        userId: { type: "string", required: false },
        recordTypeId: { type: "string", required: false },
        sipCallId: { type: "string", required: false },
        taskId: { type: "string", required: false },
        workerId: { type: "string", required: false },
      },
    );

    const params = {
      body: {
        transcriptionSessionId,
        method,
        userId,
        recordTypeId,
        sipCallId,
        taskId,
        workerId,
      },
    };

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/sessions/${playbookId}`,
      "POST",
      params,
    );
    return result;
  }

  /**
   * Get a playbook session
   *
   * Returns the session data including the playbook name and all goals
   * (ordered by playbook goal order), each merged with any logged session
   * goal data (achieved, score, reason, confidence, evidence).
   *
   * Supports lookup by sessionId, or by taskId + workerId, or by taskId + userId.
   *
   * @param {Object} options - Get session options
   * @param {string} [options.sessionId] - The ID of the session
   * @param {string} [options.taskId] - The task ID (used with workerId or userId)
   * @param {string} [options.workerId] - The worker ID (used with taskId)
   * @param {string} [options.userId] - The user ID (used with taskId)
   * @param {boolean} [options.includeQa] - Include review-only goals and qaReview
   * @returns {Promise<Object>} Session object with playbookName and goals array
   *
   * @example
   * // Lookup by session ID
   * const session = await sdk.ai.playbooks.getSession({
   *   sessionId: 'pbs_abc123'
   * });
   *
   * @example
   * // Lookup by taskId + workerId
   * const session = await sdk.ai.playbooks.getSession({
   *   taskId: 'task_123',
   *   workerId: 'worker_456'
   * });
   *
   * @example
   * // Lookup by taskId + userId
   * const session = await sdk.ai.playbooks.getSession({
   *   taskId: 'task_123',
   *   userId: 'user_789'
   * });
   */
  async getSession({ sessionId, taskId, workerId, userId, includeQa }) {
    this.sdk.validateParams(
      { sessionId, taskId, workerId, userId },
      {
        sessionId: { type: "string", required: false },
        taskId: { type: "string", required: false },
        workerId: { type: "string", required: false },
        userId: { type: "string", required: false },
        includeQa: { type: "boolean", required: false },
      },
    );

    if (sessionId) {
      const query = {};
      if (includeQa) query.includeQa = 1;
      const result = await internalRequest(
        this.sdk,
        `/ai/playbooks/sessions/${sessionId}`,
        "GET",
        { query },
      );
      return result;
    }

    const query = {};
    if (taskId) query.taskId = taskId;
    if (workerId) query.workerId = workerId;
    if (userId) query.userId = userId;
    if (includeQa) query.includeQa = 1;

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/sessions`,
      "GET",
      { query },
    );
    return result;
  }

  /**
   * Complete a playbook session
   *
   * Marks a playbook session as complete with final scores and metrics.
   *
   * @param {Object} options - Session completion options
   * @param {string} options.sessionId - The ID of the session to complete
   * @param {boolean} options.passed - Whether the session passed overall criteria
   * @param {number} options.totalScore - Total score achieved in the session
   * @param {number} options.achievedGoals - Number of goals achieved
   * @param {number} options.totalGoals - Total number of goals in the playbook
   * @returns {Promise<Object>} Completion result with playbookSessionId
   *
   * @example
   * // Complete a playbook session
   * const result = await sdk.ai.playbooks.completeSession({
   *   sessionId: 'pbs_abc123',
   *   passed: true,
   *   totalScore: 85,
   *   achievedGoals: 4,
   *   totalGoals: 5
   * });
   * console.log(result.playbookSessionId); // 'pbs_abc123'
   *
   * @example
   * // Mark session as failed
   * await sdk.ai.playbooks.completeSession({
   *   sessionId: 'pbs_xyz789',
   *   passed: false,
   *   totalScore: 45,
   *   achievedGoals: 2,
   *   totalGoals: 5
   * });
   */
  async completeSession({
    sessionId,
    passed,
    totalScore,
    achievedGoals,
    totalGoals,
    customerTotalScore,
    customerAchievedGoals,
    customerTotalGoals,
  }) {
    this.sdk.validateParams(
      { sessionId },
      {
        sessionId: { type: "string", required: true },
        passed: { type: "boolean", required: false },
        totalScore: { type: "number", required: false },
        achievedGoals: { type: "number", required: false },
        totalGoals: { type: "number", required: false },
        customerTotalScore: { type: "number", required: false },
        customerAchievedGoals: { type: "number", required: false },
        customerTotalGoals: { type: "number", required: false },
      },
    );

    const params = {
      body: {
        passed,
        totalScore,
        achievedGoals,
        totalGoals,
        customerTotalScore,
        customerAchievedGoals,
        customerTotalGoals,
      },
    };

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/sessions/${sessionId}/complete`,
      "PUT",
      params,
    );
    return result;
  }

  /**
   * Log a goal achievement or failure for a playbook session
   *
   * Records whether a specific goal within a playbook session was achieved,
   * along with supporting evidence and scoring information.
   *
   * @param {Object} options - Goal logging options
   * @param {string} options.sessionId - The ID of the session
   * @param {string} options.goalId - The ID of the goal to log
   * @param {boolean} options.achieved - Whether the goal was achieved
   * @param {number} [options.score=0] - Score for this goal
   * @param {string} [options.reason] - Explanation for why goal was/wasn't achieved
   * @param {number} [options.confidence] - Confidence level (0-1) in the assessment
   * @param {Array} [options.evidence] - Array of evidence items supporting the assessment
   * @returns {Promise<Object>} Result with playbookSessionId
   *
   * @example
   * // Log a successful goal achievement
   * await sdk.ai.playbooks.logGoal({
   *   sessionId: 'pbs_abc123',
   *   goalId: 'goal_456',
   *   achieved: true,
   *   score: 10,
   *   reason: 'Customer clearly expressed interest in the product',
   *   confidence: 0.95,
   *   evidence: [
   *     { type: 'transcript', text: 'I would love to learn more about this' },
   *     { type: 'transcript', text: 'When can we schedule a demo?' }
   *   ]
   * });
   *
   * @example
   * // Log a failed goal
   * await sdk.ai.playbooks.logGoal({
   *   sessionId: 'pbs_abc123',
   *   goalId: 'goal_789',
   *   achieved: false,
   *   score: 0,
   *   reason: 'Product pricing was not discussed during the call',
   *   confidence: 0.88
   * });
   *
   * @example
   * // Log goal with partial achievement
   * await sdk.ai.playbooks.logGoal({
   *   sessionId: 'pbs_abc123',
   *   goalId: 'goal_discovery',
   *   achieved: true,
   *   score: 7,
   *   reason: 'Identified 2 out of 3 key pain points',
   *   confidence: 0.85,
   *   evidence: [
   *     { painPoint: 'cost_reduction', mentioned: true },
   *     { painPoint: 'efficiency', mentioned: true },
   *     { painPoint: 'scalability', mentioned: false }
   *   ]
   * });
   */
  async logGoal({
    sessionId,
    goalId,
    achieved,
    score,
    reason,
    confidence,
    evidence,
    role,
    missed,
  }) {
    this.sdk.validateParams(
      { sessionId, goalId },
      {
        sessionId: { type: "string", required: true },
        goalId: { type: "string", required: true },
        achieved: { type: "boolean", required: false },
        score: { type: "number", required: false },
        reason: { type: "string", required: false },
        confidence: { type: "number", required: false },
        evidence: { type: "array", required: false },
        role: { type: "string", required: false },
        missed: { type: "boolean", required: false },
      },
    );

    const params = {
      body: {
        goalId,
        achieved,
        score,
        reason,
        confidence,
        evidence,
        role,
        missed,
      },
    };

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/sessions/${sessionId}/goal`,
      "POST",
      params,
    );
    return result;
  }

  /**
   * Resolve a playbook session by task only (no workerId/userId needed).
   * Thin wrapper over `getSession({ taskId })` for callers that only ever
   * look up by task, such as the live-scoring engine.
   *
   * @param {Object} options - Options
   * @param {string} options.taskId - The task ID
   * @param {boolean} [options.includeQa] - Include review-only goals and qaReview
   * @returns {Promise<Object>} Session object with playbookName, goals[] and participants[]
   *
   * @example
   * const session = await sdk.ai.playbooks.getSessionByTask({ taskId: 'task_123' });
   */
  async getSessionByTask({ taskId, includeQa }) {
    this.sdk.validateParams(
      { taskId },
      {
        taskId: { type: "string", required: true },
        includeQa: { type: "boolean", required: false },
      },
    );

    return this.getSession({ taskId, includeQa });
  }

  /**
   * Batch-upsert goal rows for a playbook session (replaces per-goal
   * `logGoal` for the live-scoring engine).
   *
   * @param {Object} options - Options
   * @param {string} options.sessionId - The ID of the session
   * @param {Array<Object>} options.goals - Goal rows: `[{ goalId, achieved,
   *   missed, score, reason, confidence, evidence, coachingSuggestion }]`
   * @returns {Promise<Object>} Result with playbookSessionId
   *
   * @example
   * await sdk.ai.playbooks.logGoals({
   *   sessionId: 'pbs_abc123',
   *   goals: [
   *     { goalId: 'goal_456', achieved: true, score: 10, reason: '...', confidence: 0.95 },
   *     { goalId: 'goal_789', achieved: false, missed: true, score: 0 },
   *   ],
   * });
   */
  async logGoals({ sessionId, goals }) {
    this.sdk.validateParams(
      { sessionId, goals },
      {
        sessionId: { type: "string", required: true },
        goals: { type: "array", required: true },
      },
    );

    const params = {
      body: { goals },
    };

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/sessions/${sessionId}/goals`,
      "POST",
      params,
    );
    return result;
  }

  /**
   * Set (reassign) the owner of a playbook session, e.g. on a task
   * transfer.
   *
   * @param {Object} options - Options
   * @param {string} options.sessionId - The ID of the session
   * @param {string} options.workerId - The new owning worker's ID
   * @param {string} options.userId - The new owning user's ID
   * @returns {Promise<Object>} Result with playbookSessionId
   *
   * @example
   * await sdk.ai.playbooks.setOwner({
   *   sessionId: 'pbs_abc123',
   *   workerId: 'worker_456',
   *   userId: 'user_789',
   * });
   */
  async setOwner({ sessionId, workerId, userId }) {
    this.sdk.validateParams(
      { sessionId, workerId, userId },
      {
        sessionId: { type: "string", required: true },
        workerId: { type: "string", required: true },
        userId: { type: "string", required: true },
      },
    );

    const params = {
      body: { workerId, userId },
    };

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/sessions/${sessionId}/owner`,
      "PUT",
      params,
    );
    return result;
  }

  /**
   * Join or leave a playbook session participant (§7.2.4 / §7.4).
   *
   * No `participantId` → join: `POST .../participants` with
   * `{ workerId, userId, kind, joinedAt }`.
   * With `participantId` → leave + segment result: `PUT
   * .../participants/:pid` with `{ leftAt, endReason, segmentTotalScore,
   * segmentAchievedGoals, segmentTotalGoals, segmentGoals }`.
   *
   * @param {Object} options - Options
   * @param {string} options.sessionId - The ID of the session
   * @param {string} [options.participantId] - The ID of an existing
   *   participant row to close (leave); omit to join
   * @param {string} [options.workerId] - The joining worker's ID (join only)
   * @param {string} [options.userId] - The joining user's ID (join only)
   * @param {string} [options.kind] - 'human' | 'bot' (join only)
   * @param {string} [options.joinedAt] - ISO timestamp the participant joined (join only)
   * @param {string} [options.leftAt] - ISO timestamp the participant left (leave only)
   * @param {string} [options.endReason] - 'transferred' | 'released' | 'unassigned' | 'completed' (leave only)
   * @param {number} [options.segmentTotalScore] - Score achieved during this participant's slice
   * @param {number} [options.segmentAchievedGoals] - Goals achieved during this slice
   * @param {number} [options.segmentTotalGoals] - Total goals scoped to this slice
   * @param {Array} [options.segmentGoals] - Per-goal detail for this slice
   * @returns {Promise<Object>} The created/updated participant row
   *
   * @example
   * // Join
   * await sdk.ai.playbooks.upsertParticipant({
   *   sessionId: 'pbs_abc123',
   *   workerId: 'worker_456',
   *   userId: 'user_789',
   *   kind: 'human',
   *   joinedAt: new Date().toISOString(),
   * });
   *
   * @example
   * // Leave
   * await sdk.ai.playbooks.upsertParticipant({
   *   sessionId: 'pbs_abc123',
   *   participantId: 'pbp_456',
   *   leftAt: new Date().toISOString(),
   *   endReason: 'transferred',
   *   segmentTotalScore: 30,
   *   segmentAchievedGoals: 3,
   *   segmentTotalGoals: 5,
   * });
   */
  async upsertParticipant({
    sessionId,
    participantId,
    workerId,
    userId,
    kind,
    joinedAt,
    leftAt,
    endReason,
    segmentTotalScore,
    segmentAchievedGoals,
    segmentTotalGoals,
    segmentGoals,
  }) {
    if (!participantId) {
      this.sdk.validateParams(
        { sessionId, workerId, userId, kind, joinedAt },
        {
          sessionId: { type: "string", required: true },
          workerId: { type: "string", required: true },
          userId: { type: "string", required: true },
          kind: { type: "string", required: true },
          joinedAt: { type: "string", required: true },
        },
      );

      const result = await internalRequest(
        this.sdk,
        `/ai/playbooks/sessions/${sessionId}/participants`,
        "POST",
        { body: { workerId, userId, kind, joinedAt } },
      );
      return result;
    }

    this.sdk.validateParams(
      { sessionId, participantId, leftAt, endReason },
      {
        sessionId: { type: "string", required: true },
        participantId: { type: "string", required: true },
        leftAt: { type: "string", required: true },
        endReason: { type: "string", required: false },
        segmentTotalScore: { type: "number", required: false },
        segmentAchievedGoals: { type: "number", required: false },
        segmentTotalGoals: { type: "number", required: false },
        segmentGoals: { type: "array", required: false },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/sessions/${sessionId}/participants/${participantId}`,
      "PUT",
      {
        body: {
          leftAt,
          endReason,
          segmentTotalScore,
          segmentAchievedGoals,
          segmentTotalGoals,
          segmentGoals,
        },
      },
    );
    return result;
  }

  /**
   * Join a playbook session participant (§7.2.4 / §7.4). Thin wrapper over
   * `upsertParticipant` for callers that only ever join, named to match
   * the API route (`POST /ai/playbooks/sessions/:id/participants`).
   *
   * @param {Object} options - Options
   * @param {string} options.sessionId - The ID of the session
   * @param {string} options.workerId - The joining worker's ID
   * @param {string} options.userId - The joining user's ID
   * @param {string} options.kind - 'human' | 'bot'
   * @param {string} options.joinedAt - ISO timestamp the participant joined
   * @returns {Promise<Object>} The created participant row
   *
   * @example
   * await sdk.ai.playbooks.addParticipant({
   *   sessionId: 'pbs_abc123',
   *   workerId: 'worker_456',
   *   userId: 'user_789',
   *   kind: 'human',
   *   joinedAt: new Date().toISOString(),
   * });
   */
  async addParticipant({ sessionId, workerId, userId, kind, joinedAt }) {
    return this.upsertParticipant({ sessionId, workerId, userId, kind, joinedAt });
  }

  /**
   * Close a playbook session participant on leave/transfer/complete
   * (§7.2.4 / §7.4). Thin wrapper over `upsertParticipant` for callers
   * that only ever close a slice, named to match the API route
   * (`PUT /ai/playbooks/sessions/:id/participants/:pid`).
   *
   * @param {Object} options - Options
   * @param {string} options.sessionId - The ID of the session
   * @param {string} options.participantId - The ID of the participant row to close
   * @param {string} options.leftAt - ISO timestamp the participant left
   * @param {string} [options.endReason] - 'transferred' | 'released' | 'unassigned' | 'completed'
   * @param {number} [options.segmentTotalScore] - Score achieved during this participant's slice
   * @param {number} [options.segmentAchievedGoals] - Goals achieved during this slice
   * @param {number} [options.segmentTotalGoals] - Total goals scoped to this slice
   * @param {Array} [options.segmentGoals] - Per-goal detail for this slice
   * @returns {Promise<Object>} The updated participant row
   *
   * @example
   * await sdk.ai.playbooks.closeParticipant({
   *   sessionId: 'pbs_abc123',
   *   participantId: 'pbp_456',
   *   leftAt: new Date().toISOString(),
   *   endReason: 'transferred',
   *   segmentTotalScore: 30,
   *   segmentAchievedGoals: 3,
   *   segmentTotalGoals: 5,
   * });
   */
  async closeParticipant({
    sessionId,
    participantId,
    leftAt,
    endReason,
    segmentTotalScore,
    segmentAchievedGoals,
    segmentTotalGoals,
    segmentGoals,
  }) {
    return this.upsertParticipant({
      sessionId,
      participantId,
      leftAt,
      endReason,
      segmentTotalScore,
      segmentAchievedGoals,
      segmentTotalGoals,
      segmentGoals,
    });
  }

  /**
   * Submit a human QA review for an AI playbook session (replace-semantics).
   *
   * @param {Object} options
   * @param {string} options.sessionId
   * @param {Array} options.goals
   * @returns {Promise<Object>} QA review
   */
  async submitQaReview({ sessionId, goals }) {
    this.sdk.validateParams(
      { sessionId, goals },
      {
        sessionId: { type: "string", required: true },
        goals: { type: "array", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/sessions/${sessionId}/qa`,
      "PUT",
      { body: { goals } },
    );
    return result;
  }

  /**
   * Get the primary QA review for an AI playbook session.
   *
   * @param {Object} options
   * @param {string} options.sessionId
   * @returns {Promise<Object>} QA review
   */
  async getQaReview({ sessionId }) {
    this.sdk.validateParams(
      { sessionId },
      {
        sessionId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/sessions/${sessionId}/qa`,
      "GET",
    );
    return result;
  }

  /**
   * List QA disagreements for a playbook goal (keyset on reviewedAt, id).
   *
   * @param {Object} options
   * @param {string} options.playbookGoalId
   * @param {number} [options.limit]
   * @param {string} [options.beforeReviewedAt]
   * @param {string} [options.beforeId]
   * @returns {Promise<Object>} { results, agreeRate, reviewedCount, disagreeCount, next }
   */
  async listQaDisagreements({
    playbookGoalId,
    limit,
    beforeReviewedAt,
    beforeId,
    lookbackDays,
  }) {
    this.sdk.validateParams(
      { playbookGoalId },
      {
        playbookGoalId: { type: "string", required: true },
        limit: { type: "number", required: false },
        beforeReviewedAt: { type: "string", required: false },
        beforeId: { type: "string", required: false },
        lookbackDays: { type: "number", required: false },
      },
    );

    const query = {};
    if (limit != null) query.limit = limit;
    if (beforeReviewedAt) query.beforeReviewedAt = beforeReviewedAt;
    if (beforeId) query.beforeId = beforeId;
    if (lookbackDays != null) query.lookbackDays = lookbackDays;

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/goals/${playbookGoalId}/disagreements`,
      "GET",
      { query },
    );
    return result;
  }

  /**
   * Playbook-level QA agree-rate (exact integer match).
   *
   * @param {Object} options
   * @param {string} options.playbookId
   * @returns {Promise<Object>} agree-rate payload
   */
  async getQaAgreeRate({ playbookId, lookbackDays }) {
    this.sdk.validateParams(
      { playbookId },
      {
        playbookId: { type: "string", required: true },
        lookbackDays: { type: "number", required: false },
      },
    );

    const query = {};
    if (lookbackDays != null) query.lookbackDays = lookbackDays;

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/qa/agree-rate`,
      "GET",
      { query },
    );
    return result;
  }

  /**
   * Pending recommendations for a playbook. Does not generate or apply.
   *
   * @param {Object} options
   * @param {string} options.playbookId
   * @returns {Promise<Object>}
   */
  async listRecommendations({ playbookId, playbookVersionId }) {
    this.sdk.validateParams(
      { playbookId },
      {
        playbookId: { type: "string", required: true },
        playbookVersionId: { type: "string", required: false },
      },
    );

    const query = {};
    if (playbookVersionId) query.playbookVersionId = playbookVersionId;

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/recommendations`,
      "GET",
      { query },
    );
    return result;
  }

  /**
   * One set of goal edits from QA disagreements in a lookback window.
   * Does not apply them.
   *
   * @param {Object} options
   * @param {string} options.playbookId
   * @param {number} options.lookbackDays - 7, 30, or 90
   * @param {string} [options.playbookGoalId]
   * @returns {Promise<Object>}
   */
  async generateRecommendations({
    playbookId,
    lookbackDays,
    playbookGoalId,
    playbookVersionId,
  }) {
    this.sdk.validateParams(
      { playbookId, lookbackDays },
      {
        playbookId: { type: "string", required: true },
        lookbackDays: { type: "number", required: true },
        playbookGoalId: { type: "string", required: false },
        playbookVersionId: { type: "string", required: false },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/recommendations`,
      "POST",
      { body: { lookbackDays, playbookGoalId, playbookVersionId } },
    );
    return result;
  }

  /**
   * Apply pending recommendations together. One failure rolls the set back.
   *
   * @param {Object} options
   * @param {string} options.playbookId
   * @param {string[]} options.suggestionIds
   * @returns {Promise<Object>}
   */
  async applyRecommendations({ playbookId, sourceVersionId, suggestionIds }) {
    this.sdk.validateParams(
      { playbookId, sourceVersionId, suggestionIds },
      {
        playbookId: { type: "string", required: true },
        sourceVersionId: { type: "string", required: true },
        suggestionIds: { type: "array", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/recommendations/apply`,
      "POST",
      { body: { sourceVersionId, suggestionIds } },
    );
    return result;
  }

  /**
   * Versions of a playbook. Backfills version 1 when none exist.
   *
   * @param {Object} options
   * @param {string} options.playbookId
   * @returns {Promise<Object>} { versions, currentVersionId }
   */
  async listVersions({ playbookId }) {
    this.sdk.validateParams(
      { playbookId },
      { playbookId: { type: "string", required: true } },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/versions`,
      "GET",
    );
    return result;
  }

  /**
   * Copy a version into a new draft. Optional suggestions apply onto the copies.
   *
   * @param {Object} options
   * @param {string} options.playbookId
   * @param {string} options.sourceVersionId
   * @param {string[]} [options.suggestionIds]
   * @returns {Promise<Object>} { version, goals }
   */
  async createVersion({ playbookId, sourceVersionId, suggestionIds }) {
    this.sdk.validateParams(
      { playbookId, sourceVersionId },
      {
        playbookId: { type: "string", required: true },
        sourceVersionId: { type: "string", required: true },
        suggestionIds: { type: "array", required: false },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/versions`,
      "POST",
      { body: { sourceVersionId, suggestionIds } },
    );
    return result;
  }

  /**
   * Publish a draft version. Does not make it current.
   *
   * @param {Object} options
   * @param {string} options.playbookId
   * @param {string} options.versionId
   * @returns {Promise<Object>}
   */
  async publishVersion({ playbookId, versionId }) {
    this.sdk.validateParams(
      { playbookId, versionId },
      {
        playbookId: { type: "string", required: true },
        versionId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/versions/${versionId}/publish`,
      "POST",
      { body: {} },
    );
    return result;
  }

  /**
   * Point new sessions at a published version and mark the playbook published.
   *
   * @param {Object} options
   * @param {string} options.playbookId
   * @param {string} options.versionId
   * @returns {Promise<Object>} { currentVersionId, isPublished, version }
   */
  /**
   * Delete a draft that was never published.
   *
   * @param {Object} options
   * @param {string} options.playbookId
   * @param {string} options.versionId
   * @returns {Promise<Object>} { deleted, versionId }
   */
  async deleteVersion({ playbookId, versionId }) {
    this.sdk.validateParams(
      { playbookId, versionId },
      {
        playbookId: { type: "string", required: true },
        versionId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/versions/${versionId}`,
      "DELETE",
    );
    return result;
  }

  async setCurrentVersion({ playbookId, versionId }) {
    this.sdk.validateParams(
      { playbookId, versionId },
      {
        playbookId: { type: "string", required: true },
        versionId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/versions/${versionId}/current`,
      "POST",
      { body: {} },
    );
    return result;
  }

  /**
   * QA disagreements across a playbook version.
   *
   * @param {Object} options
   * @param {string} options.playbookId
   * @param {string} [options.playbookVersionId]
   * @param {number} [options.lookbackDays]
   * @param {number} [options.limit]
   * @param {string} [options.beforeReviewedAt]
   * @param {string} [options.beforeId]
   * @returns {Promise<Object>}
   */
  async listPlaybookDisagreements({
    playbookId,
    playbookVersionId,
    lookbackDays,
    limit,
    beforeReviewedAt,
    beforeId,
  }) {
    this.sdk.validateParams(
      { playbookId },
      {
        playbookId: { type: "string", required: true },
        playbookVersionId: { type: "string", required: false },
        lookbackDays: { type: "number", required: false },
        limit: { type: "number", required: false },
        beforeReviewedAt: { type: "string", required: false },
        beforeId: { type: "string", required: false },
      },
    );

    const query = {};
    if (playbookVersionId) query.playbookVersionId = playbookVersionId;
    if (lookbackDays != null) query.lookbackDays = lookbackDays;
    if (limit != null) query.limit = limit;
    if (beforeReviewedAt) query.beforeReviewedAt = beforeReviewedAt;
    if (beforeId) query.beforeId = beforeId;

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/${playbookId}/qa/disagreements`,
      "GET",
      { query },
    );
    return result;
  }

  /**
   * Suggest a criteria/window rewrite from QA disagreements. Never auto-applies.
   *
   * @param {Object} options
   * @param {string} options.playbookGoalId
   * @returns {Promise<Object>} { suggestionId, status, current, proposed, rationale }
   */
  async suggestGoalDefinition({ playbookGoalId }) {
    this.sdk.validateParams(
      { playbookGoalId },
      {
        playbookGoalId: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/goals/${playbookGoalId}/suggest`,
      "POST",
      { body: {} },
    );
    return result;
  }

  /**
   * Accept, edit, or reject a pending goal-definition suggestion.
   *
   * @param {Object} options
   * @param {string} options.suggestionId
   * @param {string} options.action - accept | reject | edit
   * @param {Object} [options.proposed]
   * @returns {Promise<Object>}
   */
  async resolveGoalSuggestion({ suggestionId, action, proposed }) {
    this.sdk.validateParams(
      { suggestionId, action },
      {
        suggestionId: { type: "string", required: true },
        action: { type: "string", required: true },
      },
    );

    const result = await internalRequest(
      this.sdk,
      `/ai/playbooks/suggestions/${suggestionId}/resolve`,
      "POST",
      { body: { action, proposed } },
    );
    return result;
  }
}
