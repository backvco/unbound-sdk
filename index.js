/* eslint-disable indent */
/* eslint-disable prettier/prettier */

import { BaseSDK, internalRequest } from './base.js';
import { LoginService } from './services/login.js';
import { ObjectsService } from './services/objects.js';
import { MessagingService } from './services/messaging/MessagingService.js';
import { VideoService } from './services/video.js';
import { VoiceService } from './services/voice.js';
import { AIService } from './services/ai.js';
import { LookupService } from './services/lookup.js';
import { LayoutsService } from './services/layouts.js';
import { SubscriptionsService } from './services/subscriptions.js';
import { WorkflowsService } from './services/workflows.js';
import { NotesService } from './services/notes.js';
import { StorageService } from './services/storage.js';
import { BrandingService } from './services/branding.js';
import { BrandService } from './services/brand.js';
import { ContentService } from './services/content.js';
import { VerificationService } from './services/verification.js';
import { PortalsService } from './services/portals.js';
import { PortalClientsService } from './services/portalClients.js';
import { PortalAuthService } from './services/portalAuth.js';
import { DealRegistrationsService } from './services/dealRegistrations.js';
import { DiscountApprovalsService } from './services/discountApprovals.js';
import { SipEndpointsService } from './services/sipEndpoints.js';
import { RingGroupsService } from './services/ringGroups.js';
import { LineGroupsService } from './services/lineGroups.js';
import { ParkingService } from './services/parking.js';
import { CalendarService } from './services/calendar.js';
import { OperatorPanelsService } from './services/operatorPanels.js';
import { SchedulesService } from './services/schedules/SchedulesService.js';
import { JourneysService } from './services/journeys/JourneysService.js';
import { WorkflowTemplatesService } from './services/workflowTemplates/WorkflowTemplatesService.js';
import { EmergencyService } from './services/emergency.js';
import { WebchatService } from './services/webchat.js';
import { CobrowseService } from './services/cobrowse.js';
import { MessageTemplatesService } from './services/messageTemplates.js';
import { ExternalOAuthService } from './services/externalOAuth.js';
import { GoogleCalendarService } from './services/googleCalendar.js';
import { DriveService } from './services/drive.js';
import { EnrollService } from './services/enroll.js';
import { PhoneNumbersService } from './services/phoneNumbers.js';
import { RecordTypesService } from './services/recordTypes.js';
import { ScriptsService } from './services/scripts.js';
import { DispatchService } from './services/dispatch.js';
import { ServiceProfilesService } from './services/serviceProfiles.js';
import { GenerateIdService } from './services/generateId.js';
import { EngagementMetricsService } from './services/engagementMetrics.js';
import { TaskRouterService } from './services/taskRouter.js';
import { SkillsService } from './services/skills.js';
import { KnowledgeBaseService } from './services/knowledgeBase.js';
import { FaxService } from './services/fax.js';
import { FormsService } from './services/forms.js';
import { DocumentsService } from './services/documents.js';
import { EsignService } from './services/esign.js';
import { PermissionsService } from './services/permissions.js';
import { LicensesService } from './services/licenses.js';
import { UsersService } from './services/users.js';
import { TriggersService } from './services/triggers.js';
import { RecentsService } from './services/recents.js';
import { SearchService } from './services/search.js';
import { DirectoryService } from './services/directory.js';
import { ChatService } from './services/chat.js';
import { DeveloperApisService } from './services/developerApis.js';
import { TextService } from './services/text.js';
import { ReportingService } from './services/reporting.js';
import { OAuthService } from './services/oauth.js';
import {
  DataImportService,
  DataExportService,
} from './services/dataImport.js';
import { VoicemailDropsService } from './services/voicemailDrops.js';
import { InternalService } from './services/internal/index.js';
import { simRules } from './lib/simRules.js';

