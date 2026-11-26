import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { dashboardContent, initialDashboardActivity, initialDashboardLeads } from '../constants/dashboard';
import type { DashboardActivity } from '../constants/dashboard';
import { demoLeadChannelName, leadFormContent } from '../constants/leads';
import { initialLeadFormConfiguration } from '../constants/lead-form';
import { initialWorkspaceSettings } from '../constants/settings';
import type { Lead } from '../types/lead';
import type { AuditRun } from '../types/audit';
import type { LeadFormConfiguration } from '../types/lead-form';
import type { WorkspaceSettings } from '../types/workspace-settings';
import type { AddLeadValues } from '../features/leads/schemas/add-lead';

interface WorkspacePreviewState {
  leads: Lead[];
  activity: DashboardActivity[];
  leadFormConfiguration: LeadFormConfiguration;
  workspaceSettings: WorkspaceSettings;
  demoAuditRetries: readonly AuditRun[];
  queuedDemoReportIds: readonly string[];
  addDemoLead: (values: AddLeadValues) => void;
  saveLeadFormConfiguration: (values: LeadFormConfiguration) => void;
  saveWorkspaceSettings: (values: WorkspaceSettings) => void;
  queueDemoAuditRetry: (retry: AuditRun) => void;
  queueDemoReportEmail: (auditId: string) => void;
}

const WorkspacePreviewContext = createContext<WorkspacePreviewState | null>(null);

function createDemoLead(values: AddLeadValues, id: string): Lead {
  return { ...values, id, auditStatus: 'not-started', priority: 'not-scored', crmStage: leadFormContent.newStage, reportReady: false, consultationBooked: false, source: leadFormContent.source };
}

export function WorkspacePreviewProvider({ children }: { children: ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>(() => [...initialDashboardLeads]);
  const [activity, setActivity] = useState<DashboardActivity[]>(() => [...initialDashboardActivity]);
  const [leadFormConfiguration, setLeadFormConfiguration] = useState<LeadFormConfiguration>(() => ({ ...initialLeadFormConfiguration }));
  const [workspaceSettings, setWorkspaceSettings] = useState<WorkspaceSettings>(initialWorkspaceSettings);
  const [demoAuditRetries, setDemoAuditRetries] = useState<AuditRun[]>([]);
  const [queuedDemoReportIds, setQueuedDemoReportIds] = useState<string[]>([]);
  const leadChannel = useRef<BroadcastChannel | null>(null);

  function insertDemoLead(lead: Lead) {
    setLeads((previousLeads) => previousLeads.some(({ id }) => id === lead.id) ? previousLeads : [lead, ...previousLeads]);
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

    channel.onmessage = async ({ data }: MessageEvent<{ id?: unknown; values?: unknown }>) => {
      if (typeof data?.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(data.id)) return;
      const { addLeadSchema } = await import('../features/leads/schemas/add-lead');
      if (!isActive) return;
      const parsed = addLeadSchema.safeParse(data.values);
      if (parsed.success) insertDemoLead(createDemoLead(parsed.data, data.id));
    };

    return () => {
      isActive = false;
      leadChannel.current = null;
      channel.close();
    };
  }, []);

  function addDemoLead(values: AddLeadValues) {
    const id = crypto.randomUUID();
    insertDemoLead(createDemoLead(values, id));
    leadChannel.current?.postMessage({ id, values });
  }

  function queueDemoAuditRetry(retry: AuditRun) {
    setDemoAuditRetries((previousRetries) => previousRetries.some(({ id }) => id === retry.id)
      ? previousRetries
      : [retry, ...previousRetries]);
  }

  function queueDemoReportEmail(auditId: string) {
    setQueuedDemoReportIds((previousIds) => previousIds.includes(auditId) ? previousIds : [...previousIds, auditId]);
  }

  return (
    <WorkspacePreviewContext.Provider value={{ leads, activity, leadFormConfiguration, workspaceSettings, demoAuditRetries, queuedDemoReportIds, addDemoLead, saveLeadFormConfiguration: setLeadFormConfiguration, saveWorkspaceSettings: setWorkspaceSettings, queueDemoAuditRetry, queueDemoReportEmail }}>
      {children}
    </WorkspacePreviewContext.Provider>
  );
}

export function useWorkspacePreview() {
  const workspace = useContext(WorkspacePreviewContext);
  if (!workspace) throw new Error('Workspace preview must be rendered inside its provider.');
  return workspace;
}
