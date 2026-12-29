export const auditScopeOptions = [
  { value: 'all', label: 'All three audits' },
  { value: 'technical', label: 'Technical SEO' },
  { value: 'local', label: 'Local SEO' },
  { value: 'optimization', label: 'Website Optimization' },
] as const;

export const auditStatusLabels = { 'not-started': 'Not started', queued: 'Queued', processing: 'Processing', completed: 'Completed', partial: 'Partial', failed: 'Failed' };
export const priorityLabels = { high: 'High', medium: 'Medium', low: 'Low', 'not-scored': 'Not scored' };
export const auditStatusTones = { 'not-started': 'neutral', queued: 'info', processing: 'info', completed: 'success', partial: 'warning', failed: 'danger' } as const;
export const priorityTones = { high: 'warning', medium: 'info', low: 'neutral', 'not-scored': 'neutral' } as const;
export const leadFormContent = {
  title: 'Add New Lead',
  description: 'Save a lead now and fill in the remaining details later.',
  scopeLabel: 'Audit scope',
  saveLabel: 'Save draft',
  cancelLabel: 'Cancel',
  previewNote: 'Demo leads and queued audit runs appear in open CRM tabs and reset on refresh. Scanning and email delivery require a connected backend.',
  errorSummary: 'Please check the highlighted fields.',
  requiredError: 'Enter a business name.',
  emailError: 'Enter a valid email address.',
  urlError: 'Use a full http:// or https:// website URL.',
  mapsUrlError: 'Use a Google Maps or Google Business Profile link.',
  lengthError: 'Please shorten this value.',
  source: 'Manual entry · demo',
  newStage: 'New lead',
  businessLabel: 'Business',
  contactLabel: 'Contact',
  websiteLabel: 'Website',
  emailLabel: 'Email',
  phoneLabel: 'Phone',
  locationLabel: 'Location',
  stageLabel: 'CRM stage',
  statusLabel: 'Audit status',
  priorityLabel: 'Lead priority',
  sourceLabel: 'Source',
  noValue: 'Not provided',
  detailsTitle: 'Lead details',
};

export const leadFormFields = [
  { name: 'businessName', label: 'Business name', placeholder: 'Acme Studio', autoComplete: 'organization', required: true, maxLength: 150, fullWidth: true },
  { name: 'website', label: 'Website URL', placeholder: 'https://example.com', type: 'url', maxLength: 2048, fullWidth: true },
  { name: 'contactName', label: 'Contact name', placeholder: 'Alex Morgan', autoComplete: 'name', maxLength: 100 },
  { name: 'email', label: 'Email address', placeholder: 'alex@example.com', type: 'email', autoComplete: 'email', maxLength: 254 },
  { name: 'phone', label: 'Phone (optional)', placeholder: '+92 300 0000000', type: 'tel', autoComplete: 'tel', maxLength: 40 },
  { name: 'location', label: 'Location (optional)', placeholder: 'City, country', maxLength: 200 },
  { name: 'mapsUrl', label: 'Google Maps / Business Profile URL (optional)', placeholder: 'https://maps.google.com/...', type: 'url', maxLength: 2048, fullWidth: true },
] as const;

export const initialLeadValues = { businessName: '', website: '', contactName: '', email: '', phone: '', location: '', mapsUrl: '', auditScope: 'all' as const };

export const manualLeadContent = {
  route: '/leads/new',
  back: 'Back to leads',
  businessTitle: 'Business details',
  businessDescription: 'Enter the business name and add its website and location if available.',
  contactTitle: 'Contact details',
  contactDescription: 'Add the contact information you have. You can fill in the rest later.',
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
  localSeoHint: 'For Local SEO, adding a business location or Google Maps link helps identify the right listing.',
  businessFields: ['businessName', 'website', 'location', 'mapsUrl'],
  contactFields: ['contactName', 'email', 'phone'],
} as const;

export const demoLeadChannelName = 'auditflow.preview.manual-leads.v1';
