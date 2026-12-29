import { CirclePlus, CalendarX2, UsersRound } from 'lucide-react';
import { auditScopeOptions, auditStatusLabels, crmStageLabels, crmStages } from './leads';

export const crmContent = {
  title: 'Leads', eyebrow: 'YOUR OPPORTUNITIES',
  description: 'Keep every inquiry organized, from first contact to consultation.',
  setupLabel: 'Lead Form Setup', addLabel: 'Add New Lead',
  recordsTitle: 'Your lead directory', recordsDescription: 'Sorted by priority score, highest first.',
  statusFilter: 'Audit status', scopeFilter: 'Audit scope',
  clearFilters: 'Clear filters', filteredLabel: 'Filtered results',
  contactColumn: 'Contact', stageColumn: 'CRM stage', actionColumn: 'Open lead',
  stageNavigation: 'Filter by CRM stage',
  emptyTitle: 'No leads match these filters', emptyDescription: 'Try a different search or clear your filters to see all leads.',
  demoNote: 'Demo workspace. Changes stay while you navigate and reset on refresh. No audits or emails run from this preview.',
  showing: 'Showing', of: 'of', leadsUnit: 'leads',
  viewLeadLabel: 'View',
  stageTabs: [
    { value: 'all', label: 'All leads' },
    ...crmStages.map((stage) => ({ value: stage, label: crmStageLabels[stage] })),
  ],
};

export const crmStatCards = [
  { key: 'total', label: 'Total leads', description: 'Your workspace directory', icon: UsersRound },
  { key: 'new', label: 'New leads', description: 'Ready for the next step', icon: CirclePlus },
  { key: 'followUp', label: 'Follow-up needed', description: 'Canceled meetings', icon: CalendarX2 },
] as const;

export const crmStatusOptions = [{ value: 'all', label: 'All statuses' }, ...Object.entries(auditStatusLabels).map(([value, label]) => ({ value, label }))];
export const crmPageSize = 6;
export const crmScopeOptions = [{ value: 'all-scopes', label: 'All audit scopes' }, ...auditScopeOptions];
