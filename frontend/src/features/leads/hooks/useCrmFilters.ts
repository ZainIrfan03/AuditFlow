import { useState } from 'react';
import { crmPageSize } from '../../../constants/crm';
import { crmStages } from '../../../constants/leads';
import type { Lead } from '../../../types/lead';
import { filterCrmLeads } from '../lib/filter-crm-leads';

export function useCrmFilters(leads: Lead[], search: string, initialStage: string | null) {
  const [status, setStatus] = useState('all');
  const [scope, setScope] = useState('all-scopes');
  const [stage, setStage] = useState<string>(() => crmStages.find((value) => value === initialStage) ?? 'all');
  const [pageState, setPageState] = useState({ filterKey: '', page: 1 });
  const filterKey = JSON.stringify([search, status, scope, stage]);
  const filteredLeads = filterCrmLeads(leads, { search, status, scope, stage });
  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / crmPageSize));
  const page = pageState.filterKey === filterKey ? Math.min(pageState.page, totalPages) : 1;

  function clearFilters() { setStatus('all'); setScope('all-scopes'); setStage('all'); }

  return {
    status, setStatus, scope, setScope, stage, setStage, page, totalPages,
    setPage: (nextPage: number) => setPageState({ filterKey, page: Math.min(totalPages, Math.max(1, nextPage)) }),
    clearFilters, hasFilters: status !== 'all' || scope !== 'all-scopes' || stage !== 'all' || Boolean(search.trim()),
    filteredCount: filteredLeads.length, visibleLeads: filteredLeads.slice((page - 1) * crmPageSize, page * crmPageSize),
  };
}
