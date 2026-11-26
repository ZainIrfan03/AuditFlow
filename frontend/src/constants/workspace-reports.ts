import { CircleAlert, FileText, MailCheck, ShieldCheck } from 'lucide-react';
import type { ReportEmailStatus, ReportStatus } from '../types/report';

export const workspaceReportsContent = {
  title: 'Reports',
  description: 'Preview client reports, review partial results, and track email delivery.',
  historyTitle: 'Report history',
  demoLabel: 'Demo data',
  demoNote: 'Reports and delivery states are samples. Queuing an email updates this preview until refresh.',
  business: 'Business',
  scope: 'Audit scope',
  reportStatus: 'Report status',
  emailStatus: 'Email status',
  generated: 'Generated',
  actions: 'Actions',
  search: 'Search reports',
  searchPlaceholder: 'Business or website',
  allReportStatuses: 'All report statuses',
  allEmailStatuses: 'All email statuses',
  clearFilters: 'Clear filters',
  emptyTitle: 'No matching reports',
  emptyDescription: 'Try a different search or clear your filters.',
  matchingReports: 'Matching reports',
  preview: 'Preview',
  review: 'Review',
  back: 'Back to reports',
  sourceAudit: 'View source audit',
  unavailable: 'Report unavailable',
  unavailableDescription: 'Open a report from your report history.',
  reportTitle: 'Website audit report',
  preparedFor: 'Prepared for',
  summaryTitle: 'Executive summary',
  summaryDescription: 'Review the audit findings and recommended next steps below.',
  partialSummary: 'This partial report covers the checks that could be verified. Each module shows the available findings and any gaps.',
  findingCount: 'Verified findings',
  modulesCompleted: 'Modules completed',
  score: 'Score',
  recommendedFix: 'Recommended action',
  noFindings: 'No verified issues in the checked items.',
  deliveryTitle: 'Email delivery',
  contactTitle: 'Agency contact',
  bookConsultation: 'Book a free consultation',
  recipient: 'Recipient',
  noRecipient: 'No email address available',
  retry: 'Retry demo email',
  resend: 'Resend demo email',
  approve: 'Approve and queue demo email',
  queued: 'Demo email queued. This action updates the preview only.',
  failedNote: 'The sample email provider returned a temporary error.',
  reviewNote: 'Delivery is held until the agency approves this partial report.',
  approvedNote: 'Partial report approved for demo delivery.',
};

export const reportStatusLabels = { ready: 'Ready', review: 'Needs review', approved: 'Partial approved' } satisfies Record<ReportStatus, string>;
export const reportStatusTones = { ready: 'success', review: 'warning', approved: 'info' } as const;
export const reportEmailLabels = { pending: 'Pending', sent: 'Sent', failed: 'Failed', held: 'On hold' } satisfies Record<ReportEmailStatus, string>;
export const reportEmailTones = { pending: 'info', sent: 'success', failed: 'danger', held: 'warning' } as const;

export const reportStatusOptions = [
  { value: '', label: workspaceReportsContent.allReportStatuses },
  ...Object.entries(reportStatusLabels).map(([value, label]) => ({ value, label })),
];
export const reportEmailOptions = [
  { value: '', label: workspaceReportsContent.allEmailStatuses },
  ...Object.entries(reportEmailLabels).map(([value, label]) => ({ value, label })),
];

export const reportSummaryCards = [
  { key: 'total', label: 'Total reports', icon: FileText },
  { key: 'sent', label: 'Emails sent', icon: MailCheck },
  { key: 'review', label: 'Needs review', icon: ShieldCheck },
  { key: 'failed', label: 'Failed delivery', icon: CircleAlert },
] as const;
