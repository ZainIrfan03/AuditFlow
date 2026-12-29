export const apiMessages = {
  unavailable: 'We could not reach the server. Check that the backend is running and try again.',
  retry: 'Try again',
  loadError: 'Your workspace could not be loaded',
};

export const queryKeys = {
  session: ['session'],
  workspace: ['workspace'],
  leads: ['leads'],
  activities: ['activities'],
  audits: ['audits'],
  leadAudits: (leadId: string, runStates: string) => ['lead-audits', leadId, runStates],
  publicForm: (formId: string) => ['public-form', formId],
} as const;
