## 4.13.256

- `forms`: account and form settings, form health, submissions, preview link, new public key, and public submit and upload.
- `emergency.retrySite`, `retryFloor` and `retryPersonalPlace`: send a refused or stuck address to the carrier again.
- `login.changePassword` takes `{ username | email, currentPassword | token, newPassword }`. It sent fields the API does not accept, so it always failed.
- Requests can pass `credentials: 'omit'`, for public endpoints called from another website.

## 4.13.255

- `taskRouter.participants.update` and `taskRouter.task.take` take `deviceChoice`: ring only the app (`browser`) or every connected phone (`all`).
- `taskRouter.task.hold` takes `mode`: who hears music when several people are on the call.
- `sipEndpoints.getRegistrations()`: the caller's own connected phones.

## 4.13.254

- `taskRouter.task.take`: `keepAgent` is now really sent. It was dropped before, so the agent was always released.

## 4.13.253

- `ai.playbooks.createPlaybookGoal` and `updatePlaybookGoal` take `transferRule`: whether a goal counts once per call, for every agent, or before a transfer.

## 4.13.252

- `taskRouter.task.take` takes `keepAgent`: keep the current agent on the call when a manager takes over.
- `taskRouter.task.transferChain({ taskId })`: the tasks a task was transferred from and to.

## 4.13.251

- `ai.playbooks.updatePlaybook` takes `minGoalConfidence`: the confidence an agent's goal needs to count, 10 to 95 percent.

## 4.13.250

- `taskRouter.task.getPublicReplyDefaults(taskId)`: who a reply goes to and which addresses it can come from.
- `taskRouter.task.publicReply` takes `recipients` (the exact list), `from` and `fromMailboxId`.

## 4.13.249

- feat: `sdk.taskRouter.task.getTransferTargetQueues(taskId)`: the queues the signed-in person may transfer a task to.

## 4.13.248

- feat: call the person on call from a task: `sdk.dispatch.callStart`, `callStartForTask` and `callResult`.

## 4.13.247

- `serviceProfiles.onCall.savePersonReach`: for staff `{ callTo: 'unbound' | 'mobile' }`, where their calls ring when they are on call.

## 4.13.246

- feat: permission groups for the people of clients in the customer portal: `sdk.portals.permissionGroups` (`list`, `create`, `update`, `delete`, `history`).
- feat: `sdk.serviceProfiles.portal.changeGroup`, and `groupId` in `invite` there. `listMembers` returns `groups`.
- feat: `groupId` in `sdk.portalClients.people.invite` and `changeRole`. `list` returns `groups`, `groupName` and `canChange`.

## 4.13.245

- feat: the contacts on the on-call teams of a CC Profile with their portal access: `sdk.serviceProfiles.portal.listOnCallAccess`.

## 4.13.244

- feat: the numbers and addresses the on-call alerts of a CC Profile can come from: `sdk.serviceProfiles.alertPlan.numbers` and `addresses`.

## 4.13.243

- feat: every open on-call message the caller may see: `sdk.dispatch.listOpen`.

## 4.13.242

- feat: on-call schedule files: `sdk.serviceProfiles.onCall.files.makePdf`, `checkImport` and `importShifts`.
- feat: on-call hours report: `sdk.reporting.onCallHours` and `sdk.reporting.onCallHoursTurns`.

## 4.13.236

- feat: the note for the agents who answer, which ends by itself: `sdk.serviceProfiles.note` and `sdk.portalClients.note` (`get`, `save`).

## 4.13.235

- feat: a client's manager publishes its own changes: `sdk.portalClients.script.publish` and `sdk.portalClients.greeting.publish`. `script.get` returns `isStaffChanging` and `rewords`.
- feat: staff choose who is told when they answer a client: `tell` and `reviewNote` in `sdk.scripts.publish`, `tell` in `sdk.scripts.sendBack` and `sdk.serviceProfiles.portal.sendBackGreeting`, new `sdk.serviceProfiles.portal.publishGreeting`. `sdk.scripts.get` and `greetingDraft` return `peopleToTell`.
- change: `can.change` of a script or greeting is `'atOnce'`, no longer `'draft'`.

## 4.13.234

- feat: `sdk.portalClients.onCall.agreeToTexts`, for a number that somebody else entered. `sdk.portalClients.onCall.reach` returns `texts` (`hasAgreed`, `wasStopped`, `startNumber`).
- feat: a client's manager changes the email of one of the client's own people: `sdk.portalClients.people.saveEmail`. `canEditEmail` in `getReach` says whether it is possible.

## 4.13.233

- feat: `taskRouter.task.complete({ confirmOnCallClose })`: closes a task whose on-call message is still open. Without it such a close is refused with 409 and `body.code` `on_call_message_open`.

## 4.13.232

- feat: a client's manager looks after how its people are reached on call: `sdk.portalClients.people.getReach` and `saveReach`, `reach` in `list`, and `phone` in `invite`.
- feat: a test message to oneself: `sdk.calendar.sendMyReachTest` and `sdk.portalClients.onCall.sendReachTest`. `lastTextFailed` and `lastEmailFailed` say that the last one did not arrive.

## 4.13.231

- feat: what agents say and ask, in the customer portal: `sdk.portalClients.script` (`get`, `save`, `ask`) and `sdk.portalClients.greeting` (`get`, `ask`). A client's manager works on the draft and asks the customer to publish it.
- feat: `sdk.scripts.sendBack` and `sdk.serviceProfiles.portal.sendBackGreeting`: the draft goes back to the client with a reason. `sdk.scripts.get` returns `lastChange`, `review` and `webhookRewords`, `sdk.serviceProfiles.get` returns `greetingDraft` for people who manage CC Profiles.

## 4.13.230

- feat: how each on-call person is reached: `sdk.serviceProfiles.onCall.getPersonReach`, `savePersonReach` and `listReach`, `sdk.calendar.getMyReach`, `saveMyReach`, `askMyReachCode` and `confirmMyReach`, and `sdk.portalClients.onCall.reach`, `saveReach`, `askReachCode` and `confirmReach`.

## 4.13.229

- feat: messages to a client's office: `sdk.dispatch.send` needs no on-call role for them, and `sdk.dispatch.sendNow(id)` sends one that waits for opening or for the daily summary.
- feat: `sdk.portalClients.messages` (`list`, `get`): a client's people read the client's messages in the customer portal, with the email status.
- docs: `emergencies` in `sdk.calendar.getMyOnCall` and `isContactTold` in the answer of `addShift` and `addChange`. No code changed.

## 4.13.228

- feat: a client's manager changes the client's on-call schedule in the customer portal: `sdk.portalClients.schedule` (`list`, `get`, `findPeople`, `preview`, `saveTurns`, `addChange`, `removeChange`, `approveCover`, `stopCover`).
- feat: "No one on call" for a planned time: `sdk.serviceProfiles.onCall.addShift` and `sdk.portalClients.schedule.addChange` accept `level: 'plannedOff'`, with `person` as who to contact in an emergency. State `plannedOff` wherever on-call is read, `off` in `sdk.calendar.getMyOnCall`, and `planned` in `sdk.dispatch.preview`.

