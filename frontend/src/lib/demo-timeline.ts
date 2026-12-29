import { crmStageLabels } from '../constants/leads.ts';
import { timelineEvents } from '../constants/lead-timeline.ts';
import type { Appointment } from '../types/appointment';
import type { AuditRun } from '../types/audit';
import type { LeadRecord } from '../types/lead';
import type { ReportState } from '../types/report';
import type { LeadEvent } from '../types/timeline';

interface DemoRecords {
  leads: readonly LeadRecord[];
  auditRuns: readonly AuditRun[];
  reportStates: Readonly<Partial<Record<string, ReportState>>>;
  appointments: readonly Appointment[];
}

export function sortNewestFirst(events: readonly LeadEvent[]) {
  return [...events].sort((first, second) => second.at.localeCompare(first.at));
}

/** Rebuilds the history of the sample records so every entry matches the record it describes. */
export function createDemoTimeline({ leads, auditRuns, reportStates, appointments }: DemoRecords): LeadEvent[] {
  const { movedTo } = timelineEvents;
  const leadEvents = leads.flatMap(({ id, createdAt, source, manualCategory }): LeadEvent[] => [
    ...(manualCategory ? [{ id: `${id}-category`, leadId: id, type: 'lead' as const, title: timelineEvents.categoryChosen, detail: manualCategory, at: createdAt, actor: 'agency' as const }] : []),
    { id: `${id}-created`, leadId: id, type: 'lead', title: timelineEvents.leadCreated, detail: source, at: createdAt, actor: 'system' },
  ]);

  const auditEvents = auditRuns.flatMap((run): LeadEvent[] => {
    const event = { leadId: run.leadId, type: 'audit', actor: 'system' } as const;
    const report = reportStates[run.id];
    const reportEvent = { leadId: run.leadId, type: 'report' } as const;
    const isAccepted = report?.emailStatus === 'accepted';
    return [
      { ...event, id: `${run.id}-queued`, title: timelineEvents.auditQueued, at: run.requestedAt },
      ...(run.finishedAt ? [{ ...event, id: `${run.id}-finished`, title: timelineEvents.auditStatus[run.status], at: run.finishedAt }] : []),
      ...(report ? [{ ...reportEvent, id: `${run.id}-report`, title: timelineEvents.reportGenerated, detail: movedTo(crmStageLabels['audit-completed']), at: report.generatedAt, actor: 'system' as const }] : []),
      ...(report?.approvedAt ? [{ ...reportEvent, id: `${run.id}-approved`, title: timelineEvents.reportApproved, at: report.approvedAt, actor: 'agency' as const }] : []),
      ...(report?.emailedAt ? [{
        id: `${run.id}-email`, leadId: run.leadId, type: 'email' as const, actor: 'system' as const, at: report.emailedAt,
        title: isAccepted ? timelineEvents.emailAccepted : timelineEvents.emailFailed,
        detail: isAccepted ? movedTo(crmStageLabels['report-sent']) : timelineEvents.emailFailedDetail,
      }] : []),
    ];
  });

  const bookingEvents = appointments.flatMap(({ id, leadId, bookedAt, canceledAt }): LeadEvent[] => {
    const isFirstBooking = !appointments.some((other) => other.leadId === leadId && other.bookedAt < bookedAt);
    return [
      { id: `${id}-booked`, leadId, type: 'booking', title: timelineEvents.meetingBooked, detail: isFirstBooking ? movedTo(crmStageLabels['meeting-scheduled']) : undefined, at: bookedAt, actor: 'system' },
      ...(canceledAt ? [{ id: `${id}-canceled`, leadId, type: 'cancellation' as const, title: timelineEvents.meetingCanceled, detail: timelineEvents.followUpDetail, at: canceledAt, actor: 'system' as const }] : []),
    ];
  });

  return sortNewestFirst([...leadEvents, ...auditEvents, ...bookingEvents]);
}
