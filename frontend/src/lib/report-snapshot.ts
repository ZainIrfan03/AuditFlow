import type { ReportAgencyProfile, ReportBranding, ReportSnapshot } from '../types/report';

export function createReportSnapshot(
  { lead: { businessName, website: prospectWebsite }, ...audit }: ReportSnapshot['audit'],
  { agencyName, brandColor, logoDataUrl }: ReportBranding,
  { contactEmail, phone, website, location, bookingUrl }: ReportAgencyProfile,
  recordedAt: string,
): ReportSnapshot {
  return {
    audit: { ...structuredClone(audit), lead: { businessName, website: prospectWebsite } },
    branding: { agencyName, brandColor, logoDataUrl },
    agencyProfile: { contactEmail, phone, website, location, bookingUrl },
    recordedAt,
  };
}
