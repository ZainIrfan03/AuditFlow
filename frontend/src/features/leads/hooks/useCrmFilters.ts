import { useState } from 'react';
import { crmPageSize } from '../../../constants/crm';
import type { Lead } from '../../../types/lead';
import { filterCrmLeads } from '../lib/filter-crm-leads';

export function useCrmFilters(leads: Lead[], search: string) {
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [scope, setScope] = useState('all-scopes');
  const [stage, setStage] = useState('all');
  const [pageState, setPageState] = useState({ filterKey: '', page: 1 });
  const filterKey = JSON.stringify([search, status, priority, scope, stage]);
  const filteredLeads = filterCrmLeads(leads, { search, status, priority, scope, stage });
  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / crmPageSize));
  const page = pageState.filterKey === filterKey ? Math.min(pageState.page, totalPages) : 1;

  function clearFilters() { setStatus('all'); setPriority('all'); setScope('all-scopes'); setStage('all'); }

  return {
    status, setStatus, priority, setPriority, scope, setScope, stage, setStage, page, totalPages,
    setPage: (nextPage: number) => setPageState({ filterKey, page: Math.min(totalPages, Math.max(1, nextPage)) }),
    clearFilters, hasFilters: status !== 'all' || priority !== 'all' || scope !== 'all-scopes' || stage !== 'all' || Boolean(search.trim()),
    filteredCount: filteredLeads.length, visibleLeads: filteredLeads.slice((page - 1) * crmPageSize, page * crmPageSize),
  };
}
