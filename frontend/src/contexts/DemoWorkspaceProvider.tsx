import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { WorkspaceContext } from './workspace-context';
import { initialDashboardLeads } from '../constants/dashboard';
import { demoLeadChannelName, leadFormContent } from '../constants/leads';
import { initialLeadFormConfiguration } from '../constants/lead-form';
import { initialWorkspaceSettings } from '../constants/settings';
import { demoAuditRuns } from '../constants/audit-fixtures';
import { demoReportStates } from '../constants/report-fixtures';
import { timelineEvents } from '../constants/lead-timeline';
import { demoAppointments } from '../constants/appointment-fixtures';
import { workflowContent } from '../constants/workspace-workflow';
import { getAuditReadiness } from '../lib/audit-readiness';
import { deriveLead, isAuditActive } from '../lib/lead-workflow';
import { createDemoTimeline, sortNewestFirst } from '../lib/demo-timeline';
import { getReportState } from '../lib/report-state';
import type { WorkspaceBranding } from '../types/api';
import type { LeadRecord } from '../types/lead';
import type { AuditRun } from '../types/audit';
import type { LeadFormConfiguration } from '../types/lead-form';
import type { WorkspaceSettings } from '../types/workspace-settings';
import type { ReportChange, ReportChanges, ReportSnapshot, ReportStatus } from '../types/report';
import type { LeadEvent } from '../types/timeline';
import type { AddLeadValues } from '../features/leads/schemas/add-lead';

const contactFields = ['businessName', 'website', 'contactName', 'email', 'phone', 'location', 'mapsUrl', 'auditScope'] as const;

function createEvent(leadId: string, at: string, event: Pick<LeadEvent, 'type' | 'title' | 'detail'>, actor: LeadEvent['actor'] = 'agency'): LeadEvent {
  return { ...event, id: `${leadId}-${event.title}-${at}`, leadId, at, actor };
}

type LeadMessage =
  | { kind: 'save'; id: string; values: unknown; savedAt: string; shouldQueue: boolean; events: LeadEvent[] }
  | { kind: 'close'; id: string; closedAt: string; note: string }
  | { kind: 'delete'; id: string };

function createLeadAudit(values: AddLeadValues, leadId: string, requestedAt?: string): AuditRun | undefined {
  if (!requestedAt) return;
  const readiness = getAuditReadiness(values);
  if (!readiness.some(({ missing }) => missing === null)) return;
  return {
    id: `${leadId}-audit-${Date.parse(requestedAt)}`, leadId, scope: values.auditScope, status: 'queued', requestedAt,
    category: values.manualCategory && { name: values.manualCategory, source: 'manual' },
    modules: readiness.map(({ type, missing }) => ({
      type, status: missing ? 'not-checked' : 'queued', total: 0, checked: 0, checks: [], findings: [],
      note: missing === 'website' ? workflowContent.needsWebsite : missing === 'location' ? workflowContent.needsLocation : undefined,
    })),
  };
}

