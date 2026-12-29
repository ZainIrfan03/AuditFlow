import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { dashboardContent, initialDashboardActivity, initialDashboardLeads } from '../constants/dashboard';
import type { DashboardActivity } from '../constants/dashboard';
import { demoLeadChannelName, leadFormContent } from '../constants/leads';
import { initialLeadFormConfiguration } from '../constants/lead-form';
import { initialWorkspaceSettings } from '../constants/settings';
import { demoAuditRuns } from '../constants/audit-fixtures';
import { demoAppointments } from '../constants/appointment-fixtures';
import { workflowContent } from '../constants/workspace-workflow';
import { getAuditReadiness } from '../lib/audit-readiness';
import { getLeadWorkflow } from '../lib/lead-workflow';
import { createReportSnapshot } from '../lib/report-snapshot';
import type { Lead } from '../types/lead';
import type { AuditRun } from '../types/audit';
import type { LeadFormConfiguration } from '../types/lead-form';
import type { WorkspaceSettings } from '../types/workspace-settings';
import type { ReportSnapshot } from '../types/report';
import type { AddLeadValues } from '../features/leads/schemas/add-lead';

interface WorkspacePreviewState {
  leads: Lead[];
  activity: DashboardActivity[];
  leadFormConfiguration: LeadFormConfiguration;
  workspaceSettings: WorkspaceSettings;
  auditRuns: readonly AuditRun[];
  queuedDemoReportIds: readonly string[];
  queuedDemoReports: Readonly<Record<string, ReportSnapshot>>;
  addDemoLead: (values: AddLeadValues, shouldQueue?: boolean, draftId?: string) => string;
  saveLeadFormConfiguration: (values: LeadFormConfiguration) => void;
  saveWorkspaceSettings: (values: WorkspaceSettings) => void;
  queueDemoAuditRetry: (retry: AuditRun) => void;
  queueDemoReportEmail: (snapshot: ReportSnapshot) => void;
}

const WorkspacePreviewContext = createContext<WorkspacePreviewState | null>(null);

function createDemoLead(values: AddLeadValues, id: string, isQueued: boolean): Lead {
  return { ...values, id, auditStatus: isQueued ? 'queued' : 'not-started', priority: 'not-scored', crmStage: leadFormContent.newStage, reportReady: false, consultationBooked: false, source: leadFormContent.source };
}

function createLeadAudit(values: AddLeadValues, leadId: string, requestedAt?: string): AuditRun | undefined {
  if (!requestedAt) return;
  const readiness = getAuditReadiness(values);
  if (!readiness.some(({ missing }) => missing === null)) return;
  return {
    id: `${leadId}-audit`, leadId, scope: values.auditScope, status: 'queued', requestedAt,
    modules: readiness.map(({ type, missing }) => ({
      type, status: missing ? 'not-checked' : 'queued', total: 0, checked: 0, findings: [],
      note: missing === 'website' ? workflowContent.needsWebsite : missing === 'location' ? workflowContent.needsLocation : undefined,
    })),
  };
}

