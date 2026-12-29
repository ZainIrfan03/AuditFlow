import { useState } from 'react';
import { useWorkspacePreview } from '../../../contexts/WorkspacePreviewContext';
import type { Lead } from '../../../types/lead';
import { filterLeads, getDashboardSummary } from '../lib/dashboard-summary';

export function useDashboardPreview() {
  const { leads, activity, workspaceSettings } = useWorkspacePreview();
  const firstName = workspaceSettings.fullName.split(/\s+/)[0];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState<string>();
  const selectedLead = leads.find(({ id }) => id === selectedLeadId);
  const setSelectedLead = (lead: Lead | null) => setSelectedLeadId(lead?.id);

  return { leads, filteredLeads: filterLeads(leads, searchQuery), summary: getDashboardSummary(leads), activity, firstName, searchQuery, setSearchQuery, selectedLead, setSelectedLead };
}
