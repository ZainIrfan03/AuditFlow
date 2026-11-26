import { CircleCheck, Clock3, ListChecks, TriangleAlert } from 'lucide-react';
import type { AuditFinding, AuditModuleStatus, AuditRunStatus } from '../types/audit';
import { auditScopeOptions, auditStatusLabels, auditStatusTones } from './leads';

export const auditsContent = {
  title: 'Audits',
  description: 'Track website audits and review verified findings for each business.',
  demoLabel: 'Demo data',
  demoNotice: 'These sample audits illustrate the review workflow. Demo retries are queued in this preview and reset on refresh.',
  tableTitle: 'Audit history',
  searchLabel: 'Search audits',
  searchPlaceholder: 'Business or website',
  statusFilter: 'Status',
  scopeFilter: 'Audit scope',
  allStatuses: 'All statuses',
  allScopes: 'All scopes',
  clearFilters: 'Clear filters',
  businessColumn: 'Business',
  requestedColumn: 'Requested',
  viewResults: 'View results',
  viewRun: 'View run',
  backToAudits: 'Back to audits',
  runDetails: 'Run details',
  resultsTitle: 'Audit results',
  missingRunTitle: 'Audit run unavailable',
  missingRunDescription: 'Open an audit from your history. Demo retries are available until the page is refreshed.',
  actionsColumn: 'Actions',
  resultsLabel: 'Matching audit runs',
  emptyTitle: 'No matching audits',
  emptyDescription: 'Try another search or clear your filters.',
  filtersLabel: 'Filter audit history',
  moduleTabsLabel: 'Audit modules',
  scoreLabel: 'Module score',
  scoreUnavailable: 'Score unavailable',
  checksLabel: 'Checks verified',
  findingsTitle: 'Verified findings',
  noFindings: 'No verified issues in the checked items.',
  awaitingFindings: 'Verified findings will appear here once checks are available.',
  showEvidence: 'Show evidence',
  sourceLabel: 'Checked URL',
  observedLabel: 'Observed value',
  fixLabel: 'Recommended fix',
  viewReport: 'View report',
  reviewReport: 'Review partial report',
  reportReady: 'Sample report ready',
  reportPartial: 'Agency review required',
  reportApproved: 'Partial report approved',
  retry: 'Retry demo audit',
  retryQueued: 'Demo retry queued',
  viewRetry: 'View queued retry',
};

export const auditDateFormatter = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

export const auditModuleLabels = {
  technical: auditScopeOptions[1].label,
  local: auditScopeOptions[2].label,
  optimization: auditScopeOptions[3].label,
};

export const auditRunStatusLabels: Record<AuditModuleStatus, string> = {
  ...auditStatusLabels,
  queued: 'Queued',
  'not-checked': 'Not checked',
};

export const auditRunStatusTones = { ...auditStatusTones, queued: 'neutral', 'not-checked': 'neutral' } as const;
export const auditStatuses = ['queued', 'processing', 'completed', 'partial', 'failed'] as const satisfies readonly AuditRunStatus[];
export const auditStatusOptions = [
  { value: '', label: auditsContent.allStatuses },
  ...auditStatuses.map((status) => ({ value: status, label: auditRunStatusLabels[status] })),
];
export const auditRunScopeOptions = [{ value: '', label: auditsContent.allScopes }, ...auditScopeOptions];

export const auditStatCards = [
  { label: 'Total runs', icon: ListChecks, statuses: auditStatuses, tone: 'neutral' },
  { label: 'In progress', icon: Clock3, statuses: ['queued', 'processing'], tone: 'info' },
  { label: 'Completed', icon: CircleCheck, statuses: ['completed'], tone: 'success' },
  { label: 'Needs attention', icon: TriangleAlert, statuses: ['partial', 'failed'], tone: 'warning' },
] as const;

export const auditSeverityLabels: Record<AuditFinding['severity'], string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};
export const auditSeverityTones = { high: 'danger', medium: 'warning', low: 'neutral' } as const;
