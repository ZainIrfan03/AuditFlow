import { reportNarrativeContent } from '../constants/report-narrative.ts';
import type { AuditRun } from '../types/audit';
import type { ReportAgencyProfile, ReportBranding, ReportSnapshot } from '../types/report';
import { getAuditTotals } from './audit-scoring.ts';

/** Template narrative, used until the agency edits it. Numbers always come from the saved audit. */
export function createReportSummary(audit: Pick<AuditRun, 'modules' | 'report'>) {
  const findingCount = audit.modules.flatMap(({ findings }) => findings).length;
  const { score } = getAuditTotals(audit.modules);
  return [
    findingCount ? reportNarrativeContent.findings(findingCount) : reportNarrativeContent.noFindings,
    score == null ? '' : reportNarrativeContent.score(score),
    audit.report === 'partial' ? reportNarrativeContent.partial : '',
  ].filter(Boolean).join(' ');
}

export function createReportSnapshot(
  { lead: { businessName, website: prospectWebsite }, ...audit }: ReportSnapshot['audit'],
  { agencyName, brandColor, logoDataUrl }: ReportBranding,
  { contactEmail, phone, website, location, bookingUrl }: ReportAgencyProfile,
  recordedAt: string,
  summary = createReportSummary(audit),
): ReportSnapshot {
  return {
    audit: { ...structuredClone(audit), lead: { businessName, website: prospectWebsite } },
    branding: { agencyName, brandColor, logoDataUrl },
    agencyProfile: { contactEmail, phone, website, location, bookingUrl },
    summary,
    recordedAt,
  };
}
