import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { reportDetailsPath, reportsRoute } from '../../constants/routes';
import { workspaceReportsContent } from '../../constants/workspace-reports';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ClientReportPreview } from './components/ClientReportPreview';
import { useReportPreview } from './hooks/useReportPreview';
import './styles/workspace-reports.css';

export function SampleReportPage() {
  const { auditId } = useParams();
  const { reports } = useReportPreview();
  const report = reports.find(({ audit }) => audit.id === auditId);

  const isRevoked = report?.status === 'revoked';
  const description = !report ? workspaceReportsContent.unavailableDescription
    : isRevoked ? workspaceReportsContent.revokedViewDescription
    : report.status === 'published' ? workspaceReportsContent.demoLabel : workspaceReportsContent.draftView;

  useDocumentTitle(workspaceReportsContent.reportTitle);

  return (
      <main className="workspace-reports sample-report-page">
        <Link className="report-text-link" to={report ? reportDetailsPath(report.audit.id) : reportsRoute}>
          <ArrowLeft size={16} aria-hidden="true" />{workspaceReportsContent.back}
        </Link>
        <h1>{!report ? workspaceReportsContent.unavailable : isRevoked ? workspaceReportsContent.revokedView : report.audit.lead.businessName}</h1>
        <p>{description}</p>
        {report && !isRevoked && <ClientReportPreview {...report.snapshot} />}
      </main>
  );
}
