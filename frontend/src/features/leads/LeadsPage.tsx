import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FileSliders, Info, Plus, SlidersHorizontal } from 'lucide-react';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { SelectField } from '../../components/ui/SelectField';
import { Pagination } from '../../components/ui/Pagination';
import { useWorkspacePreview } from '../../contexts/WorkspacePreviewContext';
import { crmContent, crmPageSize, crmPriorityOptions, crmStatCards, crmStatusOptions, crmScopeOptions } from '../../constants/crm';
import { manualLeadContent } from '../../constants/leads';
import { LeadDetailsDrawer } from './components/LeadDetailsDrawer';
import type { Lead } from '../../types/lead';
import { CrmLeadsTable } from './components/CrmLeadsTable';
import { useCrmFilters } from './hooks/useCrmFilters';
import './styles/crm.css';

export function LeadsPage() {
  const workspace = useWorkspacePreview();
  const [search, setSearch] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedLead = workspace.leads.find(({ id }) => id === searchParams.get('lead'));
  const filters = useCrmFilters(workspace.leads, search);
  const stats = { total: workspace.leads.length, new: workspace.leads.filter((lead) => lead.crmStage.toLowerCase() === 'new lead').length, high: workspace.leads.filter((lead) => lead.priority === 'high').length };
  function clearFilters() { setSearch(''); filters.clearFilters(); }
  function selectLead(lead: Lead | null) {
    const nextParams = new URLSearchParams(searchParams);
    if (lead) nextParams.set('lead', lead.id);
    else nextParams.delete('lead');
    setSearchParams(nextParams, { replace: true });
  }

  return <WorkspaceLayout searchQuery={search} onSearchChange={setSearch} activity={workspace.activity} pageTitle={crmContent.title}>
    <div className="crm-page-heading"><div><span>{crmContent.eyebrow}</span><h1>{crmContent.title}<span>{workspace.leads.length}</span></h1><p>{crmContent.description}</p></div><div className="crm-page-actions"><Link className="button crm-secondary-button" to="/leads/setup"><SlidersHorizontal size={16} />{crmContent.setupLabel}</Link><Link className="button button--primary" to={manualLeadContent.route} target="_blank" rel="noopener" aria-describedby="add-lead-new-tab"><Plus size={17} aria-hidden="true" />{crmContent.addLabel}</Link><span className="sr-only" id="add-lead-new-tab">{manualLeadContent.newTabHint}</span></div></div>
    <div className="crm-summary">{crmStatCards.map(({ key, label, description, icon: Icon }) => <article key={key}><span className="crm-stat-icon"><Icon size={19} /></span><div><span>{label}</span><strong>{stats[key]}</strong></div><p>{description}</p></article>)}</div>
    <div className="crm-setup-banner"><span className="crm-setup-icon"><FileSliders size={22} /></span><div><h2>{crmContent.setupTitle}</h2><p>{crmContent.setupDescription}</p></div><Link to="/leads/setup">{crmContent.setupAction}</Link></div>
    <section className="crm-leads-panel" aria-labelledby="crm-directory-heading"><div className="crm-directory-heading"><div><h2 id="crm-directory-heading">{crmContent.recordsTitle}</h2><p>{crmContent.recordsDescription}</p></div>{filters.hasFilters && <button onClick={clearFilters} type="button">{crmContent.clearFilters}</button>}</div><div className="crm-toolbar"><div className="crm-stage-tabs" role="group" aria-label={crmContent.stageNavigation}>{crmContent.stageTabs.map((tab) => <button type="button" aria-pressed={filters.stage === tab.value} className={filters.stage === tab.value ? 'is-active' : ''} key={tab.value} onClick={() => filters.setStage(tab.value)}>{tab.label}</button>)}</div><div className="crm-filter-fields"><SelectField label={crmContent.statusFilter} value={filters.status} onChange={(event) => filters.setStatus(event.target.value)} options={crmStatusOptions} /><SelectField label={crmContent.priorityFilter} value={filters.priority} onChange={(event) => filters.setPriority(event.target.value)} options={crmPriorityOptions} /><SelectField label={crmContent.scopeFilter} value={filters.scope} onChange={(event) => filters.setScope(event.target.value)} options={crmScopeOptions} /></div></div><CrmLeadsTable leads={filters.visibleLeads} onSelectLead={selectLead} onClearFilters={clearFilters} /><div className="crm-table-footer"><p>{crmContent.showing} <strong>{filters.filteredCount ? (filters.page - 1) * crmPageSize + 1 : 0}–{Math.min(filters.page * crmPageSize, filters.filteredCount)}</strong> {crmContent.of} {filters.filteredCount} {crmContent.leadsUnit}</p><Pagination page={filters.page} totalPages={filters.totalPages} onPageChange={filters.setPage} /></div></section>
    <p className="crm-demo-note"><Info size={14} />{crmContent.demoNote}</p>
    {selectedLead && <LeadDetailsDrawer lead={selectedLead} onClose={() => selectLead(null)} />}
  </WorkspaceLayout>;
}