class UnboundSDK extends BaseSDK {
  constructor(options = {}) {
    // Support both object and legacy positional parameters for backwards compatibility
    if (typeof options === 'string') {
      // Legacy positional parameters: (namespace, callId, token, fwRequestId, url, socketStore)
      const namespace = options;
      const callId = arguments[1];
      const token = arguments[2];
      const fwRequestId = arguments[3];
      const url = arguments[4];
      const socketStore = arguments[5];

      super({ namespace, callId, token, fwRequestId });

      // Handle client-side specific parameters
      if (url) {
        this.baseUrl = url;
        this._initializeEnvironment();
      }

      if (socketStore) {
        this.socketStore = socketStore;
      }
    } else {
      // New object-based parameters
      const {
        namespace,
        callId,
        token,
        fwRequestId,
        url,
        socketStore,
        baseURL,
        tokenDelivery,
        autoRefresh,
        onUnauthorized,
        refreshToken,
      } = options;

      // autoRefresh / onUnauthorized / refreshToken must reach BaseSDK or the
      // 401 refresh-and-retry (lib/refreshInterceptor.js) never runs.
      super({
        namespace,
        callId,
        token,
        fwRequestId,
        baseURL,
        tokenDelivery,
        autoRefresh,
        onUnauthorized,
        refreshToken,
      });

      // Handle client-side specific parameters
      if (url) {
        this.baseUrl = url;
        this._initializeEnvironment();
      }

      if (socketStore) {
        this.socketStore = socketStore;
      }
    }

    // Initialize all service modules
    this.login = new LoginService(this);
    this.objects = new ObjectsService(this);
    this.messaging = new MessagingService(this);
    this.video = new VideoService(this);
    this.voice = new VoiceService(this);
    this.ai = new AIService(this);
    this.lookup = new LookupService(this);
    this.layouts = new LayoutsService(this);
    this.subscriptions = new SubscriptionsService(this);
    this.workflows = new WorkflowsService(this);
    this.notes = new NotesService(this);
    this.storage = new StorageService(this);
    this.branding = new BrandingService(this);
    this.brand = new BrandService(this);
    this.content = new ContentService(this);
    this.verification = new VerificationService(this);
    this.portals = new PortalsService(this);
    this.portalClients = new PortalClientsService(this);
    this.portalAuth = new PortalAuthService(this);
    this.dealRegistrations = new DealRegistrationsService(this);
    this.discountApprovals = new DiscountApprovalsService(this);
    this.sipEndpoints = new SipEndpointsService(this);
    this.ringGroups = new RingGroupsService(this);
    this.lineGroups = new LineGroupsService(this);
    this.parking = new ParkingService(this);
    this.calendar = new CalendarService(this);
    this.operatorPanels = new OperatorPanelsService(this);
    this.schedules = new SchedulesService(this);
    this.journeys = new JourneysService(this);
    this.workflowTemplates = new WorkflowTemplatesService(this);
    this.emergency = new EmergencyService(this);
    this.webchat = new WebchatService(this);
    this.cobrowse = new CobrowseService(this);
    this.messageTemplates = new MessageTemplatesService(this);
    this.externalOAuth = new ExternalOAuthService(this);
    this.googleCalendar = new GoogleCalendarService(this);
    this.drive = new DriveService(this);
    this.enroll = new EnrollService(this);
    this.phoneNumbers = new PhoneNumbersService(this);
    this.recordTypes = new RecordTypesService(this);
    this.scripts = new ScriptsService(this);
    this.dispatch = new DispatchService(this);
    this.serviceProfiles = new ServiceProfilesService(this);
    this.generateId = new GenerateIdService(this);
    this.engagementMetrics = new EngagementMetricsService(this);
    this.taskRouter = new TaskRouterService(this);
    this.skills = new SkillsService(this);
    this.text = new TextService(this);
    this.knowledgeBase = new KnowledgeBaseService(this);
    this.fax = new FaxService(this);
    this.forms = new FormsService(this);
    this.documents = new DocumentsService(this);
    this.esign = new EsignService(this);
    this.permissions = new PermissionsService(this);
    this.licenses = new LicensesService(this);
    this.users = new UsersService(this);
    this.reporting = new ReportingService(this);
    this.triggers = new TriggersService(this);
    this.recents = new RecentsService(this);
    this.search = new SearchService(this);
    this.directory = new DirectoryService(this);
    this.oauth = new OAuthService(this);
    this.chat = new ChatService(this);
    this.developerApis = new DeveloperApisService(this);
    this.dataImport = new DataImportService(this);
    this.dataExport = new DataExportService(this);
    this.voicemailDrops = new VoicemailDropsService(this);
    this.internal = new InternalService(this);
    this.simRules = simRules;

    // Add additional services that might be missing
    this._initializeAdditionalServices();
  }

