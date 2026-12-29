import type { Appointment } from '../types/appointment';

const referenceDate = new Date();

function sampleDate(daysFromToday: number) {
  const meetingDate = new Date(referenceDate);
  meetingDate.setUTCDate(meetingDate.getUTCDate() + daysFromToday);
  meetingDate.setUTCHours(17, 0, 0, 0);
  return meetingDate.toISOString();
}

const sampleMeetingDefaults = { durationMinutes: 30, bookingTimeZone: 'America/Los_Angeles' };

export const demoAppointments = [
  { ...sampleMeetingDefaults, id: 'appointment-evergreen', leadId: 'lead-evergreen', auditId: 'audit-evergreen-all', source: 'report', startsAt: sampleDate(2), bookedAt: sampleDate(-2), status: 'scheduled' },
  { ...sampleMeetingDefaults, id: 'appointment-maple', leadId: 'lead-maple', auditId: 'audit-maple-all', source: 'report', startsAt: sampleDate(5), bookedAt: sampleDate(-1), status: 'scheduled' },
  { ...sampleMeetingDefaults, id: 'appointment-evergreen-intake', leadId: 'lead-evergreen', source: 'direct', startsAt: sampleDate(-4), bookedAt: sampleDate(-7), status: 'scheduled' },
  { ...sampleMeetingDefaults, id: 'appointment-apex', leadId: 'lead-apex', auditId: 'audit-apex-optimization', startsAt: sampleDate(-8), bookedAt: sampleDate(-12), canceledAt: sampleDate(-9), status: 'canceled' },
] as const satisfies readonly Appointment[];