## 4.13.227

- feat: a client's manager works in the customer portal: `sdk.portalClients.people` (`list`, `invite`, `resend`, `changeRole`, `remove`) and `sdk.portalClients.hours` (`get`, `save`).

## 4.13.225

- feat: `sdk.portalClients.onCall.answer` and `sdk.calendar.answerOnCallMessage` pass `outcome`, `note` and `answers`, for the answer `done`.

## 4.13.224

- feat: `sdk.reporting.onCall` and `sdk.reporting.onCallRows`: on-call messages and returned tasks by queue and agent, and the rows behind each number.

## 4.13.223

- feat: `sdk.dispatch.done`: an agent records Done for the person who accepted an on-call message, told by phone. The message carries the form in `done.form`.

## 4.13.222

- feat: `sdk.portalClients.onCall`: the On-call area of a customer portal. `openLink`, `askCode`, `enterCode`, `messages`, `message`, `open`, `answer`, `shifts`, `peopleToAsk`, `askForCover`, `acceptCover`, `declineCover`, `cancelCover`, `socketToken`.
- feat: `sdk.calendar`: `listOnCallMessages`, `openOnCallMessageLink`, `getOnCallMessage`, `openOnCallMessage`, `answerOnCallMessage`. `getMyOnCall` also returns `covered`: who took over a turn of the caller.
- feat: `sdk.dispatch.update` accepts `answerTo`, to answer a question of the person on call.

## 4.13.221

- feat: `sdk.dispatch.notice` and `sdk.dispatch.confirmSameCaller` for the "same caller again" notice on a new contact. `sdk.dispatch.send` accepts `script: { sessionId, stepId }` for a message a script's "Message on-call" step asked for.

## 4.13.220

- feat: customer portal sign-in per client: `sdk.portalAuth` can remember a device, renew it, and list and end own sessions; `sdk.portalClients` lists the clients of the signed-in person.
- feat: `sdk.serviceProfiles.portal`: `listMembers`, `invite`, `resend`, `remove` for who from a client may sign in to the portal.

## 4.13.219

- feat: `sdk.dispatch`: `preview`, `send`, `list`, `get`, `stop`, `accept`, `update`, `retry` for on-call messages from a task. Needs Dispatch on for the account.

## 4.13.218

- feat: `sdk.taskRouter.task.counts` accepts `type` and counts one task type only. The response repeats `type`.

## 4.13.217

- feat: `sdk.serviceProfiles.alertPlan`: `get` and `preview` for the alert plan of a CC Profile. `getSettings` and `updateSettings` carry the account's default as `alertPlan`.
- feat: `sdk.taskRouter.task.create` sends `from`, `to` and `queueClosedHop`. `queues.setOverflowRules` returns `closedLoops`.

## 4.13.216

- feat: `sdk.workflows.sessions.update(id, data, { httpOnly })` sends a slow step over HTTP. `sdk.scripts.fields` and `get` describe chat and workflow triggers.

## 4.13.210

- feat: `sdk.scripts`: `list`, `get`, `fields`, `create`, `save`, `publish`, `delete` for simple scripts (Setup > Scripts).

## 4.13.207

- feat: `sdk.taskRouter.task.update` accepts `fields`, saving standard and custom fields on the task (`callReason`, `urgency`, `callbackNumber`, `callerName`, `regardingName`, `messageFor`, `subject`, `name__c`). The answer lists `savedFields`.

## 4.13.181

- feat: `sdk.messaging.email.send` accepts `replyType` ('reply' | 'replyAll' | 'forward') and forwards it in the request body, matching `createDraft`. API flags the parent message (\Answered, or $Forwarded for 'forward').

## 4.13.177

- feat: `sdk.esign.listPackages` accepts `statusGroup`, `createdBy`, `sentFrom`, `sentTo`, `q`, and `includeSigners`.
- feat: `sdk.esign.createPackage` and `updatePackage` send `reminderIntervalHours`. Stored only; no sender yet.
- feat: `sdk.esign.public.activity({ token, action })` — `POST /esign/public/:token/activity` for downloaded or printed.

## 4.13.176

- feat: `sdk.licenses.previewUserOffboard(userId)` — `GET /permissions/users/:userId/offboard/preview`.
- feat: `sdk.licenses.offboardUser(userId, assignments)` — `POST /permissions/users/:userId/offboard`. Each assignment is `{ mode: 'unassign' }` or `{ mode: 'reassign', userId }`.
- feat: `sdk.licenses.setUserStatus` accepts `suspended`. `getUserStatus` can include `offboarded`.

## 4.13.175

- feat: `sdk.video.getBoardState(roomId, boardId, { full: true })` sends `full=1` so history can rebuild the whole board.

## 4.13.174

- feat: `sdk.video` board methods — `listBoards`, `createBoard`, `getBoardState`, `postBoardOp`, `createBoardLink`, `redeemBoardLink`, `postBoardStage`, `createMeetRoom`, `listMeetRooms`.

## 4.13.168

- feat: `sdk.calendar` (`CalendarService`) — native calendar calendars, events, RSVP, free/busy, ICS import/export, settings, app passwords, Google sync links, and resources. `deleteEvent(id, scope, { occurrenceStart, recurrenceId })` sends those on the query. Timeline sections accept source `calendar`.

## 4.13.167

- feat: `sdk.journeys.worklist.release({ taskId })` — `POST /journeys/worklist/release`. Puts a worklist touch back to pending when the rep closes it without sending or calling. Keeps the owner.

## 4.13.165

- feat: `sdk.licenses.setBrandAccountTrial(accountId, { isTrial, accountExpiresAt })` — `PUT /permissions/brand/accounts/:accountId/trial`. Brand owner turns a tenant trial off or sets when it expires. Passing the date does not lock the account.

## 4.13.164

- feat: `sdk.reporting.marketing` (`ReportingMarketingService`) — `website()`, `websiteGeo()`, `websiteSessions()`, `sessionEvents(id)`, `forms()`, `formSubmissions()`, `attribution()`, `scoring()`, `engagement()` over `GET /reporting/marketing/*` (scope `reporting:marketing:read`; marketing-reports-plan.md §5/§6). All take ISO `from`/`to` + optional `timeZone` and filters; responses never include raw IPs

## 4.13.160

- feat: `sdk.video.regenerateSummary(roomId)` — `POST /video/:roomId/summary/regenerate`, host-only; (re)generates the post-meeting AI summary from the saved transcript (transcript-but-no-summary case). Returns the `getSummary()` shape; `summary: null` + `reason` ('too_short' | 'no_transcript') when there is nothing to summarize

## 4.13.151

- feat: `simRules` (root export + `sdk.simRules`) — `SIM_NUMBER_RE`, `SIM_EMAIL_DOMAIN`, `isSimNumber(e164)`, `isSimEmail(addr)`, `simModeKey(accountId)`; pure, dependency-free, shared by api/queue-messaging/app1-simulator
- feat: `sdk.internal.sim` service (internal-API-key auth) — `mode.set/clear/get`, `dids.create/list`, `purge`, `userToken`, `smsInbound`, `emailInbound`; contract in `services/internal/SIM_CONTRACT.md` (simulator-plan.md §14 routes B, C, G)

