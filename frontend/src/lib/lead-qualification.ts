import type { AuditRun } from '../types/audit';
import type { Lead, LeadPriority } from '../types/lead';

export function qualifyLead(lead: Pick<Lead, 'email'>, audit?: AuditRun) {
  const modules = audit?.modules.filter(({ status, checked }) => checked > 0 && (status === 'completed' || status === 'partial')) ?? [];
  const findings = modules.flatMap((module) => module.findings);
  const highSeverity = findings.filter(({ severity }) => severity === 'high').length;
  const hasEmail = Boolean(lead.email.trim());
  const hasCompleteCoverage = Boolean(audit?.modules.length && audit.modules.every(
    ({ status, checked, total }) => status === 'completed' && total > 0 && checked === total,
  ));
  let priority: LeadPriority = 'not-scored';

  if (highSeverity > 0 || (hasEmail && findings.length >= 3)) priority = 'high';
  else if (findings.length) priority = 'medium';
  else if (hasCompleteCoverage) priority = 'low';

  return { priority, count: findings.length, highSeverity, hasEmail };
}