  _initializeAdditionalServices() {
    // Placeholder for additional services that might be discovered
    // This will be populated as we find missing APIs
  }

  // Extension method for plugins (internal SDK, transport plugins, etc.)
  use(plugin) {
    if (typeof plugin === 'function') {
      plugin(this);
    } else if (plugin && typeof plugin.install === 'function') {
      plugin.install(this);
    } else {
      throw new Error('Plugin must be a function or have an install method');
    }
    return this;
  }

  extend(extension) {
    if (typeof extension === 'function') {
      // Extension is a class constructor
      const instance = new extension(this);

      // Merge extension methods/properties into this SDK
      for (const key in instance) {
        if (
          instance.hasOwnProperty(key) &&
          typeof instance[key] !== 'undefined'
        ) {
          this[key] = instance[key];
        }
      }
    } else if (typeof extension === 'object') {
      // Extension is an object with methods
      Object.assign(this, extension);
    } else {
      throw new Error('Extension must be a class constructor or object');
    }
    return this;
  }

  // Transport plugin methods
  addTransport(transport) {
    super.addTransport(transport);
    return this;
  }

  removeTransport(name) {
    super.removeTransport(name);
    return this;
  }

  // Backwards compatibility helper methods
  async buildMasterAuth({ namespace, accountId, userId }) {
    // This method should only be available in Node.js environment
    // and will be added via internal SDK extension
    throw new Error(
      'buildMasterAuth is only available with the internal SDK extension. Please use: sdk.use(InternalExtension)',
    );
  }

  /**
   * Check SDK configuration and API connectivity
   * Calls the /health endpoint to verify SDK setup
   *
   * @returns {Promise<Object>} Health check result with:
   *   - healthy: boolean - If API is reachable
   *   - hasAuthorization: boolean - If auth credentials were received by API
   *   - authType: string|null - Type of auth detected by API ('bearer', 'cookie', or 'bearer+cookie')
   *   - namespace: string - Current namespace
   *   - environment: string - 'node' or 'browser'
   *   - transport: string - Transport method used ('HTTP', 'WebSocket', etc.)
   */
  async status() {
    try {
      const response = await internalRequest(this, '/health', 'GET', {
        returnRawResponse: true,
      });

      // Parse response
      let healthData;
      try {
        if (typeof response.json === 'function') {
          healthData = await response.json();
        } else if (response.body) {
          healthData =
            typeof response.body === 'string'
              ? JSON.parse(response.body)
              : response.body;
        } else {
          healthData = {};
        }
      } catch (e) {
        healthData = {};
      }

      return {
        healthy: response.ok || response.status === 200,
        hasAuthorization: healthData.hasAuthorization || false,
        authType: healthData.authType || null,
        namespace: this.namespace,
        environment: this.environment,
        transport: healthData.transport || 'unknown',
        timestamp: healthData.timestamp,
        url: healthData.url || null,
        statusCode: response.status,
      };
    } catch (error) {
      return {
        healthy: false,
        hasAuthorization: false,
        authType: null,
        namespace: this.namespace,
        environment: this.environment,
        error: error.message,
        statusCode: error.status || null,
      };
    }
  }

  /**
   * Get the client's IP address
   * Always uses fetch transport (never WebSocket or other transports)
   *
   * @returns {Promise<Object>} Response with:
   *   - ip: string - The client's IP address
   */
  async getIp() {
    // Force fetch transport (pass true as forceFetch parameter)
    return await internalRequest(this, '/get-ip', 'GET', {}, true);
  }
}

// Export both the class and a factory function for convenience
export default UnboundSDK;
export { UnboundSDK };

// Factory function for common usage patterns
export function createSDK(options = {}) {
  return new UnboundSDK(options);
}

