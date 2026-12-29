import { priorityFactors } from '../constants/lead-priority.ts';
import type { AuditRun } from '../types/audit';
import type { LeadRecord } from '../types/lead';
import { getAuditTotals } from './audit-scoring.ts';

function getLocalPresence(audit?: AuditRun) {
  const listingMatch = audit?.modules.flatMap(({ checks }) => checks).find(({ code }) => code === 'LS-01');
  if (listingMatch?.state === 'passed') return 100;
  return listingMatch?.state === 'failed' ? 0 : 50;
}

export function getLeadPriority(lead: Pick<LeadRecord, 'phone' | 'location'>, finishedAudit?: AuditRun) {
  const { score, coverage } = getAuditTotals(finishedAudit?.modules ?? []);
  const values = {
    opportunity: score == null ? 50 : 100 - score,
    completeness: [lead.phone, lead.location].filter((value) => value.trim()).length * 50,
    localPresence: getLocalPresence(finishedAudit),
    coverage: coverage ?? 0,
  };
  const factors = priorityFactors.map((factor) => ({ ...factor, value: values[factor.key] }));
  return { score: Math.round(factors.reduce((sum, { value, weight }) => sum + value * weight / 100, 0)), factors };
}