## 4.13.145

- docs: journeyTypes/journeys ownership settings (poolClaimMode, syncPersonOwner, ownerScope, ownerMissingPolicy, maxActiveMembersPerOwner) on `sdk.journeys.types.create/update` + `sdk.journeys.create/update`; member status `waiting` (statusReason `ownerCapacity`); `members.enroll` accepts `ownerMode` ('journeyDefault'|'recordOwner'|'user'|'pool') and `ownerFallback` ({mode:'pool'}|{mode:'user', ownerUserId}); `worklist.takeNext` may 409 `OWNER_AT_CAPACITY` ({cap, active} on err.body)

## 4.13.144

- feat: `sdk.journeys.listStats(ids)` — `GET /journeys/list-stats?ids=a,b,c`, bulk equivalent of `stats(journeyId)` for the Journeys list page (one request instead of N)
- feat: `sdk.journeys.remove(id)` — `DELETE /journeys/:id`, a REAL hard delete distinct from `archive()`. Only succeeds when the journey is a draft or has zero members (any status); otherwise 409 `JOURNEY_HAS_MEMBERS` — archive it instead.

## 4.13.133

- feat: `sdk.taskRouter.task.publicReply({subject})` — optional explicit subject for journey touch-task emails / first email on a task (thread replies still inherit). (4.13.132 was an empty version bump.)

## 4.13.131

- feat: `sdk.journeys.publishDiff(id)` — `GET /journeys/:id/publish-diff` (old vs draft steps by stepKey, P7)
- feat: `sdk.journeys.publish(id, {mode, mapping})` — `POST /journeys/:id/publish`; `mode:'migrate'` moves open members to the new version at their next safe point (journeys-plan.md §7.5)
- docs: `isTest` + `groupBy` params on `sdk.journeys.members.list` / `exportCsvUrl`
- docs: `sdk.taskRouter.metrics.getCurrent({queueId})` result gains an additive `metrics.sales` block for sales queues (dueNow, overdue, takenOnTimePct, timeToActionMedianSeconds, touchesCompletedToday, conversionsToday)

## 4.13.130

- feat: `sdk.journeys.funnel(journeyId)` — `GET /journeys/:id/funnel` per-step entered / outcome split / conversions (journeys-plan.md §9, P6)
- feat: `sdk.journeys.metrics(journeyId)` — `GET /journeys/:id/metrics` (enrolled, active, needsAttention, repliedPct, convertedPct, bounced, optedOut, timeToConvertMedianSeconds)
- feat: `sdk.journeys.events(journeyId, {stepKey?, memberId?, page?, pageSize?})` — `GET /journeys/:id/events` journey-wide activity feed
- feat: `sdk.journeys.repsMetrics({journeyTypeId?, journeyId?, from?, to?})` — `GET /journeys/reps/metrics`
- feat: `sdk.journeys.members.exportCsvUrl(journeyId, filter)` — URL for `GET /journeys/:id/members/export.csv` (same filter/sort params as `list`)
- feat: `sdk.journeys.members.list(journeyId, {groupBy:'company'})` passes through to the server-grouped mode
- feat: `sdk.journeys.worklist.takeNext({taskId})` — take an exact task (validated server-side)
- refactor: `JourneyTypesService` / `JourneyGoalsService` moved to their own files (same exports)

## 4.13.129

- feat: `sdk.journeys.worklist.list({bucket?, stepType?, journeyId?, page?, pageSize?})` — `GET /journeys/worklist`, cross-journey view of the caller's (or the pool's) open touch tasks + upcoming members (journeys-plan.md §9, P5)
- feat: `sdk.journeys.worklist.takeNext({stepType?, journeyId?})` — `POST /journeys/worklist/take-next`, takes the next due touch task via `transitionTask` (same path as a manual take)
- feat: `sdk.journeys.members.draft(memberId, {stepKey?, channel})` — `POST /journeys/members/:memberId/draft`, context-aware AI draft for a human touch-task step
- docs: `JourneysService.js` documents the P5 generic-object field additions (`queues.queueType`/`deliveryMode`, `queueDispositions.outcome`/`countsAsConversion`/`flagsBadContact`, `users.salesEnabled`) and the new task fields (`deliveryMode`, `dueAt`, `journeyMemberId`, `journeyId`, `journeyStepKey`, `journeyStepChannel`) — no dedicated SDK service exists for queues/dispositions/users (generic-object CRUD only), so no new service was added for these, just documentation
- docs: `JourneyMembersService.actions()` documents that "reassign-all-owned-by" is the existing `action:'reassign'` + `filter:{ownerUserId}` combination — no new method added (reuse, confirmed against `memberActions.js`)
- new export: `JourneyWorklistService`

## 4.13.128

- feat: `sdk.journeys.draft.{get, saveSteps, convertToAdvanced, publishCheck}` — `GET /journeys/:id/draft`, `PUT /journeys/:id/draft/steps {doc}`, `POST /journeys/:id/convert-to-advanced`, `GET /journeys/:id/publish-check` (journeys-plan.md §7.3/§7.4, P4 compile area)
- feat: `sdk.journeys.preview(id, {peopleId})` — `GET /journeys/:id/preview`, no-send per-step channel/message/landing-date dry run
- feat: `sdk.journeys.testRun(id, {peopleId, testEmail?, testPhone?})` — `POST /journeys/:id/test-run`
- feat: `sdk.journeys.clone(id, {name?})` — `POST /journeys/:id/clone`
- feat: `sdk.journeys.saveAsTemplate(id, {name, summary?, category?, visibility?})` — `POST /journeys/:id/save-as-template`
- feat: `sdk.workflowTemplates.{list, install}` — `GET /journeys/templates`, `POST /journeys/templates/:id/install` (journeys-plan.md §7.7); no `get` method — the API has no single-template GET route; platform authoring is INTERNAL-only (`/internal/journeys/templates`) and has no SDK surface since no first-party INTERNAL extension point exists in this package
- new export: `JourneyDraftService`, `WorkflowTemplatesService`

## 4.13.127

- feat: `sdk.messageTemplates.templates.preview({templateId|body, peopleId})` — `POST /messageTemplates/templates/:id/preview` (or `/templates/preview` with a raw `body` and no saved template) — interpolated text + unresolved-variable report + SMS fits/segment count (journeys-plan.md §6.4)
- feat: `sdk.messageTemplates.templates.sendTest(id)` — `POST /messageTemplates/templates/:id/sendTest`, sends to the caller's own on-file number only
- feat: `sdk.messageTemplates.templates.usage(id)` — `GET /messageTemplates/templates/:id/usage` → `{journeyCount, activeMemberCount, journeys}`
- feat: `sdk.messageTemplates.templates.versions.list(templateId)` — `GET /messageTemplates/templates/:id/versions`; `.restore(templateId, version)` — `POST /messageTemplates/templates/:id/versions/:version/restore` (restore always appends a new version)
- feat: `sdk.messageTemplates.templates.create()`/`.update()` accept `media` (array of `{url, type, name?}`, MMS attachments); responses include `media` + `version`
- new export: `MessageTemplateVersionsService`

