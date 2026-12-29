import { useState } from 'react';
import { demoAppointments } from '../../../constants/appointment-fixtures';
import { useWorkspace } from '../../../contexts/workspace-context';
import type { Lead } from '../../../types/lead';
import { filterLeads, getDashboardSummary } from '../lib/dashboard-summary';

export function useDashboardPreview() {
  const { isLive, leads, timeline, auditRuns, reportChanges, workspaceSettings } = useWorkspace();
  const summary = getDashboardSummary({ leads, auditRuns, reportChanges, appointments: demoAppointments, now: Date.now() });
  const firstName = workspaceSettings.fullName.split(/\s+/)[0];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState<string>();
  const selectedLead = leads.find(({ id }) => id === selectedLeadId);
  const setSelectedLead = (lead: Lead | null) => setSelectedLeadId(lead?.id);

  return { isLive, leads, filteredLeads: filterLeads(leads, searchQuery), summary, timeline, firstName, searchQuery, setSearchQuery, selectedLead, setSelectedLead };
}
