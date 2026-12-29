import { useEffect, useState } from 'react';
import { Info, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { InputField } from '../../components/ui/InputField';
import { SelectField } from '../../components/ui/SelectField';
import { auditRunScopeOptions, auditStatCards, auditStatusOptions, auditsContent } from '../../constants/audits';
import { AuditRunsTable } from './components/AuditRunsTable';
import { useAuditPreview } from './hooks/useAuditPreview';
import './styles/audits.css';

const emptyFilters = { q: '', status: '', scope: '' };

export function AuditsPage() {
  const { isLive, audits } = useAuditPreview();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    q: searchParams.get('q') ?? '',
    status: auditStatusOptions.find(({ value }) => value === searchParams.get('status'))?.value ?? '',
    scope: auditRunScopeOptions.find(({ value }) => value === searchParams.get('scope'))?.value ?? '',
  }));
  const { q: search, status: statusFilter, scope: scopeFilter } = filters;
  const filterQuery = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();
  const currentQuery = searchParams.toString();
  const normalizedSearch = search.trim().toLowerCase();
  const visibleAudits = audits.filter(({ lead, scope, status }) =>
    (!statusFilter || status === statusFilter) &&
    (!scopeFilter || scope === scopeFilter) &&
    [lead.businessName, lead.website].some((value) => value.toLowerCase().includes(normalizedSearch)),
  );
  const hasFilters = Boolean(filterQuery);

  useEffect(() => {
    if (filterQuery !== currentQuery) setSearchParams(filterQuery, { replace: true });
  }, [filterQuery, currentQuery, setSearchParams]);

  function updateFilter(name: keyof typeof emptyFilters, value: string) {
    setFilters((previousFilters) => ({ ...previousFilters, [name]: value }));
  }

  return (
    <WorkspaceLayout pageTitle={auditsContent.title} hideSearch searchQuery={search} onSearchChange={(value) => updateFilter('q', value)}>
      <div className="audits-page">
        <div className="audits-page-heading">
          <div><h1>{auditsContent.title}</h1><p>{auditsContent.description}</p></div>
          {!isLive && <span className="audit-demo-label"><Info size={15} aria-hidden="true" />{auditsContent.demoLabel}</span>}
        </div>

        <dl className="audit-stats">
          {auditStatCards.map(({ label, icon: Icon, statuses, tone }) => (
            <div className="audit-stat" key={label}>
              <div>
                <dt>{label}</dt>
                <dd>{audits.filter(({ status }) => statuses.some((includedStatus) => includedStatus === status)).length}</dd>
              </div>
              <span className={`audit-icon audit-icon--${tone}`}><Icon size={20} aria-hidden="true" /></span>
            </div>
          ))}
        </dl>

        <section className="audit-history" aria-labelledby="audit-history-heading">
          <header className="audit-history-heading">
            <h2 id="audit-history-heading">{auditsContent.tableTitle}</h2>
            {hasFilters && <button className="audit-clear" type="button" onClick={() => setFilters(emptyFilters)}>{auditsContent.clearFilters}</button>}
          </header>
          <div className="audit-filters" role="group" aria-label={auditsContent.filtersLabel}>
            <InputField
              label={auditsContent.searchLabel}
              placeholder={auditsContent.searchPlaceholder}
              icon={Search}
              type="search"
              value={search}
              onChange={(event) => updateFilter('q', event.target.value)}
            />
            <SelectField label={auditsContent.statusFilter} options={auditStatusOptions} value={statusFilter} onChange={(event) => updateFilter('status', event.target.value)} />
            <SelectField label={auditsContent.scopeFilter} options={auditRunScopeOptions} value={scopeFilter} onChange={(event) => updateFilter('scope', event.target.value)} />
          </div>
          <AuditRunsTable hasAudits={audits.length > 0} audits={visibleAudits} historySearch={filterQuery} />
          <div className="audit-history-footer" role="status">{auditsContent.resultsLabel} <strong>{visibleAudits.length}</strong></div>
        </section>
        {!isLive && <p className="audit-demo-note"><Info size={15} aria-hidden="true" />{auditsContent.demoNotice}</p>}
      </div>

    </WorkspaceLayout>
  );
}