## 4.13.124

- feat: `sdk.layouts.listSystem()` — `GET /layouts/system`, the GLOBAL system layouts (tier='system', 'home' excluded) for the Layout Builder list
- feat: `sdk.layouts.clone(id, { name, recordTypeId })` — `recordTypeId` is sent only when provided (clone a system layout into a tenant record type)

## 4.13.123

- feat: `sdk.journeys` — list, get, create, update, archive, stats; `sdk.journeys.types` — list, get, create, update, remove; `sdk.journeys.goals` — list, create, update, remove (generic-object-backed, like `sdk.users.setStatus` wraps `sdk.objects.updateById`) (journeys-plan.md §2/§4, P2)
- feat: `sdk.journeys.members` — list, get, enroll (dryRun), actions (bulk by ids or filter), fix, events — custom `/journeys/:id/members*` routes (journeyMembers is read-only via generic query, writes only through these)
- removed: `sdk.objects.runMarketingProgramNow`, `sdk.objects.listMarketingProgramMembers` — moved to `sdk.journeys` (Programs strip, P2)

## 4.13.122

- feat: `sdk.schedules` — list, get, create, update, remove, setAssignment, clearAssignment, usedBy, listHolidaySets, resolve, isOpen, nextOpen, simulate (journeys-plan.md §5)
- feat: `sdk.schedules.timeOff` — list, listTeam, create, update, remove, isUserAway

## 4.13.116

- feat: `sdk.lineGroups` — list, get, create, update, delete, extensionAvailable, routingTargets, lines, members

## 4.13.106

- feat: `sdk.workflows.tools.list()` / `.call(slug, input)` — REST twin of the MCP `tools/list`/`tools/call` methods for `tool`-type workflows (P5)
- feat: `sdk.workflows.mcpTokens.create({name})` / `.list()` / `.revoke(id)` — mint/list/revoke long-lived `mcp`-scoped bearer tokens (P5 W22)

## 4.13.104

- fix: `sdk.workflows.sessions.get(id)` now calls the generic object GET (`items.get` pattern) instead of a nonexistent `/workflows/sessions/:id` route
- removed: `sdk.workflows.sessions.delete`, `sdk.workflows.getSettings` — dead, no matching api route, no callers anywhere in the codebase (W24)

## 4.13.103

- feat: `sdk.ai.generative.chat` accepts optional `usageContext` (`{ feature?, taskId?, sipCallId?, queueId?, cdrId? }`) — telemetry-only turn attribution for call-analysis callers (transcription sentiment/summary/subject/playbook, AI assist, webchat sentiment, notes summaries, …), never affects the prompt, session, caching, or response (contracts §9)

## 4.13.102

- feat: `sdk.ai.tts.create` / `sdk.ai.tts.stream` accept optional `taskId`, `sipCallId`, `botId` — telemetry-only attribution, never affects caching or output

## 4.13.96

- feat: `sdk.webchat.typingOnTask({ taskId, isTyping })` — agent/bot typing on a task webchat; server resolves engagement
- feat: `sdk.webchat.noteOnTask({ taskId, message })` — staff-only internal system note on a task webchat; not sent to the visitor
- feat: `sdk.taskRouter.task.note({ taskId, message })` — staff-only internal note on any task channel (webchat/SMS/voice/email timeline)
- feat: `sdk.taskRouter.ccBots.clone`, `bulkPaused`, `listGroups`/`createGroup`/`getGroup`/`updateGroup`/`deleteGroup`
- feat: `sdk.taskRouter.ccBots.update` accepts additionalDetails, media model, voiceId, profilePhoto, channels, group inherit

## 4.13.95

- feat: `sdk.webchat.sendOnTask({ taskId, message, media, card })` — agent send on a task; server resolves widget (no UOQL of `webchatConversations`)
- feat: `sdk.taskRouter.task.unassign({ taskId })` — assigned|connected → pending (bot drain; not park)
- feat: `sdk.reporting.agents.summary|timesheet|export` accept `agentKind: 'human'|'bot'|'all'` (default human-only on the server)
- feat: `sdk.ai.assist.listSuggestions|suggestionStats` accept `actorKind: 'human'|'bot'|'all'`

## 4.13.82

- feat: `sdk.reporting.agents.timesheet()` response gains `agents` — one additive-sum row per agent (`{ userId, timezone, daysWorked, loggedInSec, paidAwaySec, unpaidAwaySec, netPaidSec }`) alongside the existing flat `rows`
- feat: `sdk.reporting.agents.export({ view: 'timesheet', totals: true })` — CSV with one row per agent instead of the flat per-day rows

## 4.13.75

- feat: `sdk.cobrowse.getRecording({ source, widgetId, hostId, sid })` (`GET /webchat/widgets/:id/conversations/:engagementSessionId/cobrowse/:sid/recording`) — combined `recording.ndjson` (HTTP only)

## 4.13.74

- feat: `sdk.cobrowse.request` / `end` / `getActive` (webchat agent nested routes) and `sdk.cobrowse.visitor.accept` / `deny` / `end` (session JWT). No `getRecording` yet.

## 4.13.76

- feat: playbook QA — `submitQaReview`, `getQaReview`, `getSession({ includeQa })`, `listQaDisagreements`, `getQaAgreeRate`, `suggestGoalDefinition`, `resolveGoalSuggestion`; `visibility` on goal create/update
- feat: cobrowse — `sdk.cobrowse` request/end/getActive/getRecording + visitor accept/deny/end

## 4.13.63

- feat: KB article version history. `sdk.knowledgeBase.listArticleVersions({ id })` (`GET /knowledgeBase/articles/:id/versions`), `getArticleVersion({ id, versionId })` (`GET /knowledgeBase/articles/:id/versions/:versionId`), and `restoreArticleVersion({ id, versionId })` (`POST /knowledgeBase/articles/:id/versions/:versionId/restore`, snapshots current content then reprocesses if published)

## 4.13.62

- feat: `sdk.taskRouter.participants.control` accepts optional `queueId` — cross-queue give/take control chain (creates a new task in the target queue and makes the helper its owner); when omitted and the helper has access to more than one queue, server responds 409 `{ needsQueue: true, queues }`

## 4.13.61

- feat: `sdk.taskRouter.participants.add` accepts `kind: 'external'` with `phoneNumber` | `peopleId` | `companyId` (+ optional `displayName`) — dial an external caller onto a task's live voice bridge
- feat: `sdk.fax.send` accepts optional `taskId` — server stamps the outbound fax to the task and resolves the from-number chain

## 4.13.60

- feat: `sdk.taskRouter.task.typing({ taskId, channel, isTyping })` (`POST /taskRouter/tasks/:id/typing`) — broadcast a typing indicator to the task's other participants (owner + joined helpers) on a channel (`sms` | `email` | `webchat` | `team`)

## 4.13.58