// Re-export service classes for advanced usage
export { LoginService } from './services/login.js';
export { ObjectsService } from './services/objects.js';
export { MessagingService } from './services/messaging.js';
export { VideoService } from './services/video.js';
export { VoiceService } from './services/voice.js';
export { AIService } from './services/ai.js';
export { PlaybooksService } from './services/ai/playbooks.js';
export { LookupService } from './services/lookup.js';
export { LayoutsService } from './services/layouts.js';
export { SubscriptionsService } from './services/subscriptions.js';
export { WorkflowsService } from './services/workflows.js';
export { NotesService } from './services/notes.js';
export { StorageService } from './services/storage.js';
export { BrandingService, BrandingEmailTemplatesService } from './services/branding.js';
export { BrandService, BrandKitsService } from './services/brand.js';
export {
  ContentService,
  ContentBlocksService,
  ContentLibraryService,
  ContentStockService,
} from './services/content.js';
export { VerificationService } from './services/verification.js';
export { PortalsService } from './services/portals.js';
export { PortalClientsService } from './services/portalClients.js';
export { PortalOnCallService } from './services/portalOnCall.js';
export { PortalAuthService } from './services/portalAuth.js';
export { DealRegistrationsService } from './services/dealRegistrations.js';
export { DiscountApprovalsService } from './services/discountApprovals.js';
export { SipEndpointsService } from './services/sipEndpoints.js';
export { RingGroupsService } from './services/ringGroups.js';
export { LineGroupsService } from './services/lineGroups.js';
export { ParkingService } from './services/parking.js';
export { CalendarService } from './services/calendar.js';
export { SchedulesService } from './services/schedules/SchedulesService.js';
export { TimeOffService } from './services/schedules/TimeOffService.js';
export { JourneysService } from './services/journeys/JourneysService.js';
export { JourneyMembersService } from './services/journeys/JourneyMembersService.js';
export { JourneyDraftService } from './services/journeys/JourneysService.js';
export { JourneyWorklistService } from './services/journeys/JourneyWorklistService.js';
export { WorkflowTemplatesService } from './services/workflowTemplates/WorkflowTemplatesService.js';
export { EmergencyService } from './services/emergency.js';
export { WebchatService, WebchatWidgetsService } from './services/webchat.js';
export { CobrowseService, CobrowseVisitorService } from './services/cobrowse.js';
export {
  MessageTemplatesService,
  MessageTemplateVersionsService,
} from './services/messageTemplates.js';
export { WebchatVisitorService } from './services/webchat/VisitorService.js';
export { ExternalOAuthService } from './services/externalOAuth.js';
export { GoogleCalendarService } from './services/googleCalendar.js';
export { DriveService } from './services/drive.js';
export { EnrollService } from './services/enroll.js';
export {
  PhoneNumbersService,
  PhoneNumberCarrierService,
} from './services/phoneNumbers.js';
export {
  RecordTypesService,
  UserRecordTypeDefaultsService,
} from './services/recordTypes.js';
export { ScriptsService } from './services/scripts.js';
export { DispatchService } from './services/dispatch.js';
export { ServiceProfilesService } from './services/serviceProfiles.js';
export { GenerateIdService } from './services/generateId.js';
export { EngagementMetricsService } from './services/engagementMetrics.js';
export { TaskRouterService } from './services/taskRouter.js';
export { WorkerService } from './services/taskRouter/WorkerService.js';
export { KnowledgeBaseService } from './services/knowledgeBase.js';
export { FaxService } from './services/fax.js';
export { FormsService } from './services/forms.js';
export { EsignService, EsignPublicService } from './services/esign.js';
export { PermissionsService } from './services/permissions.js';
export { LicensesService } from './services/licenses.js';
export { UsersService } from './services/users.js';
export { ReportingService } from './services/reporting.js';
export { RecentsService } from './services/recents.js';
export { SearchService } from './services/search.js';
export { DirectoryService } from './services/directory.js';
export { OAuthService } from './services/oauth.js';
export { ChatService } from './services/chat.js';
export { DeveloperApisService } from './services/developerApis.js';
export {
  DataImportService,
  DataExportService,
} from './services/dataImport.js';
export {
  VoicemailDropsService,
  VoicemailDropTypesService,
} from './services/voicemailDrops.js';
export { BaseSDK } from './base.js';
export { layoutJourney, MAX_LANES as JOURNEY_LAYOUT_MAX_LANES } from './lib/journeyLayout.js';
export { InternalService } from './services/internal/index.js';
export { InternalSimService } from './services/internal/SimService.js';
export {
  simRules,
  SIM_NUMBER_RE,
  SIM_EMAIL_DOMAIN,
  isSimNumber,
  isSimEmail,
  simModeKey,
} from './lib/simRules.js';
export { buildMcpConnectSnippets } from './lib/mcpConnectSnippets.js';
