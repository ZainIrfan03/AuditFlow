import { demoReportStates } from '../constants/report-fixtures.ts';
import type { ReportChanges, ReportState } from '../types/report';

export function getReportState(auditId: string, changes: ReportChanges): ReportState | undefined {
  const saved = demoReportStates[auditId];
  if (!saved) return;
  const { status = saved.status, emailStatus = saved.emailStatus } = changes[auditId] ?? {};
  return { generatedAt: saved.generatedAt, status, emailStatus };
}