- feat: `sdk.taskRouter.worker.search({ queueId, q, skills, limit })` (`GET /taskRouter/workers/search`) — find workers scoped to a queue with name/email/extension text search and skill-match flagging (status, capacity, queues, skills per row)

## 4.13.57

- feat: `sdk.knowledgeBase.search({ visibility: 'public' })` restricts results to public articles; each result `source` now carries `isPublic`, `knowledgeBaseId`, `knowledgeBaseName`
- feat: Assist payloads (`sdk.ai.assist.evaluate` / `getLast`) add `coach`, `citations[{sourceId,title,visibility,knowledgeBaseId}]`, `guardResult`, `visibilityMode`
- feat: `sdk.ai.assist.listSuggestions({ queueId, limit })` and `suggestionStats({ queueId })` (`GET /ai/assist/suggestions`, `/stats`)

## 4.13.56

- feat: `sdk.taskRouter.offer.accept({ offerId })` (`PUT /taskRouter/offers/accept`) and `sdk.taskRouter.offer.decline({ offerId })` (`PUT /taskRouter/offers/decline`) — accept/decline a direct offer (transfer/invite/help)

## 4.13.55

- feat: `sdk.taskRouter.task.transfer({ taskId, target: { queueId, workerId }, note })` — target is now a nested object; every transfer creates a new task in the target queue (`{ taskId, newTaskId }`)
- removed: `sdk.taskRouter.task.transferComplete` / `transferCancel` — chain-everywhere transfer replaces the attended consult flow

## 4.13.54

- feat: `sdk.taskRouter.task.hold({ held })` / `sdk.taskRouter.task.unpark()`; `isRoutable` helper

## 4.13.53

- feat: `sdk.taskRouter.task.transfer` mode/note options (superseded in 4.13.55)

## 4.13.52

- fix: `new UnboundSDK({ baseURL })` is now honored (constructor previously dropped it, so Node callers fell back to `API_BASE_URL`/`api.unbound.cx`)
- fix: request query strings drop `undefined`/`null` values instead of sending `limit=undefined` (broke `sdk.ai.battleCards.listPacks({})` with a 500)

## 4.13.51

- feat: `sdk.objects.listParticipants(recordId)` — engagement roster (`GET /object/:id/participants`)
- feat: `sdk.taskRouter.task.create({ source })` — pass engagement `source` when `createEngagement` is true (portal tickets: `'portal'`)

## 4.13.50

- feat: `sdk.ai.assist.listQueueKnowledgeBases` / `setQueueKnowledgeBases` / `listQueueObjects` / `setQueueObjects` — per-queue Assist KB + CRM object allow-list
- fix: `sdk.ai.assist.evaluate` utterances is optional (live STT can pass `taskId` only)

## 4.13.49

- feat: `sdk.taskRouter.task.channelState({ taskId })` — read a task's live channel mix (`GET /taskRouter/tasks/:id/channelState`): `{hasOpenText, webchatLive, callLive, canPark}`, used to show/hide Park and webchat "End chat" without polling

## 4.13.48

- feat: `sdk.taskRouter.cc.unlockWorker({ workerId })` — recover a worker stuck out of routing (`POST /taskRouter/cc/workers/:workerId/unlock`)

## 4.13.47

- feat: `sdk.webchat.conversations.end(widgetId, engagementSessionId)` — agent-initiated "End chat" (`POST /webchat/widgets/:widgetId/conversations/:engagementSessionId/end`), ends the webchat session only, task stays live

## 4.13.46

- feat: `sdk.taskRouter.task.markChannelRead({ taskId, channel })` — clear per-channel inbound unread on a CC task (`PUT /taskRouter/tasks/unread/read`). `channel` is `sms` | `webchat` | `email` | `whatsApp` | `rcs` | `all`.

## 4.13.45

- feat: `sdk.portals.revokePeoplePortalSession` / `revokeAllPeoplePortalSessions`; `getPeopleAccess` includes `sessions` (browser, OS, IP)

## 4.13.43

- feat: `sdk.text.conversations.callThread(cdrId)` / `.openCallThread(cdrId)` — "SMS from an active call": check whether the current user may open the UC Chat text channel for a call's (our number, other party) pair, and open/join it (`GET`/`POST /text/call-thread`)

## 4.13.37

- feat: `sdk.ai.battleCards` — pack/card CRUD (`/ai/battleCards/packs`, `/ai/battleCards/cards`) and queue pack assignment (`GET`/`PUT /ai/battleCards/queues/:queueId`)
- feat: `sdk.ai.assist.evaluate` / `getLast` — live assist (`POST /ai/assist/evaluate`, `GET /ai/assist/last/:taskId`)

## 4.13.215

- `scripts.convertToAdvanced()`: turns a simple script into a workflow. One way.

## 4.13.214

- `taskRouter.task.create` sends `direction`. It was dropped before.

## 4.13.213

- `calendar.hasOnCall()`: whether the caller is on an on-call schedule, or is asked for cover now.

## 4.13.212

- On-call: own turns and asking for cover (`calendar`), and requests for cover on a role (`serviceProfiles.onCall`).
- Task participants: the unused `channelId` option is removed.

## 4.13.211

- docs: `sdk.portals.update`/`create` JSDoc documents the new `settings.profile`
  shape (P11.2 — visitor profile field allowlist + company-edit permission)
  and the `companyTicketsMode`/`companyTicketsFilter` 3-way that supersedes
  the `companyTickets` boolean. No new endpoint/method — staff already
  configures both through the existing `settings` object.

## 4.13.22

- feat: `sdk.messaging.sms.send({ ..., relatedId })` — optional task/engagement
  (or other record) id so the sent SMS lands on that record's feed
- feat: `sdk.messaging.sms.getByRelated(relatedId)` — list SMS/MMS tied to a
  record (`GET /messaging/sms/related/:relatedId`), feed read path for the
  contact-center interaction timeline

## 4.13.21

- feat: `sdk.portals.invitePerson(peopleId, { portalId })` / `sdk.portals.resetPersonPassword(peopleId, { portalId })` — staff invite/reset-password for a support/partner portal (`POST /portals/people/:peopleId/invite` / `.../reset-password`), each sending a fresh 30-min single-use set-password link
- feat: `sdk.portals.revokePeopleAccess(peopleId)` — soft-delete a person's portal credential (`DELETE /portals/people/:peopleId/access`)
- feat: `sdk.portals.getPeopleAccess(peopleId)` response gains `status` (`none`|`invited`|`active`|`locked`), `invitedAt`, `lockedUntil`, and `portals` (support/partner portals with a `matches` flag)

## 4.13.20

- fix: `sdk.portals.update` forwards `domain: null` (remove custom domain) and accepts `slug` (set/change the hosted address)

## 4.13.19

