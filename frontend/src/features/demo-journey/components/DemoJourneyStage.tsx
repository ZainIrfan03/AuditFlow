import { ArrowUpRight, CalendarDays, FileText, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { appointmentContent } from '../../../constants/appointments';
import { demoJourneyContent, demoJourneySteps } from '../../../constants/demo-journey';
import { auditScopeOptions, crmStageLabels } from '../../../constants/leads';
import { appointmentDetailsPath, auditResultPath, leadDetailsPath, reportDetailsPath } from '../../../constants/routes';
import type { Appointment } from '../../../types/appointment';
import type { AuditRun } from '../../../types/audit';
import type { LeadFormConfiguration } from '../../../types/lead-form';
import type { LeadRecord } from '../../../types/lead';
import { formatAppointmentDate, formatAppointmentTime, timeZoneLabel } from '../../appointments/lib/appointment-dates';
import { AuditModuleResults } from '../../audits/components/AuditModuleResults';
import '../../audits/styles/audits.css';

export interface DemoJourneyRecords {
  lead: LeadRecord;
  audit: AuditRun;
  appointment: Appointment;
}

interface DemoJourneyStageProps {
  step: (typeof demoJourneySteps)[number];
  records: DemoJourneyRecords;
  branding: Pick<LeadFormConfiguration, 'agencyName' | 'brandColor' | 'logoDataUrl'>;
  timeZone: string;
}

function DemoStageLink({ to, label }: { to: string; label: string }) {
  return <Link className="demo-record-link" to={to}>{label}<ArrowUpRight size={16} aria-hidden="true" /></Link>;
}

export function DemoJourneyStage({ step, records: { lead, audit, appointment }, branding, timeZone }: DemoJourneyStageProps) {
  const { icon: StepIcon } = step;
  const exampleFinding = audit.modules.flatMap(({ findings }) => findings)[0];
  const auditScope = auditScopeOptions.find(({ value }) => value === lead.auditScope)?.label;

  return (
    <div className="demo-stage-content">
      <header className="demo-stage-heading">
        <span className="demo-stage-icon"><StepIcon size={23} aria-hidden="true" /></span>
        <div><h2>{step.title}</h2><p>{step.description}</p></div>
      </header>

      {step.id === 'lead' && (
        <>
          <div className="demo-record">
            <div className="demo-record-heading">
              <div>
                <h3>{lead.businessName}</h3>
                <p><Globe size={14} aria-hidden="true" />{lead.website.replace(/^https?:\/\//, '')}</p>
              </div>
              <StatusBadge tone="info">{demoJourneyContent.lead}</StatusBadge>
            </div>
            <dl className="demo-record-fields">
              <div><dt>{demoJourneyContent.contact}</dt><dd>{lead.contactName}</dd></div>
              <div><dt>{demoJourneyContent.email}</dt><dd>{lead.email}</dd></div>
              <div><dt>{demoJourneyContent.source}</dt><dd>{lead.source}</dd></div>
              <div><dt>{demoJourneyContent.scope}</dt><dd>{auditScope}</dd></div>
            </dl>
          </div>
          <DemoStageLink to={leadDetailsPath(lead.id)} label={demoJourneyContent.openLead} />
        </>
      )}

      {step.id === 'audit' && (
        <>
          <div className="audits-page demo-audit-preview"><AuditModuleResults modules={audit.modules} /></div>
          <DemoStageLink to={auditResultPath(audit.id)} label={demoJourneyContent.openAudit} />
        </>
      )}

      {step.id === 'report' && (
        <>
          <div className="demo-record demo-report-record" style={{ borderTopColor: branding.brandColor }}>
            <div className="demo-record-heading">
              <div className="demo-record-brand">
                {branding.logoDataUrl ? <img src={branding.logoDataUrl} alt="" /> : <FileText size={23} aria-hidden="true" />}
                <div><small>{demoJourneyContent.brand}</small><h3>{branding.agencyName}</h3></div>
              </div>
              <StatusBadge tone="success">{demoJourneyContent.report}</StatusBadge>
            </div>
            <p className="demo-report-recipient">{demoJourneyContent.preparedFor} <strong>{lead.businessName}</strong></p>
            {exampleFinding && (
              <div className="demo-report-finding">
                <h4>{exampleFinding.title}</h4>
                <p>{exampleFinding.explanation}</p>
                <p><strong>{demoJourneyContent.recommendedAction}</strong>{exampleFinding.recommendation}</p>
              </div>
            )}
          </div>
          <DemoStageLink to={reportDetailsPath(audit.id)} label={demoJourneyContent.openReport} />
        </>
      )}

      {step.id === 'booking' && (
        <>
          <div className="demo-record">
            <div className="demo-record-heading">
              <div><h3>{appointmentContent.meetingType}</h3><p>{appointmentContent.bookingSource}</p></div>
              <StatusBadge tone="success">{demoJourneyContent.booking}</StatusBadge>
            </div>
            <div className="demo-meeting-time">
              <CalendarDays size={20} aria-hidden="true" />
              <div>
                <time dateTime={appointment.startsAt}>{formatAppointmentDate(appointment.startsAt, timeZone)} · {formatAppointmentTime(appointment.startsAt, timeZone)}</time>
                <p>{appointment.durationMinutes} {appointmentContent.minutes} · {timeZoneLabel(timeZone)}</p>
              </div>
            </div>
            <dl className="demo-record-fields">
              <div><dt>{demoJourneyContent.contact}</dt><dd>{lead.contactName}</dd></div>
              <div><dt>{appointmentContent.crmStage}</dt><dd>{crmStageLabels['meeting-scheduled']}</dd></div>
            </dl>
          </div>
          <DemoStageLink to={appointmentDetailsPath(appointment.id)} label={demoJourneyContent.openAppointment} />
        </>
      )}
    </div>
  );
}