export function WorkspacePreviewProvider({ children }: { children: ReactNode }) {
  const [leadRecords, setLeadRecords] = useState<Lead[]>(() => [...initialDashboardLeads]);
  const [activity, setActivity] = useState<DashboardActivity[]>(() => [...initialDashboardActivity]);
  const [leadFormConfiguration, setLeadFormConfiguration] = useState<LeadFormConfiguration>(() => ({ ...initialLeadFormConfiguration }));
  const [workspaceSettings, setWorkspaceSettings] = useState<WorkspaceSettings>(initialWorkspaceSettings);
  const [localAuditRuns, setLocalAuditRuns] = useState<AuditRun[]>([]);
  const [queuedDemoReports, setQueuedDemoReports] = useState<Record<string, ReportSnapshot>>({});
  const leadChannel = useRef<BroadcastChannel | null>(null);
  const auditRuns = useMemo(() => [...localAuditRuns, ...demoAuditRuns].sort(
    (earlierRun, laterRun) => laterRun.requestedAt.localeCompare(earlierRun.requestedAt),
  ), [localAuditRuns]);
  const queuedDemoReportIds = useMemo(() => Object.keys(queuedDemoReports), [queuedDemoReports]);
  const leads = useMemo(() => leadRecords.map((lead) => {
    const journey = getLeadWorkflow(lead, auditRuns, demoAppointments, queuedDemoReportIds);
    return {
      ...lead,
      auditStatus: journey.audit?.status ?? lead.auditStatus,
      priority: journey.qualification.priority,
      crmStage: journey.crmStage,
      reportReady: Boolean(journey.report && !journey.needsReview),
      consultationBooked: Boolean(journey.appointment),
    };
  }), [leadRecords, auditRuns, queuedDemoReportIds]);

  function storeDemoLead(lead: Lead, isDraftUpdate: boolean) {
    setLeadRecords((previousLeads) => {
      const existingLead = previousLeads.find(({ id }) => id === lead.id);
      if (!existingLead) return [lead, ...previousLeads];
      if (!isDraftUpdate || existingLead.auditStatus !== 'not-started') return previousLeads;
      return previousLeads.map((record) => record.id === lead.id ? { ...lead, source: record.source } : record);
    });
    setActivity((previousActivity) => {
      const activityId = `manual-${lead.id}`;
      if (previousActivity.some(({ id }) => id === activityId)) return previousActivity;
      return [{ id: activityId, type: 'lead', title: dashboardContent.newLeadActivity, description: `${lead.businessName} ${dashboardContent.newLeadActivityDescription}`, time: dashboardContent.justNow }, ...previousActivity];
    });
  }

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(demoLeadChannelName);
    leadChannel.current = channel;
    let isActive = true;

    channel.onmessage = async ({ data }: MessageEvent<{ id?: unknown; values?: unknown; requestedAt?: unknown; edit?: unknown }>) => {
      if (typeof data?.id !== 'string' || (!/^[0-9a-f-]{36}$/i.test(data.id) && data.edit !== true)) return;
      const { addLeadSchema } = await import('../features/leads/schemas/add-lead');
      if (!isActive) return;
      const parsed = addLeadSchema.safeParse(data.values);
      if (!parsed.success) return;
      const requestedAt = typeof data.requestedAt === 'string' && Number.isFinite(Date.parse(data.requestedAt)) ? data.requestedAt : undefined;
      const audit = createLeadAudit(parsed.data, data.id, requestedAt);
      storeDemoLead(createDemoLead(parsed.data, data.id, Boolean(audit)), data.edit === true);
      if (audit) queueDemoAuditRetry(audit);
    };

    return () => {
      isActive = false;
      leadChannel.current = null;
      channel.close();
    };
  }, []);

  function addDemoLead(values: AddLeadValues, shouldQueue = false, draftId?: string) {
    const id = draftId ?? crypto.randomUUID();
    const requestedAt = shouldQueue ? new Date().toISOString() : undefined;
    const audit = createLeadAudit(values, id, requestedAt);
    storeDemoLead(createDemoLead(values, id, Boolean(audit)), Boolean(draftId));
    if (audit) queueDemoAuditRetry(audit);
    leadChannel.current?.postMessage({ id, values, requestedAt, edit: Boolean(draftId) });
    return id;
  }

  function queueDemoAuditRetry(retry: AuditRun) {
    setLocalAuditRuns((previousRetries) => previousRetries.some(({ id }) => id === retry.id)
      ? previousRetries
      : [retry, ...previousRetries]);
  }

  function queueDemoReportEmail(snapshot: ReportSnapshot) {
    setQueuedDemoReports((previousReports) => {
      const auditId = snapshot.audit.id;
      if (previousReports[auditId]) return previousReports;
      return { ...previousReports, [auditId]: createReportSnapshot(snapshot.audit, snapshot.branding, snapshot.agencyProfile, snapshot.recordedAt) };
    });
  }

  return (
    <WorkspacePreviewContext.Provider value={{ leads, activity, leadFormConfiguration, workspaceSettings, auditRuns, queuedDemoReportIds, queuedDemoReports, addDemoLead, saveLeadFormConfiguration: setLeadFormConfiguration, saveWorkspaceSettings: setWorkspaceSettings, queueDemoAuditRetry, queueDemoReportEmail }}>
      {children}
    </WorkspacePreviewContext.Provider>
  );
}

export function useWorkspacePreview() {
  const workspace = useContext(WorkspacePreviewContext);
  if (!workspace) throw new Error('Workspace preview must be rendered inside its provider.');
  return workspace;
}