- feat: `sdk.portals.listTicketStatuses()` / `sdk.portals.updateTicketStatuses({ statuses })` — per-status customer-facing labels for engagement statuses (`GET`/`PUT /portals/ticket-statuses`)
- feat: `sdk.portals.createPage`/`updatePage` accept `requiresLogin` (boolean) — gate a page behind a signed-in portal session
- feat: `sdk.portals.savePageDraft`/`publishPage` accept `html` (string) alongside `tree` — `html`-type pages (marketing portals only) autosave/publish raw full-document HTML instead of a block tree
- feat: `sdk.portals.getSsoConnection`/`upsertSsoConnection`/`deleteSsoConnection` — per-portal single-sign-on (OIDC) connection CRUD (`GET`/`PUT`/`DELETE /portals/:portalId/sso`)

## 4.13.4

- feat: `sdk.messaging.email.templates.list({ scope })` — `user` (default) / `system` / `all`
- feat: `sdk.messaging.email.templates.reset(id)` — restore a system account template to the platform default

## 4.13.3

- feat: `sdk.storage` account/record settings (`getAccountSettings`, `updateAccountSettings`, `listRecordSettings`, `getRecordSettings`, `updateRecordSettings`, `getRecordGoogleFolder`); upload/`createFolder` accept `objectName`
- feat: `sdk.drive.listDrives`; `resolvePath` accepts `objectName` / `relatedId`

## 4.13.2

- feat: `sdk.phoneNumbers.generateLoa` takes `mode` (`send`|`present`) and optional `signerEmail` / `signerTitle`; returns the signing package (`presentUrl` on present)

## 4.13.0

- feat: `sdk.ai.email` — `generate`, `rewrite`, `subjects`, `altText`
  (`POST /ai/email/{generate,rewrite,subjects,alt-text}`)

## 4.12.0

- feat: `sdk.messaging.email.templates` v2 — `autosave`, `listVersions`,
  `restoreVersion`; `create`/`update`/`list` accept `design`, `appearance`,
  usage flags; `preview` may return `unresolvedTags`
- feat: `sdk.brand.kits` — CRUD, `get`, `setDefault`, URL `extract`
- feat: `sdk.content.blocks` CRUD; `sdk.content.library` list/get/create;
  `sdk.content.stock` unsplash/pexels/giphy search + import

## 4.11.0

- feat: `sdk.messaging.email.templates.preview(id, body)` and `.sendTest(id, to, body?)`

## 4.10.2

- fix: storage/drive PATCH goes over socket/NATS again (revert HTTP forceFetch)

## 4.10.1

- fix: storage/drive PATCH methods use HTTP (`forceFetch`) — socket has no PATCH

## 4.10.0

- feat: `sdk.storage` folder CRUD (`listFolders`, `createFolder`, `updateFolder`,
  `deleteFolder`), `moveFiles`, `updateFileMetadata` → `PATCH /storage/files/:id`
- feat: `listFiles` query `relatedId` / `folderId` / `search` / `page` / `sortBy`
- feat: `sdk.drive` — Google Drive proxy (`status`, list/upload/folder/file,
  `browserToken`)

## 4.8.13

- feat: `sdk.chat` threads, bots, channel-meet create/update/slug/password,
  group default channels; `sendMessage` accepts `tools` / `toolConfig`

## 4.8.12

- feat: `sdk.recents` (`list`, `smsThread`, `stats`, `transcribeVoicemail`)
  — HTTP `/recents`

## 4.8.10

- feat: `sdk.messaging.email.mailboxes.createFolder` / `renameFolder` /
  `deleteFolder` — custom and nested mailbox folders
- feat: `sdk.recents.list` filters (`startDate`, `endDate`, `q`, `direction`,
  `missed`, `hasRecording`, `hasTranscription`) and meeting stats
- feat: `sdk.directory.listContacts` / `addContact` / `removeContact`;
  favorites accept `user`/`queue` plus `channelId`/`numberField`
- feat: `sdk.taskRouter.cc` (`getScope`, `getSnapshot`, `getSessions`) and
  `sdk.taskRouter.metrics.getWindow`
- feat: meet personal-room methods on `sdk.video`; `statusWebhook` on
  `sdk.voice.call`
- fix: HTTP error bodies parse via `json()`/`text()` so API `{ message }`
  is not swallowed as a generic "API Error"

## 4.6.0

- feat: `sdk.objects.listGoogleAdAccounts` / `listGoogleAdCampaigns` /
  `listMetaAdAccounts` / `listMetaAdCampaigns` — ad-catalog pickers
  (`GET /object/ad-catalog/{google|meta}/{accounts|campaigns}`)
- feat: `sdk.externalOAuth.verify(id, { purpose })` — Ads connection
  check; `authorize` accepts `fromConnectionId` to reuse credentials
- feat: `sdk.triggers` — CRUD for object-change triggers (`list`,
  `listObjects`, `get`, `create`, `update`, `delete`/`remove`,
  `setStatus`, `listFires`)
- feat: `skipTriggers` on `objects.create` / `update` / `updateById` /
  `delete` / `deleteById` (query flag; default false so triggers run)
- feat: `schemas/workflows/` — new Zod schema package, sibling of
  `schemas/layouts/`, for the Workflow Builder v2 `ModuleSpec` contract
  (`WORKFLOW-V2-PLAN.md` Phase 2): identity (`type`/`category`/
  `moduleSchemaVersion`), presentation colors, `PortSpec` (`ports[]`,
  `isHidden`/`isMultiple`/`isLocked`/`isConnectionDeletable`), `editWidth`,
  `CapabilitiesSpec` (`deletable`, `hiddenFromPicker`, `dynamicPorts`,
  `spawnsChildItems`, `outputVariables`, `excludedFromVariableExtraction`,
  `dataProducer`, `simulatable`, `customEditor` — replaces the ad hoc
  type-string branches and the separate `DATA_PRODUCER_TYPES` registry),
  `SettingsSchemaSpec` (`namespace`/`defaults`), and a `layout` shape
  (`ModuleSection`/`ModuleRow`/`ModuleColumn`/`EditEntrySpec`) modeled
  against the 29 real files in
  `app1-api/.../constants/workflows/*.js` — not the idealized sketch — since
  the real layout/defaults tree nests under `settings.layout`/
  `settings.<namespace>`, not as top-level siblings
