import { useState } from 'react';
import { ArrowUpRight, Clock3, Info, Search } from 'lucide-react';
import { Link, useOutlet } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { InputField } from '../../components/ui/InputField';
import { demoAppointments } from '../../constants/appointment-fixtures';
import { appointmentContent, appointmentFilters, appointmentSummaryCards } from '../../constants/appointments';
import { calendlySettingsPath } from '../../constants/routes';
import { useWorkspacePreview } from '../../contexts/WorkspacePreviewContext';
import type { AppointmentRecord } from '../../types/appointment';
import { AppointmentTable } from './components/AppointmentTable';
import { appointmentHasEnded, timeZoneLabel } from './lib/appointment-dates';
import './styles/appointments.css';

export function AppointmentsPage() {
  const { activity, leads, workspaceSettings: { timeZone, bookingUrl } } = useWorkspacePreview();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<(typeof appointmentFilters)[number]['value']>('upcoming');
  const leadsById = new Map(leads.map((lead) => [lead.id, lead]));
  const appointments: AppointmentRecord[] = demoAppointments.flatMap((appointment) => {
    const lead = leadsById.get(appointment.leadId);
    return lead ? [{ ...appointment, lead }] : [];
  });
  const appointmentDetails = useOutlet({ appointments, timeZone });
  const now = Date.now();
  const upcomingAppointments = appointments.filter((appointment) => appointment.status === 'scheduled' && !appointmentHasEnded(appointment, now));
  const pastAppointments = appointments.filter((appointment) => appointmentHasEnded(appointment, now));
  const groups = { upcoming: upcomingAppointments, past: pastAppointments, all: appointments };
  const normalizedSearch = search.trim().toLowerCase();
  const visibleAppointments = groups[filter].filter(({ lead }) =>
    [lead.businessName, lead.contactName, lead.email].some((text) => text.toLowerCase().includes(normalizedSearch)),
  );
  const stats = {
    upcoming: upcomingAppointments.length,
    completed: appointments.filter(({ status }) => status === 'completed').length,
    canceled: appointments.filter(({ status }) => status === 'canceled').length,
  };

  return (
    <WorkspaceLayout pageTitle={appointmentDetails ? appointmentContent.detailsTitle : appointmentContent.title}
      activity={activity} hideSearch searchQuery={search} onSearchChange={setSearch}>
      {appointmentDetails ?? <div className="appointments-page">
        <header className="appointments-heading">
          <div><h1>{appointmentContent.title}</h1><p>{appointmentContent.description}</p></div>
          {bookingUrl
            ? <a className="button button--secondary" href={bookingUrl} target="_blank" rel="noopener noreferrer">{appointmentContent.bookingLink}<ArrowUpRight size={16} aria-hidden="true" /></a>
            : <Link className="button button--secondary" to={calendlySettingsPath}>{appointmentContent.calendly}</Link>}
        </header>
        <dl className="appointment-stats">
          {appointmentSummaryCards.map(({ id, label, icon: Icon }) => (
            <div key={id}><div><dt>{label}</dt><dd>{stats[id]}</dd></div><span className="appointment-icon"><Icon size={20} aria-hidden="true" /></span></div>
          ))}
        </dl>
        <section className="appointment-directory" aria-labelledby="appointment-list-title">
          <header className="appointment-directory-heading">
            <h2 id="appointment-list-title">{appointmentContent.listTitle}</h2>
            <span className="appointment-time-zone"><Clock3 size={15} aria-hidden="true" />{timeZoneLabel(timeZone)}</span>
          </header>
          <div className="appointment-toolbar">
            <div className="appointment-filters" role="group" aria-label={appointmentContent.filterLabel}>
              {appointmentFilters.map(({ value, label }) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label} <span>{groups[value].length}</span></button>)}
            </div>
            <InputField label={appointmentContent.search} placeholder={appointmentContent.searchPlaceholder} icon={Search}
              type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <AppointmentTable appointments={visibleAppointments} timeZone={timeZone} />
          <footer role="status">{appointmentContent.resultCount} <strong>{visibleAppointments.length}</strong></footer>
        </section>
        <div className="appointment-demo-note"><Info size={16} aria-hidden="true" /><p>{appointmentContent.demoNote}</p></div>
      </div>}
    </WorkspaceLayout>
  );
}
