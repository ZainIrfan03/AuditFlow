export const auditsRoute = '/audits';
export const auditResultRoute = `${auditsRoute}/:auditId`;
export const reportsRoute = '/reports';
export const reportDetailsSegment = ':auditId';
export const appointmentsRoute = '/appointments';
export const appointmentDetailsSegment = ':appointmentId';
export const settingsRoute = '/settings';
export const calendlySettingsPath = `${settingsRoute}?section=calendly`;
export const signInRoute = '/login';
export const registerRoute = '/register';
export const confirmRegistrationRoute = '/register/confirm';
export const resetPasswordRoute = '/reset-password';
export const publicFormRoute = '/request/:formId';
export const leadsRoute = '/leads';
export const dashboardRoute = '/dashboard';
export const demoJourneyRoute = `${dashboardRoute}/demo`;
export const attentionPath = `${dashboardRoute}#needs-attention`;
export const brandingSettingsPath = `${settingsRoute}?section=branding`;
export const sampleReportRoute = '/sample-report/:auditId';

export function sampleReportPath(auditId: string) {
  return `/sample-report/${encodeURIComponent(auditId)}`;
}

export function publicFormPath(formId: string) {
  return `/request/${encodeURIComponent(formId)}`;
}

export function leadDetailsPath(leadId: string) {
  return `${leadsRoute}?lead=${encodeURIComponent(leadId)}`;
}

export function editLeadPath(leadId: string) {
  return `${leadsRoute}/new?edit=${encodeURIComponent(leadId)}`;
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

export const pageTitles = {
  home: 'Turn Leads Into Booked Consultations', contact: 'Contact', register: 'Create Workspace', signIn: 'Sign In', recovery: 'Reset Password',
};

export const notFoundContent = {
  eyebrow: 'AuditFlow',
  title: 'Page not found',
  description: 'This page does not exist. Return to the AuditFlow landing page.',
  backLabel: 'Back to AuditFlow',
};

export function leadStagePath(stage: string) {
  return `${leadsRoute}?stage=${encodeURIComponent(stage)}`;
}
