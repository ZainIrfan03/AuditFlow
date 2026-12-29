export interface LeadEvent {
  id: string;
  leadId: string;
  type: 'lead' | 'audit' | 'report' | 'email' | 'booking' | 'cancellation' | 'closed';
  title: string;
  detail?: string;
  at: string;
  actor: 'system' | 'agency';
}
