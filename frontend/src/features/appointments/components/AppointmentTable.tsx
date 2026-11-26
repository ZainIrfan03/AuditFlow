import { CalendarDays, ChevronRight, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { appointmentContent, appointmentStatusLabels, appointmentStatusTones } from '../../../constants/appointments';
import { appointmentDetailsPath } from '../../../constants/routes';
import type { AppointmentRecord } from '../../../types/appointment';
import { formatAppointmentDate, formatAppointmentTime } from '../lib/appointment-dates';

export function AppointmentTable({ appointments, timeZone }: {
  appointments: readonly AppointmentRecord[];
  timeZone: string;
}) {
  if (!appointments.length) {
    return (
      <div className="appointment-empty">
        <SearchX size={24} aria-hidden="true" />
        <h3>{appointmentContent.emptyTitle}</h3>
        <p>{appointmentContent.emptyDescription}</p>
      </div>
    );
  }

  return (
    <table className="appointments-table" role="table">
      <caption className="sr-only">{appointmentContent.listTitle}</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col">{appointmentContent.business}</th>
          <th scope="col">{appointmentContent.contact}</th>
          <th scope="col">{appointmentContent.meeting}</th>
          <th scope="col">{appointmentContent.status}</th>
          <th scope="col"><span className="sr-only">{appointmentContent.details}</span></th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {appointments.map((appointment) => (
          <tr key={appointment.id} role="row">
            <th scope="row" role="rowheader">
              <div className="appointment-business">
                <span className="appointment-icon"><CalendarDays size={17} aria-hidden="true" /></span>
                <span><strong>{appointment.lead.businessName}</strong><small>{appointment.lead.website.replace(/^https?:\/\//, '')}</small></span>
              </div>
            </th>
            <td role="cell"><small className="appointment-mobile-label">{appointmentContent.contact}</small><strong>{appointment.lead.contactName}</strong><small>{appointment.lead.email}</small></td>
            <td role="cell">
              <small className="appointment-mobile-label">{appointmentContent.meeting}</small>
              <time dateTime={appointment.startsAt}><strong>{formatAppointmentDate(appointment.startsAt, timeZone)}</strong><small>{formatAppointmentTime(appointment.startsAt, timeZone)}</small></time>
            </td>
            <td role="cell"><StatusBadge tone={appointmentStatusTones[appointment.status]}>{appointmentStatusLabels[appointment.status]}</StatusBadge></td>
            <td role="cell">
              <Link className="appointment-text-link" to={appointmentDetailsPath(appointment.id)}
                aria-label={`${appointmentContent.details} for ${appointment.lead.businessName}, ${formatAppointmentDate(appointment.startsAt, timeZone)}`}>
                {appointmentContent.details}<ChevronRight size={15} aria-hidden="true" />
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
