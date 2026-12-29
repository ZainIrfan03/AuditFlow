import type { LeadSource } from '../types/api';
import type { AuditModuleType } from '../types/audit';

/** Local SEO and Website Optimization follow when their checks exist in the backend. */
export const availableAuditModules: readonly AuditModuleType[] = ['technical'];

export const liveWorkspaceContent = {
  signOut: 'Sign out',
  exitDemo: 'Exit demo',
  leadPreviewNote: 'Saving adds this lead to your workspace. Only the Technical SEO audit is available now.',
  pendingEyebrow: 'Coming next',
  pendingDescription: 'This part of your workspace is not connected yet. You can see how it will work in the sample workspace.',
  openSample: 'Open sample workspace',
  emptyLeads: 'No leads yet',
  emptyLeadsDescription: 'Add your first lead, or publish your lead form to collect requests.',
  settingsNote: 'Settings are saved to your workspace.',
  settingsSaved: 'Workspace settings saved.',
  formSaved: 'Lead form saved.',
  formSavedState: 'Saved',
  saveForm: 'Save changes',
  formPreviewNote: 'Preview only. Use the published link to send a request.',
  passwordChanged: 'Password changed. Your other sessions were signed out.',
  passwordNote: 'Changing your password signs out your other sessions.',
  changePassword: 'Change password',
};

export const leadSourceLabels = { manual: 'Manual entry', 'hosted-form': 'Lead form' } satisfies Record<LeadSource, string>;

export const activityContent = {
  leadFields: {
    client_name: 'contact name', business_name: 'business name', client_email: 'email', phone: 'phone', location: 'location',
    website_url: 'website', maps_url: 'Google Maps link', audit_scope: 'audit scope',
  } as Record<string, string>,
  updated: 'Updated',
};

export const publishingContent = {
  published: 'Published',
  notPublished: 'Not published',
  publishedDescription: 'Anyone with this link can send you a request. Each request becomes a new lead.',
  notPublishedDescription: 'Publish the form to get a link and a website embed.',
  publish: 'Publish form',
  unpublish: 'Stop accepting requests',
  linkLabel: 'Form link',
  embedLabel: 'Website embed code',
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'Select the text and copy it.',
  open: 'Open form',
  saveFirst: 'Save your changes to update the published form.',
};

export const liveAuditContent = {
  runDescription: 'Earlier audits are kept. The new audit starts within a few seconds.',
  queueAudit: 'Run audit',
  saveAndRun: 'Save & run audit',
  queuedConfirmation: 'The audit was added to the queue. Follow it on the Audits page.',
  unavailable: 'Only the Technical SEO audit is available now. Set the audit scope to Technical SEO or all audits.',
  unavailableModule: 'This audit is not available yet.',
  comingNext: 'Coming next',
  retry: 'Run audit again',
  retryQueued: 'This run repeats an earlier audit.',
  viewRetry: 'View the new run',
  emptyTitle: 'No audits yet',
  emptyDescription: 'Open a lead and choose Run audit.',
  loading: 'Loading audit results...',
};
