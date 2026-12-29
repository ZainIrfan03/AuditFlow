import type { Lead } from './lead';

export interface Appointment {
  id: string;
  leadId: string;
  auditId?: string;
  source?: 'report' | 'direct';
  startsAt: string;
  bookedAt: string;
  canceledAt?: string;
  durationMinutes: number;
  bookingTimeZone: string;
  status: 'scheduled' | 'canceled';
}

export type AppointmentRecord = Appointment & { lead: Lead };
