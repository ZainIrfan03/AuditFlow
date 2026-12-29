import { activityContent, leadSourceLabels } from '../constants/live-workspace.ts';
import type { ApiActivity, ApiLead } from '../types/api';
import type { AuditRun } from '../types/audit';
import type { Lead } from '../types/lead';
import type { LeadEvent } from '../types/timeline';
import { getLeadWorkflow } from './lead-workflow.ts';

export function toLead({ source, manualCategory, updatedAt, ...lead }: ApiLead, auditRuns: readonly AuditRun[]): Lead {
  const record = {
    ...lead,
    source: leadSourceLabels[source],
    manualCategory: manualCategory ?? undefined,
    closedAt: lead.crmStage === 'closed' ? updatedAt : undefined,
  };
  return { ...record, auditStatus: getLeadWorkflow(record, auditRuns, [], {}).audit?.status ?? 'not-started' };
}

function getDetail({ activityType, details }: ApiActivity) {
  if (activityType === 'lead_created') return details.source && leadSourceLabels[details.source];
  if (activityType === 'lead_edited') return `${activityContent.updated} ${details.fields?.map((field) => activityContent.leadFields[field] ?? field).join(', ')}`;
  return details.note || details.category || undefined;
}

export function toLeadEvent(activity: ApiActivity): LeadEvent {
  return {
    id: activity.id, leadId: activity.leadId, title: activity.description, detail: getDetail(activity),
    type: activity.activityType.startsWith('audit_') ? 'audit' : activity.activityType === 'lead_closed' ? 'closed' : 'lead', at: activity.createdAt, actor: activity.actor,
  };
}
