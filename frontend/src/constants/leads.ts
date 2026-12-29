import type { CrmStage } from '../types/lead';

export const auditScopeOptions = [
  { value: 'all', label: 'All three audits' },
  { value: 'technical', label: 'Technical SEO' },
  { value: 'local', label: 'Local SEO' },
  { value: 'optimization', label: 'Website Optimization' },
] as const;

export const auditStatusLabels = { 'not-started': 'Not started', queued: 'Queued', running: 'Running', completed: 'Completed', partial: 'Partial', failed: 'Failed' };
export const auditStatusTones = { 'not-started': 'neutral', queued: 'info', running: 'info', completed: 'success', partial: 'warning', failed: 'danger' } as const;

export const crmStageLabels = {
  'new-lead': 'New Lead', 'audit-completed': 'Audit Completed', 'report-sent': 'Report Sent', 'meeting-scheduled': 'Meeting Scheduled', closed: 'Closed',
} satisfies Record<CrmStage, string>;
export const crmStageTones = { 'new-lead': 'neutral', 'audit-completed': 'info', 'report-sent': 'info', 'meeting-scheduled': 'success', closed: 'neutral' } as const;
export const crmStages = Object.keys(crmStageLabels) as CrmStage[];

export const leadFormContent = {
  title: 'Add New Lead',
  description: 'Name, business, email, and website are required. Local SEO also needs the city.',
  scopeLabel: 'Audit scope',
  saveLabel: 'Save lead',
  cancelLabel: 'Cancel',
  previewNote: 'Demo leads and queued audit runs appear in open CRM tabs and reset on refresh. Scanning and email delivery require a connected backend.',
  errorSummary: 'Please check the highlighted fields.',
  requiredError: 'Enter a business name.',
  contactError: 'Enter the contact’s name.',
  websiteError: 'Enter the business website.',
  emailError: 'Enter a valid email address.',
  urlError: 'Use a full http:// or https:// website URL on the standard port.',
  locationError: 'Enter the city and country, or add a Google Maps link below.',
  mapsUrlError: 'Use a Google Maps or Google Business Profile link.',
  lengthError: 'Please shorten this value.',
  source: 'Manual entry · demo',
  businessLabel: 'Business',
  contactLabel: 'Contact',
  websiteLabel: 'Website',
  emailLabel: 'Email',
  phoneLabel: 'Phone',
  locationLabel: 'Location',
  stageLabel: 'CRM stage',
  statusLabel: 'Audit status',
  priorityLabel: 'Priority score',
  sourceLabel: 'Source',
  noValue: 'Not provided',
  detailsTitle: 'Lead details',
};

export const leadFormFields = [
  { name: 'businessName', label: 'Business name', placeholder: 'Acme Studio', autoComplete: 'organization', required: true, maxLength: 150, fullWidth: true },
  { name: 'website', label: 'Website URL', placeholder: 'https://example.com', type: 'url', required: true, maxLength: 2048, fullWidth: true },
  { name: 'contactName', label: 'Contact name', placeholder: 'Alex Morgan', autoComplete: 'name', required: true, maxLength: 100 },
  { name: 'email', label: 'Email address', placeholder: 'alex@example.com', type: 'email', autoComplete: 'email', required: true, maxLength: 254 },
  { name: 'phone', label: 'Phone (optional)', placeholder: '+92 300 0000000', type: 'tel', autoComplete: 'tel', maxLength: 40 },
  { name: 'location', label: 'City and country (needed for Local SEO)', placeholder: 'City, country', maxLength: 200 },
  { name: 'mapsUrl', label: 'Google Maps / Business Profile URL (optional)', placeholder: 'https://maps.google.com/...', type: 'url', maxLength: 2048, fullWidth: true },
] as const;

export const initialLeadValues = { businessName: '', website: '', contactName: '', email: '', phone: '', location: '', mapsUrl: '', auditScope: 'all' as const };

export const manualLeadContent = {
  route: '/leads/new',
  back: 'Back to leads',
  businessTitle: 'Business details',
  businessDescription: 'Enter the business name, website, and city.',
  contactTitle: 'Contact details',
  contactDescription: 'Reports go to this email address.',
  auditTitle: 'Audit preferences',
  auditDescription: 'Choose which audits this lead should receive when an audit is started.',
  saveSummary: 'When you save',
  readinessDescription: 'Check which requested modules have enough input to queue.',
  saveSummaryDescription: 'The record appears in Leads with the following status.',
  newTabHint: 'Opens in a new tab',
  savedTitle: 'Lead added',
  updatedTitle: 'Lead updated',
  viewLeads: 'View Leads',
  addAnother: 'Add another lead',
  localSeoHint: 'Local SEO needs the city or a Google Maps link to find the right Google listing.',
  businessFields: ['businessName', 'website', 'location', 'mapsUrl'],
  contactFields: ['contactName', 'email', 'phone'],
} as const;

export const demoLeadChannelName = 'auditflow.preview.manual-leads.v2';
