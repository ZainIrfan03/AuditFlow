import { useState } from 'react';
import { Info, Search } from 'lucide-react';
import { useOutlet } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { InputField } from '../../components/ui/InputField';
import { SelectField } from '../../components/ui/SelectField';
import { reportEmailOptions, reportStatusOptions, reportSummaryCards, workspaceReportsContent } from '../../constants/workspace-reports';
import { ReportHistoryTable } from './components/ReportHistoryTable';
import { useReportPreview } from './hooks/useReportPreview';
import './styles/workspace-reports.css';

export function ReportsPage() {
  const reportPreview = useReportPreview();
  const reportDetails = useOutlet(reportPreview);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const normalizedQuery = search.trim().toLowerCase();
  const { reports, activity } = reportPreview;
  const visibleReports = reports.filter(({ audit: { lead }, status, emailStatus }) =>
    (!statusFilter || status === statusFilter) &&
    (!emailFilter || emailStatus === emailFilter) &&
    [lead.businessName, lead.website].some((value) => value.toLowerCase().includes(normalizedQuery)),
  );
  const stats = {
    total: reports.length,
    sent: reports.filter(({ emailStatus }) => emailStatus === 'sent').length,
    review: reports.filter(({ status }) => status === 'review').length,
    failed: reports.filter(({ emailStatus }) => emailStatus === 'failed').length,
  };

  function clearFilters() {
    setSearch('');
    setStatusFilter('');
    setEmailFilter('');
  }

  return (
    <WorkspaceLayout pageTitle={workspaceReportsContent.title} activity={activity} hideSearch searchQuery={search} onSearchChange={setSearch}>
      {reportDetails ?? (
        <div className="workspace-reports">
          <header className="reports-heading">
            <div><h1>{workspaceReportsContent.title}</h1><p>{workspaceReportsContent.description}</p></div>
            <span className="report-demo-label"><Info size={15} aria-hidden="true" />{workspaceReportsContent.demoLabel}</span>
          </header>

          <dl className="report-stats">
            {reportSummaryCards.map(({ key, label, icon: Icon }) => (
              <div key={key} className={`report-stat report-stat--${key}`}>
                <div><dt>{label}</dt><dd>{stats[key]}</dd></div>
                <span className="report-icon"><Icon size={20} aria-hidden="true" /></span>
              </div>
            ))}
          </dl>

          <section className="report-history" aria-labelledby="report-history-title">
            <header>
              <h2 id="report-history-title">{workspaceReportsContent.historyTitle}</h2>
              {Boolean(search || statusFilter || emailFilter) && (
                <button className="report-text-link" type="button" onClick={clearFilters}>{workspaceReportsContent.clearFilters}</button>
              )}
            </header>
            <div className="report-filters">
              <InputField label={workspaceReportsContent.search} placeholder={workspaceReportsContent.searchPlaceholder}
                icon={Search} type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
              <SelectField label={workspaceReportsContent.reportStatus} options={reportStatusOptions}
                value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} />
              <SelectField label={workspaceReportsContent.emailStatus} options={reportEmailOptions}
                value={emailFilter} onChange={(event) => setEmailFilter(event.target.value)} />
            </div>
            <ReportHistoryTable reports={visibleReports} />
            <footer role="status">{workspaceReportsContent.matchingReports} <strong>{visibleReports.length}</strong></footer>
          </section>
          <p className="report-note"><Info size={15} aria-hidden="true" />{workspaceReportsContent.demoNote}</p>
        </div>
      )}
    </WorkspaceLayout>
  );
}
