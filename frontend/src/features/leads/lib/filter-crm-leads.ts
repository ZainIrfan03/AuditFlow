import type { Lead } from '../../../types/lead';

export interface CrmFilters { search: string; status: string; scope: string; stage: string }

/** Matching leads, highest priority score first. */
export function filterCrmLeads(leads: readonly Lead[], filters: CrmFilters) {
  const searchTerm = filters.search.trim().toLowerCase();
  return leads.filter((lead) =>
    [lead.businessName, lead.contactName, lead.email, lead.website].some((value) => value.toLowerCase().includes(searchTerm)) &&
    (filters.status === 'all' || lead.auditStatus === filters.status) &&
    (filters.scope === 'all-scopes' || lead.auditScope === filters.scope) &&
    (filters.stage === 'all' || lead.crmStage === filters.stage),
  ).sort((first, second) => second.priority - first.priority);
}
