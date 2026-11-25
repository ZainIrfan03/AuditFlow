import type { Lead } from '../../../types/lead';

export function getDashboardSummary(leads: Lead[]) {
  return {
    leads: leads.length,
    audits: leads.filter((lead) => lead.auditStatus === 'completed').length,
    reports: leads.filter((lead) => lead.reportReady).length,
    bookings: leads.filter((lead) => lead.consultationBooked).length,
  };
}

export function filterLeads(leads: Lead[], searchQuery: string) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return leads.filter((lead) => [lead.businessName, lead.contactName, lead.email, lead.website].some((value) => value.toLowerCase().includes(normalizedQuery)));
}
