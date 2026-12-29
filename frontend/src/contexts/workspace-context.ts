import { createContext, useContext } from 'react';
import type { AddLeadValues } from '../features/leads/schemas/add-lead';
import type { WorkspaceBranding } from '../types/api';
import type { AuditRun } from '../types/audit';
import type { Lead } from '../types/lead';
import type { LeadFormConfiguration } from '../types/lead-form';
import type { ReportChanges, ReportSnapshot } from '../types/report';
import type { LeadEvent } from '../types/timeline';
import type { WorkspaceSettings } from '../types/workspace-settings';

/** Pages use the same state for a signed-in workspace (`isLive`) and for the sample workspace. */
export interface WorkspaceState {
  isLive: boolean;
  leads: Lead[];
  timeline: readonly LeadEvent[];
  leadFormConfiguration: LeadFormConfiguration;
  workspaceSettings: WorkspaceSettings;
  publication?: { formId: string; isPublished: boolean };
  auditRuns: readonly AuditRun[];
  reportChanges: ReportChanges;
  saveLead: (values: AddLeadValues, shouldQueue?: boolean, leadId?: string) => string | Promise<string>;
  closeLead: (leadId: string, note: string) => void | Promise<void>;
  deleteLead: (leadId: string) => void | Promise<void>;
  saveLeadFormConfiguration: (values: LeadFormConfiguration) => void | Promise<void>;
  saveWorkspaceSettings: (settings: WorkspaceSettings, branding: WorkspaceBranding) => void | Promise<void>;
  /** Queues the same audit again and returns the id of the new run. */
  retryAudit: (failedRun: AuditRun) => string | Promise<string>;
  saveReportSummary: (auditId: string, summary: string) => void;
  regenerateReportSummary: (auditId: string) => void;
  approveDemoReport: (snapshot: ReportSnapshot) => void;
  queueDemoReportEmail: (auditId: string) => void;
  revokeDemoReport: (auditId: string) => void;
}

export const WorkspaceContext = createContext<WorkspaceState | null>(null);

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error('Workspace pages must be rendered inside a workspace provider.');
  return workspace;
}
