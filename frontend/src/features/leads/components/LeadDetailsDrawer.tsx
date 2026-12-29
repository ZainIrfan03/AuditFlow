import { ArrowRight, CalendarX2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Dialog } from '../../../components/ui/Dialog';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { demoAppointments } from '../../../constants/appointment-fixtures';
import { auditScopeOptions, auditStatusLabels, auditStatusTones, crmStageLabels, crmStageTones, leadFormContent } from '../../../constants/leads';
import { appointmentDetailsPath, auditResultPath, reportDetailsPath } from '../../../constants/routes';
import { leadActionsContent } from '../../../constants/lead-actions';
import { auditsContent } from '../../../constants/audits';
import { leadPriorityContent } from '../../../constants/lead-priority';
import { reportStatusLabels } from '../../../constants/workspace-reports';
import { workflowContent } from '../../../constants/workspace-workflow';
import { useWorkspace } from '../../../contexts/workspace-context';
import { getLeadWorkflow } from '../../../lib/lead-workflow';
import { getLeadActions } from '../../../lib/workspace-actions';
import type { Lead } from '../../../types/lead';
import { LeadActions } from './LeadActions';
import { LeadTimeline } from './LeadTimeline';
import { PriorityBreakdown } from './PriorityBreakdown';
import '../styles/lead-dialog.css';

export function LeadDetailsDrawer({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const { auditRuns, reportChanges } = useWorkspace();
  const workflow = getLeadWorkflow(lead, auditRuns, demoAppointments, reportChanges);
  const { audit, report, reportState, appointment, priority } = workflow;
  const { nextAction } = getLeadActions(lead, workflow);
  const journey = [
    { label: workflowContent.lead, value: workflowContent.captured },
    { label: workflowContent.audit, value: audit ? auditStatusLabels[audit.status] : workflowContent.awaitingAudit, path: audit && auditResultPath(audit.id) },
    { label: workflowContent.report, value: reportState ? reportStatusLabels[reportState.status] : workflowContent.awaitingReport, path: report && reportDetailsPath(report.id) },
    { label: workflowContent.appointment, value: appointment ? appointment.status === 'canceled' ? workflowContent.canceled : workflowContent.scheduled : workflowContent.awaitingAppointment, path: appointment && appointmentDetailsPath(appointment.id) },
  ];
  const category = lead.manualCategory ? { name: lead.manualCategory, source: 'manual' as const } : audit?.category;
  const detailFields = [
    { label: leadFormContent.contactLabel, value: lead.contactName },
    { label: leadFormContent.emailLabel, value: lead.email },
    { label: leadFormContent.websiteLabel, value: lead.website },
    { label: leadFormContent.phoneLabel, value: lead.phone },
    { label: leadFormContent.locationLabel, value: lead.location },
    { label: leadFormContent.scopeLabel, value: auditScopeOptions.find((option) => option.value === lead.auditScope)?.label },
    { label: leadActionsContent.categoryLabel, value: category && `${category.name} · ${auditsContent.categorySources[category.source]}` },
    { label: leadFormContent.sourceLabel, value: lead.source },
    ...(lead.closeNote ? [{ label: leadActionsContent.closedNote, value: lead.closeNote }] : []),
  ];

  return (
    <Dialog variant="drawer" title={lead.businessName} description={leadFormContent.detailsTitle} onClose={onClose}>
      <div className="lead-drawer-badges">
        <div><span>{leadFormContent.stageLabel}</span><StatusBadge tone={crmStageTones[lead.crmStage]}>{crmStageLabels[lead.crmStage]}</StatusBadge></div>
        <div><span>{leadFormContent.statusLabel}</span><StatusBadge tone={auditStatusTones[lead.auditStatus]}>{auditStatusLabels[lead.auditStatus]}</StatusBadge></div>
        <div><span>{leadFormContent.priorityLabel}</span><strong>{lead.priority} <small>{leadPriorityContent.scale}</small></strong></div>
      </div>
      {lead.needsFollowUp && <p className="lead-follow-up"><CalendarX2 size={16} aria-hidden="true" />{workflowContent.followUp}</p>}
      <section className="lead-drawer-action">
        <h3>{workflowContent.nextAction}</h3>
        <Link to={nextAction.path} onClick={onClose}>{nextAction.label}<ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
      <section className="lead-journey" aria-label={workflowContent.journey}>
        <h3>{workflowContent.journey}</h3>
        <ol>{journey.map(({ label, value, path }) => <li key={label}><span>{label}</span>{path ? <Link to={path} onClick={onClose}>{value}</Link> : <strong>{value}</strong>}</li>)}</ol>
      </section>
      <PriorityBreakdown priority={priority} />
      <dl className="lead-detail-list">{detailFields.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value || leadFormContent.noValue}</dd></div>)}</dl>
      <LeadTimeline leadId={lead.id} />
      <LeadActions lead={lead} lastCategory={audit?.category} onLeaveDrawer={onClose} />
    </Dialog>
  );
}
