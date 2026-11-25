import { CirclePlus, Flag, UsersRound } from 'lucide-react';
import { auditScopeOptions } from './leads';

export const crmContent = {
  title: 'Leads', eyebrow: 'YOUR OPPORTUNITIES',
  description: 'Keep every inquiry organized, from first contact to consultation.',
  setupLabel: 'Lead Form Setup', addLabel: 'Add New Lead',
  setupTitle: 'Make your next first impression count.',
  setupDescription: 'Customize your branded lead form, choose the audit scope, and preview the prospect experience.',
  setupAction: 'Configure lead form',
  recordsTitle: 'Your lead directory', recordsDescription: 'Verified progress. Clear priorities. One place to follow up.',
  statusFilter: 'Audit status', priorityFilter: 'Priority', scopeFilter: 'Audit scope',
  clearFilters: 'Clear filters', filteredLabel: 'Filtered results',
  contactColumn: 'Contact', stageColumn: 'CRM stage', actionColumn: 'Open lead',
  stageNavigation: 'Filter by CRM stage',
  emptyTitle: 'No leads match these filters', emptyDescription: 'Try a different search or clear your filters to see all leads.',
  demoNote: 'Demo workspace. Changes stay while you navigate and reset on refresh. No audits or emails run from this preview.',
  showing: 'Showing', of: 'of', leadsUnit: 'leads',
  viewLeadLabel: 'View',
  stageTabs: [
    { value: 'all', label: 'All leads' },
    { value: 'new', label: 'New' },
    { value: 'report', label: 'Report ready' },
    { value: 'meeting', label: 'Meeting booked' },
    { value: 'review', label: 'Needs review' },
  ],
};

export const crmStatCards = [
  { key: 'total', label: 'Total leads', description: 'Your workspace directory', icon: UsersRound },
  { key: 'new', label: 'New leads', description: 'Ready for the next step', icon: CirclePlus },
  { key: 'high', label: 'High priority', description: 'Actionable opportunities', icon: Flag },
] as const;

export const crmStatusOptions = [{ value: 'all', label: 'All statuses' }, { value: 'not-started', label: 'Not started' }, { value: 'processing', label: 'Processing' }, { value: 'completed', label: 'Completed' }, { value: 'partial', label: 'Partial' }, { value: 'failed', label: 'Failed' }];
export const crmPriorityOptions = [{ value: 'all', label: 'All priorities' }, { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }, { value: 'not-scored', label: 'Not scored' }];
export const crmPageSize = 6;
export const crmScopeOptions = [{ value: 'all-scopes', label: 'All audit scopes' }, ...auditScopeOptions];
