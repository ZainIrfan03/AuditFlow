import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { dashboardContent, dashboardSettings } from '../../../constants/dashboard';
import { liveWorkspaceContent } from '../../../constants/live-workspace';
import { auditStatusLabels, auditStatusTones, crmStageLabels } from '../../../constants/leads';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import type { Lead } from '../../../types/lead';

interface RecentLeadsProps { isLive: boolean; leads: Lead[]; searchQuery: string; onSelectLead: (lead: Lead) => void }

export function RecentLeads({ isLive, leads, searchQuery, onSelectLead }: RecentLeadsProps) {
  const visibleLeads = searchQuery.trim() ? leads : leads.slice(0, dashboardSettings.recentLeadLimit);

  return (
    <section className="dashboard-panel recent-leads-panel" id="recent-leads" aria-labelledby="recent-leads-heading">
      <div className="dashboard-panel-heading"><div><h2 id="recent-leads-heading">{dashboardContent.recentLeadsTitle}</h2><p>{dashboardContent.recentLeadsDescription}</p></div><Link className="dashboard-text-action" to="/leads">{dashboardContent.viewAllLeads}</Link></div>
      {visibleLeads.length > 0 ? <div className="dashboard-table-container"><table className="dashboard-leads-table"><thead><tr><th scope="col">{dashboardContent.businessColumn}</th><th scope="col">{dashboardContent.stageColumn}</th><th scope="col">{dashboardContent.statusColumn}</th><th scope="col">{dashboardContent.priorityColumn}</th><th scope="col"><span className="sr-only">{dashboardContent.actionColumn}</span></th></tr></thead><tbody>{visibleLeads.map((lead) => <tr key={lead.id}><td><button className="lead-business-button" onClick={() => onSelectLead(lead)}><span className="lead-business-mark" aria-hidden="true">{lead.businessName.slice(0, 1)}</span><span><strong>{lead.businessName}</strong><span>{lead.website ? lead.website.replace(/^https?:\/\//, '').replace(/\/$/, '') : lead.contactName || lead.email}</span></span></button></td><td data-label={dashboardContent.stageColumn}><span className="lead-scope">{crmStageLabels[lead.crmStage]}</span></td><td data-label={dashboardContent.statusColumn}><StatusBadge tone={auditStatusTones[lead.auditStatus]}>{auditStatusLabels[lead.auditStatus]}</StatusBadge></td><td data-label={dashboardContent.priorityColumn}><strong className="lead-priority-score">{lead.priority}</strong></td><td><button className="dashboard-view-lead" type="button" onClick={() => onSelectLead(lead)} aria-label={`${dashboardContent.viewLead}: ${lead.businessName}`}>{dashboardContent.viewLead}</button></td></tr>)}</tbody></table></div> : <div className="dashboard-empty"><SearchX size={28} /><h3>{searchQuery.trim() ? dashboardContent.noResultsTitle : liveWorkspaceContent.emptyLeads}</h3><p>{searchQuery.trim() ? dashboardContent.noResultsDescription : liveWorkspaceContent.emptyLeadsDescription}</p></div>}
      <div className="dashboard-table-footer"><span>{leads.length} {searchQuery.trim() ? dashboardContent.searchResultsLabel : dashboardContent.leadsCountLabel}</span>{!isLive && <span>{dashboardContent.sampleLabel}</span>}</div>
    </section>
  );
}