export function DemoWorkspaceProvider({ children }: { children: ReactNode }) {
  const [leadRecords, setLeadRecords] = useState<LeadRecord[]>(() => [...initialDashboardLeads]);
  const [timeline, setTimeline] = useState<readonly LeadEvent[]>(() => createDemoTimeline({
    leads: initialDashboardLeads, auditRuns: demoAuditRuns, reportStates: demoReportStates, appointments: demoAppointments,
  }));
  const [leadFormConfiguration, setLeadFormConfiguration] = useState<LeadFormConfiguration>(() => ({ ...initialLeadFormConfiguration }));
  const [workspaceSettings, setWorkspaceSettings] = useState<WorkspaceSettings>(initialWorkspaceSettings);
  const [localAuditRuns, setLocalAuditRuns] = useState<AuditRun[]>([]);
  const [reportChanges, setReportChanges] = useState<Record<string, ReportChange>>({});
  const leadChannel = useRef<BroadcastChannel | null>(null);
  const auditRuns = useMemo(() => [...localAuditRuns, ...demoAuditRuns].sort(
    (earlierRun, laterRun) => laterRun.requestedAt.localeCompare(earlierRun.requestedAt),
  ), [localAuditRuns]);
  const leads = useMemo(
    () => leadRecords.map((lead) => deriveLead(lead, auditRuns, demoAppointments, reportChanges)),
    [leadRecords, auditRuns, reportChanges],
  );

  function recordEvents(events: readonly LeadEvent[]) {
    setTimeline((previousEvents) => {
      const knownIds = new Set(previousEvents.map(({ id }) => id));
      return sortNewestFirst([...events.filter(({ id }) => !knownIds.has(id)), ...previousEvents]);
    });
  }

  function storeLead(values: AddLeadValues, id: string, savedAt: string, shouldQueue: boolean) {
    const audit = createLeadAudit(values, id, shouldQueue ? savedAt : undefined);
    setLeadRecords((previousLeads) => previousLeads.some((lead) => lead.id === id)
      ? previousLeads.map((lead) => lead.id === id ? { ...lead, ...values, manualCategory: values.manualCategory } : lead)
      : [{ ...values, id, source: leadFormContent.source, createdAt: savedAt }, ...previousLeads]);
    if (audit) storeAudit(audit);
  }

  function markLeadClosed(id: string, closedAt: string, closeNote: string) {
    setLeadRecords((previousLeads) => previousLeads.map((lead) => lead.id === id && !lead.closedAt ? { ...lead, closedAt, closeNote } : lead));
    recordEvents([createEvent(id, closedAt, { type: 'closed', title: timelineEvents.leadClosed, detail: closeNote || undefined })]);
  }

  function removeLead(id: string) {
    setLeadRecords((previousLeads) => previousLeads.filter((lead) => lead.id !== id));
    setLocalAuditRuns((previousRuns) => previousRuns.filter(({ leadId }) => leadId !== id));
    setTimeline((previousEvents) => previousEvents.filter(({ leadId }) => leadId !== id));
  }

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(demoLeadChannelName);
    leadChannel.current = channel;
    let isActive = true;

    channel.onmessage = async ({ data }: MessageEvent<LeadMessage>) => {
      if (typeof data?.id !== 'string') return;
      if (data.kind === 'delete') return removeLead(data.id);
      if (data.kind === 'close') {
        if (Number.isFinite(Date.parse(data.closedAt)) && typeof data.note === 'string') markLeadClosed(data.id, data.closedAt, data.note);
        return;
      }
      if (data.kind !== 'save') return;
      const { addLeadSchema } = await import('../features/leads/schemas/add-lead');
      const parsed = addLeadSchema.safeParse(data.values);
      if (!isActive || !parsed.success) return;
      if (!Number.isFinite(Date.parse(data.savedAt)) || !Array.isArray(data.events)) return;
      storeLead(parsed.data, data.id, data.savedAt, data.shouldQueue === true);
      recordEvents(data.events);
    };

    return () => {
      isActive = false;
      leadChannel.current = null;
      channel.close();
    };
  }, []);

  function announce(message: LeadMessage) {
    leadChannel.current?.postMessage(message);
  }

  function saveWorkspaceSettings(settings: WorkspaceSettings, branding: WorkspaceBranding) {
    setWorkspaceSettings(settings);
    setLeadFormConfiguration((previousConfiguration) => ({ ...previousConfiguration, ...branding }));
  }

  function saveLead(values: AddLeadValues, shouldQueue = false, leadId?: string) {
    const id = leadId ?? crypto.randomUUID();
    const savedLead = leadRecords.find((lead) => lead.id === id);
    const canQueue = shouldQueue && !auditRuns.some((run) => run.leadId === id && isAuditActive(run));
    const savedAt = new Date().toISOString();
    const events: LeadEvent[] = [];
    if (!savedLead) events.push(createEvent(id, savedAt, { type: 'lead', title: timelineEvents.leadCreated, detail: leadFormContent.source }));
    else if (contactFields.some((field) => savedLead[field] !== values[field])) events.push(createEvent(id, savedAt, { type: 'lead', title: timelineEvents.detailsEdited }));
    if (savedLead && savedLead.manualCategory !== values.manualCategory) {
      events.push(createEvent(id, savedAt, { type: 'lead', title: values.manualCategory ? timelineEvents.categoryChosen : timelineEvents.categoryCleared, detail: values.manualCategory }));
    }
    if (canQueue) events.unshift(createEvent(id, savedAt, { type: 'audit', title: timelineEvents.auditQueued }));
    storeLead(values, id, savedAt, canQueue);
    recordEvents(events);
    announce({ kind: 'save', id, values, savedAt, shouldQueue: canQueue, events });
    return id;
  }

  function closeLead(id: string, note: string) {
    const closedAt = new Date().toISOString();
    markLeadClosed(id, closedAt, note);
    announce({ kind: 'close', id, closedAt, note });
  }

  function deleteLead(id: string) {
    removeLead(id);
    announce({ kind: 'delete', id });
  }

  function storeAudit(audit: AuditRun) {
    setLocalAuditRuns((previousRuns) => previousRuns.some(({ id }) => id === audit.id) ? previousRuns : [audit, ...previousRuns]);
  }

  function retryAudit(failedRun: AuditRun) {
    const activeRun = auditRuns.find((run) => run.leadId === failedRun.leadId && isAuditActive(run));
    if (activeRun) return activeRun.id;
    const retry: AuditRun = {
      id: `${failedRun.id}-retry`, leadId: failedRun.leadId, scope: failedRun.scope, status: 'queued', requestedAt: new Date().toISOString(),
      category: failedRun.category?.source === 'manual' ? failedRun.category : undefined, retryOf: failedRun.id,
      modules: failedRun.modules.map(({ type, total }) => ({ type, total, status: 'queued', checked: 0, checks: [], findings: [] })),
    };
    storeAudit(retry);
    recordEvents([createEvent(retry.leadId, retry.requestedAt, { type: 'audit', title: timelineEvents.auditQueued })]);
    return retry.id;
  }

  function changeReport(auditId: string, allowedStatuses: readonly ReportStatus[], change: ReportChange, event: Pick<LeadEvent, 'type' | 'title' | 'detail'>) {
    const status = getReportState(auditId, reportChanges)?.status;
    const audit = auditRuns.find(({ id }) => id === auditId);
    if (!audit || !status || !allowedStatuses.includes(status)) return;
    setReportChanges((previousChanges) => ({ ...previousChanges, [auditId]: { ...previousChanges[auditId], ...change } }));
    recordEvents([createEvent(audit.leadId, new Date().toISOString(), event)]);
  }

  const saveReportSummary = (auditId: string, summary: string) =>
    changeReport(auditId, ['draft'], { summary }, { type: 'report', title: timelineEvents.summaryEdited });
  const regenerateReportSummary = (auditId: string) =>
    changeReport(auditId, ['draft'], { summary: undefined }, { type: 'report', title: timelineEvents.summaryRegenerated });
  const approveDemoReport = (snapshot: ReportSnapshot) =>
    changeReport(snapshot.audit.id, ['draft'], { status: 'approved', snapshot: structuredClone(snapshot) }, { type: 'report', title: timelineEvents.reportApproved });
  const queueDemoReportEmail = (auditId: string) =>
    changeReport(auditId, ['approved', 'published'], { emailStatus: 'queued' }, { type: 'email', title: timelineEvents.emailQueued });
  const revokeDemoReport = (auditId: string) =>
    changeReport(auditId, ['published'], { status: 'revoked' }, { type: 'report', title: timelineEvents.reportRevoked });

  return (
    <WorkspaceContext.Provider value={{ isLive: false, leads, timeline, leadFormConfiguration, workspaceSettings, auditRuns, reportChanges, saveLead, closeLead, deleteLead, saveLeadFormConfiguration: setLeadFormConfiguration, saveWorkspaceSettings, retryAudit, saveReportSummary, regenerateReportSummary, approveDemoReport, queueDemoReportEmail, revokeDemoReport }}>
      {children}
    </WorkspaceContext.Provider>
  );
}
