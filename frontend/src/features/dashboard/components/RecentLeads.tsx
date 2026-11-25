import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { dashboardContent, dashboardSettings } from '../../../constants/dashboard';
import { auditScopeOptions, auditStatusLabels, auditStatusTones, priorityLabels, priorityTones } from '../../../constants/leads';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import type { Lead } from '../../../types/lead';

interface RecentLeadsProps { leads: Lead[]; searchQuery: string; onSelectLead: (lead: Lead) => void }

export function RecentLeads({ leads, searchQuery, onSelectLead }: RecentLeadsProps) {
  const visibleLeads = searchQuery.trim() ? leads : leads.slice(0, dashboardSettings.recentLeadLimit);

  return (
    <section className="dashboard-panel recent-leads-panel" id="recent-leads" aria-labelledby="recent-leads-heading">
      <div className="dashboard-panel-heading"><div><h2 id="recent-leads-heading">{dashboardContent.recentLeadsTitle}</h2><p>{dashboardContent.recentLeadsDescription}</p></div><Link className="dashboard-text-action" to="/leads">{dashboardContent.viewAllLeads}</Link></div>
      {visibleLeads.length > 0 ? <div className="dashboard-table-container"><table className="dashboard-leads-table"><thead><tr><th scope="col">{dashboardContent.businessColumn}</th><th scope="col">{dashboardContent.scopeColumn}</th><th scope="col">{dashboardContent.statusColumn}</th><th scope="col">{dashboardContent.priorityColumn}</th><th scope="col"><span className="sr-only">{dashboardContent.actionColumn}</span></th></tr></thead><tbody>{visibleLeads.map((lead) => <tr key={lead.id}><td><button className="lead-business-button" onClick={() => onSelectLead(lead)}><span className="lead-business-mark" aria-hidden="true">{lead.businessName.slice(0, 1)}</span><span><strong>{lead.businessName}</strong><span>{lead.website ? lead.website.replace(/^https?:\/\//, '').replace(/\/$/, '') : lead.contactName || lead.email || lead.crmStage}</span></span></button></td><td data-label={dashboardContent.scopeColumn}><span className="lead-scope">{auditScopeOptions.find((option) => option.value === lead.auditScope)?.label}</span></td><td data-label={dashboardContent.statusColumn}><StatusBadge tone={auditStatusTones[lead.auditStatus]}>{auditStatusLabels[lead.auditStatus]}</StatusBadge></td><td data-label={dashboardContent.priorityColumn}><StatusBadge tone={priorityTones[lead.priority]}>{priorityLabels[lead.priority]}</StatusBadge></td><td><button className="dashboard-view-lead" type="button" onClick={() => onSelectLead(lead)} aria-label={`${dashboardContent.viewLead}: ${lead.businessName}`}>{dashboardContent.viewLead}</button></td></tr>)}</tbody></table></div> : <div className="dashboard-empty"><SearchX size={28} /><h3>{dashboardContent.noResultsTitle}</h3><p>{dashboardContent.noResultsDescription}</p></div>}
      <div className="dashboard-table-footer"><span>{leads.length} {searchQuery.trim() ? dashboardContent.searchResultsLabel : dashboardContent.leadsCountLabel}</span><span>{dashboardContent.sampleLabel}</span></div>
    </section>
  );
}
