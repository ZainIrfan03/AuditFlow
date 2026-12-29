import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query';
import type { Query } from '@tanstack/react-query';
import { PageLoading } from '../components/ui/PageLoading';
import { ServiceError } from '../components/ui/ServiceError';
import { queryKeys } from '../constants/api';
import type { AddLeadValues } from '../features/leads/schemas/add-lead';
import { isAuditActive } from '../lib/lead-workflow';
import { toLead, toLeadEvent } from '../lib/live-records';
import { closeLead, deleteLead, readActivities, readAudits, readLeads, readWorkspace, retryAudit, saveLead, saveLeadForm, saveSettings } from '../services/workspace-api';
import type { ApiWorkspace, WorkspaceBranding } from '../types/api';
import type { AuditRun } from '../types/audit';
import type { LeadFormConfiguration } from '../types/lead-form';
import type { WorkspaceSettings } from '../types/workspace-settings';
import { WorkspaceContext } from './workspace-context';

const auditRefreshMilliseconds = 3000;

function notConnected(): never {
  throw new Error('Reports are not connected yet.');
}

export function LiveWorkspaceProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  // Another tab or the public form can add leads, so refresh them when this tab is opened again.
  const [workspaceQuery, leadsQuery, activitiesQuery, auditsQuery] = useQueries({ queries: [
    { queryKey: queryKeys.workspace, queryFn: readWorkspace },
    { queryKey: queryKeys.leads, queryFn: readLeads, refetchOnWindowFocus: 'always' },
    { queryKey: queryKeys.activities, queryFn: () => readActivities(), refetchOnWindowFocus: 'always' },
    {
      queryKey: queryKeys.audits, queryFn: readAudits, refetchOnWindowFocus: 'always',
      refetchInterval: ({ state }: Query<AuditRun[]>) => state.data?.some(isAuditActive) ? auditRefreshMilliseconds : false as const,
    },
  ] });
  const refreshLeads = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.leads }), queryClient.invalidateQueries({ queryKey: queryKeys.activities }),
    queryClient.invalidateQueries({ queryKey: queryKeys.audits }),
  ]);
  const updateWorkspace = (changes: Partial<ApiWorkspace>) =>
    queryClient.setQueryData<ApiWorkspace>(queryKeys.workspace, (workspace) => workspace && { ...workspace, ...changes });

  const leadSaving = useMutation({ mutationFn: ({ values, runAudit, leadId }: { values: AddLeadValues; runAudit: boolean; leadId?: string }) => saveLead(values, runAudit, leadId), onSuccess: refreshLeads });
  const leadClosing = useMutation({ mutationFn: ({ leadId, note }: { leadId: string; note: string }) => closeLead(leadId, note), onSuccess: refreshLeads });
  const leadDeletion = useMutation({ mutationFn: deleteLead, onSuccess: refreshLeads });
  const settingsSaving = useMutation({ mutationFn: saveSettings, onSuccess: (settings) => updateWorkspace({ settings }) });
  const formSaving = useMutation({ mutationFn: saveLeadForm, onSuccess: (leadForm) => updateWorkspace({ leadForm }) });

  const auditRetry = useMutation({ mutationFn: retryAudit, onSuccess: refreshLeads });

  // A finished audit changes the lead's priority and timeline.
  const activeAuditIds = auditsQuery.data?.filter(isAuditActive).map(({ id }) => id).join();
  const previousAuditIds = useRef(activeAuditIds);
  useEffect(() => {
    const hasChanged = previousAuditIds.current !== undefined && previousAuditIds.current !== activeAuditIds;
    previousAuditIds.current = activeAuditIds;
    if (!hasChanged) return;
    void queryClient.invalidateQueries({ queryKey: queryKeys.leads });
    void queryClient.invalidateQueries({ queryKey: queryKeys.activities });
  }, [activeAuditIds, queryClient]);

  const queries = [workspaceQuery, leadsQuery, activitiesQuery, auditsQuery];
  if (!workspaceQuery.data || !leadsQuery.data || !activitiesQuery.data || !auditsQuery.data) {
    const failedQuery = queries.find(({ isError }) => isError);
    return failedQuery
      ? <ServiceError error={failedQuery.error} onRetry={() => queries.forEach((query) => { if (query.isError) void query.refetch(); })} />
      : <PageLoading />;
  }

  const { settings: { agencyName, brandColor, logoDataUrl, ...workspaceSettings }, leadForm: { id: formId, isPublished, ...form } } = workspaceQuery.data;

  const auditRuns = auditsQuery.data;

  return (
    <WorkspaceContext.Provider value={{
      isLive: true,
      leads: leadsQuery.data.map((lead) => toLead(lead, auditRuns)),
      timeline: activitiesQuery.data.map(toLeadEvent),
      leadFormConfiguration: { ...form, agencyName, brandColor, logoDataUrl },
      workspaceSettings,
      publication: { formId, isPublished },
      auditRuns,
      reportChanges: {},
      saveLead: async (values, runAudit = false, leadId) => (await leadSaving.mutateAsync({ values, runAudit, leadId })).id,
      closeLead: async (leadId, note) => { await leadClosing.mutateAsync({ leadId, note }); },
      deleteLead: async (leadId) => { await leadDeletion.mutateAsync(leadId); },
      saveLeadFormConfiguration: async ({ agencyName: _name, brandColor: _color, logoDataUrl: _logo, ...values }: LeadFormConfiguration) => { await formSaving.mutateAsync(values); },
      saveWorkspaceSettings: async (settings: WorkspaceSettings, branding: WorkspaceBranding) => { await settingsSaving.mutateAsync({ ...settings, ...branding }); },
      retryAudit: async ({ id }) => (await auditRetry.mutateAsync(id)).id,
      saveReportSummary: notConnected, regenerateReportSummary: notConnected,
      approveDemoReport: notConnected, queueDemoReportEmail: notConnected, revokeDemoReport: notConnected,
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
}
