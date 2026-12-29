import type { Lead } from './lead';

export interface Appointment {
  id: string;
  leadId: string;
  auditId?: string;
  source?: 'report' | 'direct';
  startsAt: string;
  durationMinutes: number;
  bookingTimeZone: string;
  status: 'scheduled' | 'completed' | 'canceled';
}

export type AppointmentRecord = Appointment & { lead: Lead };
