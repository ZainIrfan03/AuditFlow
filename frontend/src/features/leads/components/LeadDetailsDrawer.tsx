import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Dialog } from '../../../components/ui/Dialog';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { demoAppointments } from '../../../constants/appointment-fixtures';
import { auditScopeOptions, auditStatusLabels, auditStatusTones, leadFormContent, priorityLabels, priorityTones } from '../../../constants/leads';
import { appointmentDetailsPath, auditResultPath, reportDetailsPath } from '../../../constants/routes';
import { workflowContent } from '../../../constants/workspace-workflow';
import { useWorkspacePreview } from '../../../contexts/WorkspacePreviewContext';
import { getLeadWorkflow } from '../../../lib/lead-workflow';
import { getLeadActions } from '../../../lib/workspace-actions';
import type { Lead } from '../../../types/lead';
import '../styles/lead-dialog.css';

export function LeadDetailsDrawer({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const { auditRuns, queuedDemoReportIds } = useWorkspacePreview();
  const workflow = getLeadWorkflow(lead, auditRuns, demoAppointments, queuedDemoReportIds);
  const { audit, report, appointment, qualification } = workflow;
  const { nextAction } = getLeadActions(lead, workflow, queuedDemoReportIds);
  const journey = [
    { label: workflowContent.lead, value: workflowContent.captured },
    { label: workflowContent.audit, value: audit ? auditStatusLabels[audit.status] : workflowContent.awaitingAudit, path: audit && auditResultPath(audit.id) },
    { label: workflowContent.report, value: report ? workflow.needsReview ? workflowContent.reviewStage : workflowContent.ready : workflowContent.awaitingReport, path: report && reportDetailsPath(report.id) },
    { label: workflowContent.appointment, value: appointment ? appointment.status === 'completed' ? workflowContent.completed : workflowContent.scheduled : workflowContent.awaitingAppointment, path: appointment && appointmentDetailsPath(appointment.id) },
  ];
  const detailFields = [
    { label: leadFormContent.contactLabel, value: lead.contactName },
    { label: leadFormContent.emailLabel, value: lead.email },
    { label: leadFormContent.websiteLabel, value: lead.website },
    { label: leadFormContent.phoneLabel, value: lead.phone },
    { label: leadFormContent.locationLabel, value: lead.location },
    { label: leadFormContent.scopeLabel, value: auditScopeOptions.find((option) => option.value === lead.auditScope)?.label },
    { label: leadFormContent.sourceLabel, value: lead.source },
  ];

  return (
    <Dialog variant="drawer" title={lead.businessName} description={leadFormContent.detailsTitle} onClose={onClose}>
      <div className="lead-drawer-badges">
        <div><span>{leadFormContent.statusLabel}</span><StatusBadge tone={auditStatusTones[lead.auditStatus]}>{auditStatusLabels[lead.auditStatus]}</StatusBadge></div>
        <div><span>{leadFormContent.priorityLabel}</span><StatusBadge tone={priorityTones[lead.priority]}>{priorityLabels[lead.priority]}</StatusBadge></div>
      </div>
      <section className="lead-drawer-action">
        <h3>{workflowContent.nextAction}</h3>
        <Link to={nextAction.path} onClick={onClose}>{nextAction.label}<ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
      <section className="lead-journey" aria-label={workflowContent.journey}>
        <h3>{workflowContent.journey}</h3>
        <ol>{journey.map(({ label, value, path }) => <li key={label}><span>{label}</span>{path ? <Link to={path} onClick={onClose}>{value}</Link> : <strong>{value}</strong>}</li>)}</ol>
      </section>
      <details className="lead-priority-explanation">
        <summary>{workflowContent.priorityWhy}</summary>
        {qualification.priority === 'not-scored' ? <p>{workflowContent.priorityPending}</p> : (
          <><ul><li>{workflowContent.findingCount(qualification.count)}</li><li>{workflowContent.highSeverityCount(qualification.highSeverity)}</li><li>{qualification.hasEmail ? workflowContent.hasEmail : workflowContent.noEmail}</li></ul><p>{workflowContent.priorityRule}</p></>
        )}
      </details>
      <dl className="lead-detail-list">{detailFields.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value || leadFormContent.noValue}</dd></div>)}</dl>
    </Dialog>
  );
}
