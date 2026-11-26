import { CalendarCheck, CalendarDays, CircleMinus } from 'lucide-react';
import type { Appointment } from '../types/appointment';

export const appointmentContent = {
  title: 'Appointments',
  description: 'Track consultations and open the leads and reports that brought clients to your calendar.',
  demoNote: 'These sample bookings show how Calendly appointments appear here. Live booking sync requires backend integration.',
  listTitle: 'Consultations',
  search: 'Search appointments',
  searchPlaceholder: 'Business, contact, or email',
  business: 'Business',
  contact: 'Contact',
  meeting: 'Meeting date & time',
  status: 'Status',
  details: 'View details',
  detailsTitle: 'Appointment details',
  back: 'Back to appointments',
  schedule: 'Schedule',
  prospect: 'Prospect',
  linkedRecords: 'Linked records',
  website: 'Website',
  unknownDetails: 'Not provided',
  unavailable: 'Appointment unavailable',
  unavailableDescription: 'Open a booking from your appointment list.',
  displayTimeZone: 'Display time zone',
  originalTimeZone: 'Original booking time zone',
  duration: 'Duration',
  minutes: 'min',
  meetingType: 'Website audit consultation',
  crmStage: 'CRM stage',
  viewLead: 'View lead',
  viewReport: 'View report',
  calendly: 'Calendly settings',
  bookingLink: 'Open Calendly booking page',
  bookingSource: 'Calendly · sample booking',
  emptyTitle: 'No matching appointments',
  emptyDescription: 'Try another search or choose a different date range.',
  filterLabel: 'Filter appointments by date',
  resultCount: 'Matching appointments',
};

export const appointmentFilters = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'all', label: 'All' },
] as const;

export const appointmentStatusLabels = { scheduled: 'Scheduled', completed: 'Completed', canceled: 'Canceled' } satisfies Record<Appointment['status'], string>;
export const appointmentStatusTones = { scheduled: 'info', completed: 'success', canceled: 'neutral' } as const;

export const appointmentSummaryCards = [
  { id: 'upcoming', label: 'Upcoming', icon: CalendarDays },
  { id: 'completed', label: 'Completed', icon: CalendarCheck },
  { id: 'canceled', label: 'Canceled', icon: CircleMinus },
] as const;
