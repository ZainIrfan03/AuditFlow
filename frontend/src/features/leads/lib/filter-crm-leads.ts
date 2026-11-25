import type { Lead } from '../../../types/lead';

export interface CrmFilters { search: string; status: string; priority: string; scope: string; stage: string }

export function matchesCrmStage(lead: Lead, stage: string) {
  if (stage === 'all') return true;
  if (stage === 'new') return lead.crmStage.toLowerCase() === 'new lead';
  if (stage === 'report') return lead.crmStage === 'Report Ready';
  if (stage === 'meeting') return lead.crmStage === 'Meeting Booked';
  if (stage === 'review') return lead.auditStatus === 'partial' || lead.crmStage === 'Review Needed';
  return false;
}

export function filterCrmLeads(leads: Lead[], filters: CrmFilters) {
  const searchTerm = filters.search.trim().toLowerCase();
  return leads.filter((lead) =>
    [lead.businessName, lead.contactName, lead.email, lead.website].some((value) => value.toLowerCase().includes(searchTerm)) &&
    (filters.status === 'all' || lead.auditStatus === filters.status) &&
    (filters.priority === 'all' || lead.priority === filters.priority) &&
    (filters.scope === 'all-scopes' || lead.auditScope === filters.scope) &&
    matchesCrmStage(lead, filters.stage),
  );
}
