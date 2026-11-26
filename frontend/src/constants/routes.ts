export const auditsRoute = '/audits';
export const auditResultRoute = `${auditsRoute}/:auditId`;
export const reportsRoute = '/reports';
export const reportDetailsSegment = ':auditId';
export const appointmentsRoute = '/appointments';
export const appointmentDetailsSegment = ':appointmentId';
export const settingsRoute = '/settings';
export const calendlySettingsPath = `${settingsRoute}?section=calendly`;
export const leadsRoute = '/leads';

export function leadDetailsPath(leadId: string) {
  return `${leadsRoute}?lead=${encodeURIComponent(leadId)}`;
}

export function auditResultPath(auditId: string) {
  return `${auditsRoute}/${encodeURIComponent(auditId)}`;
}

export function reportDetailsPath(auditId: string) {
  return `${reportsRoute}/${encodeURIComponent(auditId)}`;
}

export function appointmentDetailsPath(appointmentId: string) {
  return `${appointmentsRoute}/${encodeURIComponent(appointmentId)}`;
}

export const notFoundContent = {
  eyebrow: 'AuditFlow',
  title: 'Page not found',
  description: 'This page does not exist. Return to the AuditFlow landing page.',
  backLabel: 'Back to AuditFlow',
};
