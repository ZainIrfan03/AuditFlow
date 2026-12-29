import { useEffect, useRef } from 'react';
import { ArrowLeft, CalendarDays, FileText, UserRound } from 'lucide-react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { appointmentContent, appointmentStatusLabels, appointmentStatusTones } from '../../constants/appointments';
import { crmStageLabels } from '../../constants/leads';
import { appointmentsRoute, leadDetailsPath, reportDetailsPath } from '../../constants/routes';
import { workflowContent } from '../../constants/workspace-workflow';
import type { AppointmentRecord } from '../../types/appointment';
import { formatAppointmentDate, formatAppointmentTime, timeZoneLabel } from './lib/appointment-dates';

export function AppointmentDetailsPage() {
  const { appointmentId } = useParams();
  const { appointments, timeZone } = useOutletContext<{ appointments: readonly AppointmentRecord[]; timeZone: string }>();
  const appointment = appointments.find(({ id }) => id === appointmentId);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    headingRef.current?.focus({ preventScroll: true });
  }, [appointmentId]);

  return (
    <div className="appointments-page appointment-details-page">
      <Link className="appointment-text-link appointment-back" to={appointmentsRoute}>
        <ArrowLeft size={16} aria-hidden="true" />{appointmentContent.back}
      </Link>
      <header className="appointments-heading">
        <div>
          <h1 ref={headingRef} tabIndex={-1}>{appointment?.lead.businessName ?? appointmentContent.unavailable}</h1>
          <p>{appointment ? appointmentContent.meetingType : appointmentContent.unavailableDescription}</p>
        </div>
        {appointment && <StatusBadge tone={appointmentStatusTones[appointment.status]}>{appointmentStatusLabels[appointment.status]}</StatusBadge>}
      </header>
      {appointment && <AppointmentOverview appointment={appointment} timeZone={timeZone} />}
    </div>
  );
}

function AppointmentOverview({ appointment, timeZone }: { appointment: AppointmentRecord; timeZone: string }) {
  const { lead, startsAt, bookingTimeZone, durationMinutes, auditId, source } = appointment;
  const bookingChannel = source === 'report' ? workflowContent.bookedFromReport : source === 'direct' ? workflowContent.directBooking : workflowContent.sourceUnknown;

  return (
    <div className="appointment-detail-grid">
      <section className="appointment-detail-card appointment-schedule" aria-labelledby="appointment-schedule-title">
        <header>
          <span className="appointment-icon"><CalendarDays size={20} aria-hidden="true" /></span>
          <div><h2 id="appointment-schedule-title">{appointmentContent.schedule}</h2><p>{appointmentContent.bookingSource}</p></div>
        </header>
        <dl className="appointment-detail-fields">
          <div className="appointment-schedule-time">
            <dt>{appointmentContent.meeting}</dt>
            <dd><time dateTime={startsAt}>{formatAppointmentDate(startsAt, timeZone)} · {formatAppointmentTime(startsAt, timeZone)}</time></dd>
          </div>
          <div>
            <dt>{appointmentContent.displayTimeZone}</dt>
            <dd>{timeZoneLabel(timeZone)}</dd>
          </div>
          <div>
            <dt>{appointmentContent.duration}</dt>
            <dd>{durationMinutes} {appointmentContent.minutes}</dd>
          </div>
          <div>
            <dt>{appointmentContent.originalTimeZone}</dt>
            <dd>{timeZoneLabel(bookingTimeZone)}{bookingTimeZone !== timeZone &&
              <small>{formatAppointmentDate(startsAt, bookingTimeZone)} · {formatAppointmentTime(startsAt, bookingTimeZone)}</small>}</dd>
          </div>
        </dl>
      </section>

      <section className="appointment-detail-card" aria-labelledby="appointment-prospect-title">
        <header>
          <span className="appointment-icon"><UserRound size={20} aria-hidden="true" /></span>
          <h2 id="appointment-prospect-title">{appointmentContent.prospect}</h2>
        </header>
        <dl className="appointment-detail-fields">
          <div><dt>{appointmentContent.contact}</dt><dd>{lead.contactName || appointmentContent.unknownDetails}{lead.email && <small>{lead.email}</small>}</dd></div>
          <div><dt>{appointmentContent.website}</dt><dd>{lead.website || appointmentContent.unknownDetails}</dd></div>
          <div><dt>{appointmentContent.crmStage}</dt><dd>{crmStageLabels[lead.crmStage]}</dd></div>
        </dl>
        <div className="appointment-detail-actions" role="group" aria-label={appointmentContent.linkedRecords}>
          <Link className="button button--primary" to={leadDetailsPath(lead.id)}><UserRound size={16} aria-hidden="true" />{appointmentContent.viewLead}</Link>
          {auditId && <Link className="button button--secondary" to={reportDetailsPath(auditId)}><FileText size={16} aria-hidden="true" />{appointmentContent.viewReport}</Link>}
        </div>
      </section>
      <section className="appointment-detail-card" aria-labelledby="appointment-attribution-title">
        <header><span className="appointment-icon"><FileText size={20} aria-hidden="true" /></span><h2 id="appointment-attribution-title">{workflowContent.attribution}</h2></header>
        <dl className="appointment-detail-fields">
          <div><dt>{workflowContent.referral}</dt><dd>{lead.source || appointmentContent.unknownDetails}</dd></div>
          <div><dt>{workflowContent.bookingChannel}</dt><dd>{bookingChannel}</dd></div>
          <div><dt>{workflowContent.provider}</dt><dd>{workflowContent.calendly}</dd></div>
        </dl>
      </section>
    </div>
  );
}