- feat: `Conditional` (`{field, operator?, value}`, `operator` default
  `'equals'`) — accepts the legacy `{field, value}` shorthand used by ~28 of
  29 modules via preprocessing; the one explicit-operator occurrence
  (`sendEmail.js`'s `operator: 'not_empty'`) validates unchanged
- feat: `validateModuleSpec(spec)` → `{valid, errors[]}` — structural
  validity; `capabilities`/`settingsSchema`/`moduleSchemaVersion` are fully
  additive, so every currently-shipping module constant validates
  unmodified with none of them present
- feat: `lintModuleSpec(spec)` → `{valid, errors[]}` — extra authoring
  rules: `category-required`; `boolean-widget-checkbox` (rejects
  `fieldType: 'switch'`, which has no renderer — the confirmed
  `peopleCompanyLink.js` gap); `settings-namespace-match` (every
  `edit[].field`'s `settings.<ns>` root must match the module's declared
  `settingsSchema.namespace` — mechanically catches the live
  `aBRouting.js` field/default mismatch and `update.js`'s
  copy-pasted-and-never-renamed defaults bug class, only once a module has
  opted into `settingsSchema`)
- No execution-side change: module `type`/`category`/`edit[].field` path
  strings are unmodified by this package — see design-schema-first.md §5 /
  design-incremental-risk.md §5 for the preserved execution contract

## 4.5.0

- schemas/layouts: `orderBy` accepts multi-column ordering — a single `{field, direction}` or an ordered array (`OrderByListSpec`). Existing single-object layouts remain valid.

## 4.4.0

- feat: `sdk.layouts.schema.migrateV1toV2(layoutJson, ctx?)` — the real
  v1→v2 document migration (Phase 1 shipped the registry scaffold and a
  join/kanban/actions-derivation first pass; this completes it per
  SPEC-PHASE-5.md §2.1): canonicalizes `object`/`objectName` (drops
  `object`, flags drift); wraps legacy flat single-table sections into
  `tables[]` field-for-field; normalizes table/component joins to canonical
  `JoinSpec` `{childField, parentField}`, leaving non-trivial templates or
  missing/empty FK columns untouched (tagged in `changes[]`, not silently
  guessed); retags `type:"table"` sections that actually hold a kanban
  block to `"table-kanban"` so the kanban config isn't silently dropped by
  validation; promotes qualifying `tables[]` entries (child object, clean
  join, non-empty fields) to `RelatedListSpec`, additive alongside
  `tables[]` — never a replacement — with their `create` action promoted to
  a section-placed `ActionSpec` on the layout's `actions[]`
- feat: `sdk.layouts.schema.migrateToLatest(json, fromVersion, ctx?)`,
  `MIGRATIONS`, `CURRENT_SCHEMA_VERSION` — the versioned migration-runner
  contract from SPEC-PHASE-5.md §2.1 (`migrateLayoutSchema(doc)` stays as
  the documented one-liner, now implemented on top of `migrateToLatest`)
- feat: `RelatedListSpec` is now wired into `SectionSpec` — new
  `relatedLists: RelatedListSpec[]` field on `TableSection`/
  `TableKanbanSection` (additive, defaults `[]`), resolving Phase 1's
  "Open Decision #5" (`relatedList.js`) as additive rather than folding
  `tables[]` away
- fix: every `migrateV1toV2`/`migrateToLatest` step now returns
  `{json, schemaVersion, changes}` (was: the raw migrated doc) — `changes[]`
  is the human-readable log the backfill sweep and migration-preview tool
  (Phase 5 API work) need; this is a breaking change to the previous
  in-progress (unreleased-behavior) return shape, not to any documented 4.3.0
  API
- docs: regenerated `schemas/layouts/SCHEMA.md` for the `relatedLists`
  field addition (`npm run docs:layouts`)

## 4.3.0

- feat: `sdk.layouts.resolve({object, kind, recordId?, recordTypeId?, asUser?})` —
  hot-path read against the new `GET /layouts/resolve` resolution endpoint,
  returns `{ layoutId, schemaVersion, layout, resolution }`
- feat: `sdk.layouts.getVersions(layoutId)`, `sdk.layouts.getForEdit(layoutId)`,
  `sdk.layouts.publish(layoutId, {changeNote?})`,
  `sdk.layouts.rollback(layoutId, version)` — draft/publish/rollback version
  history API
- feat: `sdk.layouts.assignments.{list,create,update,delete}` — new
  `LayoutAssignmentsService`, exposed as `sdk.layouts.assignments.*`, for the
  `layoutAssignments` resolution-matrix CRUD (`objectName`/`kind` wire keys,
  per Phase 2 spec)
- `sdk.layouts.get/create/update/delete/dynamicSelectSearch` unchanged — same
  routes, response shape only additively gains `resolution` server-side

## 4.2.0

- feat: `sdk.layouts.schema.*` — canonical Zod schema package for the layout
  JSON contract (`LayoutDoc`, `CompactLayoutDoc`, `SectionSpec`, `FieldSpec`,
  `FormatSpec`, `JoinSpec`, `SelectDynamicSpec`, `KanbanConfigSpec`, plus two
  new first-class primitives: `RelatedListSpec`, `ActionSpec`)
- feat: `sdk.layouts.schema.validateLayoutDoc(doc, { type? })` and
  `sdk.layouts.schema.migrateLayoutSchema(doc)` — pure, additive
  `schemaVersion:1 → 2` migration registry
- feat: also importable without an SDK instance —
  `import * as layoutSchemas from '@unboundcx/sdk/schemas/layouts'`
- chore: adds `zod` as the package's first real runtime dependency
  (`zod-to-json-schema` is a docs-only devDependency, not published)
- docs: generated schema reference at `schemas/layouts/SCHEMA.md`
  (`npm run docs:layouts` to regenerate)

## 4.0.7

- feat: `updateRoomBot` accepts `recordingAssetStatus` (none|processing|ready_webm|ready_mp4|failed)

# SDK Changelog

## v2.6.0 (LOA Generation & Enhanced Document Management)

### ✨ NEW FEATURES - Automated LOA Generation

**`generateLoa(params)` - NEW METHOD**

- ✅ **NEW**: Automated Letter of Authorization (LOA) generation
- ✅ **Template Processing**: Uses RTF template with variable replacement
- ✅ **PDF Generation**: Creates professional PDF with digital signature
- ✅ **Auto-Upload**: Uploads to Storage API and attaches to porting order
- ✅ **Brand Integration**: Uses brand information and order data automatically

```javascript
// Generate and attach LOA automatically
const result = await sdk.phoneNumbers.generateLoa({
  portingOrderId: "port-123",
  signerName: "John Smith",
  signerTitle: "IT Director",
});

console.log(result);
// {
//   success: true,
//   loaDocumentId: "doc-456",
//   storageId: "file-789",
//   filename: "loa-port-123-1640995200000.pdf",
//   message: "Letter of Authorization generated and attached successfully"
// }
```

**Enhanced `attachPortingDocument(params)`**

- ✅ **Document Replacement**: Auto-replaces existing documents of same type
- ✅ **File Clearing**: Support for `storageId: null` to clear files
- ✅ **Action Tracking**: Returns `action: "created"/"updated"` status

### Technical Features

- **Template Variables**: Supports comprehensive variable replacement
  - **Brand**: `{{BRAND_LOGO}}`, `{{BRAND_NAME}}`
  - **Customer**: `{{NUMBER_PORT_ORDER_ACCOUNT_NAME}}`, `{{NUMBER_PORT_ORDER_STREET_ADDRESS}}`
  - **Address**: `{{NUMBER_PORT_ORDER_CITY}}`, `{{NUMBER_PORT_ORDER_STATE}}`, `{{NUMBER_PORT_ORDER_ZIP_CODE}}`
  - **Service**: `{{NUMBER_PORT_ORDER_CURRENT_CARRIER}}`, `{{NUMBER_PORT_ORDER_BTN}}`, `{{NUMBER_PORT_ORDER_NUMBERS}}`
  - **Signature**: `{{SIGNATURE}}`, `{{PERSON_NAME}}`, `{{PERSON_TITLE}}`, `{{DATE}}`
- **RTF Processing**: Extracts content from RTF templates
- **PDF Styling**: Professional formatting with signature fonts
- **Storage Integration**: Seamless upload and attachment workflow

### Usage Examples

**Complete LOA Workflow:**

```javascript
// 1. Create porting order
const order = await sdk.phoneNumbers.createPortingOrder({
  customerReference: "CUST-123",
  endUser: {
    admin: { entityName: "Acme Corp" },
    location: { streetAddress: "123 Main St" },
  },
});

// 2. Add phone numbers
await sdk.phoneNumbers.checkPortability({
  phoneNumbers: ["+15551234567"],
  portingOrderId: order.id,
});

// 3. Generate LOA automatically
const loa = await sdk.phoneNumbers.generateLoa({
  portingOrderId: order.id,
  signerName: "John Smith",
  signerTitle: "IT Director",
});

// LOA is now generated, uploaded, and attached to order
```

### Benefits

- 🚀 **One-Click Generation**: Complete LOA workflow in single API call
- 📄 **Professional PDFs**: Clean formatting with signature styling
- 🔄 **Auto-Integration**: Seamlessly integrates with existing porting workflow
- 🎨 **Brand Aware**: Uses brand information automatically
- 💾 **Persistent Storage**: Documents stored with 1-year retention

---

## v2.5.0 (Enhanced Phone Number Porting)

### ✨ NEW FEATURES - Two-Phase Validation System

**`checkPortability(params)` Enhanced**

- ✅ **NEW**: `runPortabilityCheck` parameter (boolean, default: false)
- ✅ **ENHANCED**: Two-phase validation system for better performance and UX
- ✅ **ENHANCED**: Internal LRN lookup for instant carrier/compatibility validation
- ✅ **ENHANCED**: Improved compatibility rules for US/Canada vs international numbers

#### Phase 1: Internal Validation (Default)

```javascript
// Fast internal validation using LRN lookup
await sdk.phoneNumbers.checkPortability({
  phoneNumbers: ["+15551234567"],
  portingOrderId: order.id,
  // runPortabilityCheck: false (default)
});
```

**Benefits:**

- 🚀 **Instant Results**: No external API calls
- 🛡️ **Smart Validation**: Checks ownership, duplicates, carrier compatibility
- 📱 **Better UX**: Immediate feedback on number compatibility
- 💰 **Cost Effective**: Reduces external API usage

#### Phase 2: External Validation (Optional)

```javascript
// Run full external portability check when ready
await sdk.phoneNumbers.checkPortability({
  phoneNumbers: ["+15551234567"],
  portingOrderId: order.id,
  runPortabilityCheck: true,
});
```

#### Compatibility Rules Updated

- **US/Canada**: Mobile, landline, local numbers can be grouped; toll-free separate
- **International**: Each number type must be in separate orders
- **Carrier Matching**: All numbers must be from same carrier/SPID

#### Database Fields Enhanced

- `currentProvider`: SPID carrier name from LRN lookup
- `country`: Extracted from phone number format
- `phoneNumberType`: From LRN lookup
- `portabilityStatus`: 'pending' → 'portable'/'not-portable'/'error'

#### Migration Guide

No breaking changes - existing code continues to work. New `runPortabilityCheck` parameter is optional and defaults to `false`.

**Recommended Usage:**

```javascript
// Step 1: Add numbers with internal validation (draft phase)
await sdk.phoneNumbers.checkPortability({
  phoneNumbers: ["+15551234567", "+15559876543"],
  portingOrderId: order.id,
});

// Step 2: Run external validation before submission
await sdk.phoneNumbers.checkPortability({
  phoneNumbers: ["+15551234567", "+15559876543"],
  portingOrderId: order.id,
  runPortabilityCheck: true,
});
```

---

## v2.4.0 (Breaking Changes)

### 🚨 BREAKING CHANGES - Phone Number Porting

**Overview**: Phone number management in porting orders has been completely redesigned for better data integrity and validation.

#### Changed Methods

**`createPortingOrder(params)`**

- ❌ **REMOVED**: `phoneNumbers` parameter
- ❌ **REMOVED**: `phoneNumberBlocks` parameter
- ❌ **REMOVED**: `phoneNumberConfiguration` parameter
- ✅ **KEPT**: `customerReference`, `endUser`, `activationSettings`, `tags`

**`updatePortingOrder(id, params)`**

- ❌ **REMOVED**: `phoneNumbers` parameter
- ❌ **REMOVED**: `phoneNumberBlocks` parameter
- ❌ **REMOVED**: `phoneNumberConfiguration` parameter
- ✅ **KEPT**: `customerReference`, `endUser`, `activationSettings`, `tags`

**`checkPortability(params)`**

- ✅ **NEW**: `portingOrderId` parameter (optional)
- ✅ **ENHANCED**: Now validates number compatibility and saves to orders
- ✅ **ENHANCED**: Prevents duplicate numbers and incompatible number mixing

#### Migration Guide

**Before (v2.3.x):**

```javascript
// Old way - phone numbers in order creation
const order = await sdk.phoneNumbers.createPortingOrder({
  phoneNumbers: ["+15551234567", "+15559876543"],
  customerReference: "CUST-123",
  endUser: { admin: { entityName: "My Company" } },
});
```

**After (v2.4.0):**

```javascript
// Step 1: Create empty order
const order = await sdk.phoneNumbers.createPortingOrder({
  customerReference: "CUST-123",
  endUser: { admin: { entityName: "My Company" } },
});

// Step 2: Add validated phone numbers
await sdk.phoneNumbers.checkPortability({
  phoneNumbers: ["+15551234567", "+15559876543"],
  portingOrderId: order.id,
});

// Step 3: Get complete order with numbers
const completeOrder = await sdk.phoneNumbers.getPortingOrder(order.id);
```

#### New Validations

`checkPortability()` now validates:

- ✅ **Ownership**: Numbers not already owned by account
- ✅ **Availability**: Numbers not in other active porting orders
- ✅ **Compatibility**: Numbers compatible for same order (country, type, SPID, FastPort)

**Compatibility Error Example:**

```javascript
try {
  await sdk.phoneNumbers.checkPortability({
    phoneNumbers: ["+15551234567"], // US local
    portingOrderId: "existing-order-with-uk-numbers",
  });
} catch (error) {
  // Error: "Cannot add these numbers to the existing porting order.
  // Numbers differ in: country. Please create a separate porting order."
}
```

#### Benefits

- 🛡️ **Data Integrity**: Only validated Telnyx data saved
- 🚫 **Prevents Errors**: Blocks incompatible number combinations
- 🔄 **Real-time Counts**: Phone number counts always accurate
- 📱 **Better UX**: Clear error messages guide users

#### Required Frontend Changes

1. **Update Order Creation Flow**: Remove phone numbers from initial creation
2. **Add Validation Step**: Use `checkPortability` with `portingOrderId`
3. **Handle New Errors**: Show compatibility error messages to users
4. **Update Number Management**: Use dedicated flow for adding/removing numbers

---

_For questions or migration support, contact the API team._
