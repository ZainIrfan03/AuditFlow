import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { reportDetailsPath, reportsRoute } from '../../constants/routes';
import { workspaceReportsContent } from '../../constants/workspace-reports';
import { ClientReportPreview } from './components/ClientReportPreview';
import { useReportPreview } from './hooks/useReportPreview';
import './styles/workspace-reports.css';

export function SampleReportPage() {
  const { auditId } = useParams();
  const { reports } = useReportPreview();
  const report = reports.find(({ audit }) => audit.id === auditId);

  return (
      <main className="workspace-reports sample-report-page">
        <Link className="report-text-link" to={report ? reportDetailsPath(report.audit.id) : reportsRoute}>
          <ArrowLeft size={16} aria-hidden="true" />{workspaceReportsContent.back}
        </Link>
        <h1>{report ? report.audit.lead.businessName : workspaceReportsContent.unavailable}</h1>
        <p>{report ? workspaceReportsContent.demoLabel : workspaceReportsContent.unavailableDescription}</p>
        {report && <ClientReportPreview {...report.snapshot} />}
      </main>
  );
}
