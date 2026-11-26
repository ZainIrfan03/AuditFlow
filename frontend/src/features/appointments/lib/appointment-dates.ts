import { workspaceTimeZones } from '../../../constants/settings';
import type { Appointment } from '../../../types/appointment';

export function appointmentHasEnded(appointment: Appointment, now: number) {
  return new Date(appointment.startsAt).getTime() + appointment.durationMinutes * 60_000 <= now;
}

export function formatAppointmentDate(startsAt: string, timeZone: string) {
  return new Intl.DateTimeFormat(undefined, { timeZone, dateStyle: 'medium' }).format(new Date(startsAt));
}

export function formatAppointmentTime(startsAt: string, timeZone: string) {
  return new Intl.DateTimeFormat(undefined, {
    timeZone, hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  }).format(new Date(startsAt));
}

export function timeZoneLabel(timeZone: string) {
  return workspaceTimeZones.find(({ value }) => value === timeZone)?.label ?? timeZone;
}
