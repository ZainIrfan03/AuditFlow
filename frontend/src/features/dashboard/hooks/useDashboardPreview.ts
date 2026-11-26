import { useState } from 'react';
import { useWorkspacePreview } from '../../../contexts/WorkspacePreviewContext';
import type { Lead } from '../../../types/lead';
import { filterLeads, getDashboardSummary } from '../lib/dashboard-summary';

export function useDashboardPreview() {
  const { leads, activity, workspaceSettings } = useWorkspacePreview();
  const firstName = workspaceSettings.fullName.split(/\s+/)[0];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);


  return { leads, filteredLeads: filterLeads(leads, searchQuery), summary: getDashboardSummary(leads), activity, firstName, searchQuery, setSearchQuery, selectedLead, setSelectedLead };
}
