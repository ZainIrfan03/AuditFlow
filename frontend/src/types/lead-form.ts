import type { AuditScope } from './lead';

export interface LeadFormConfiguration {
  formName: string;
  heading: string;
  description: string;
  agencyName: string;
  brandColor: string;
  logoDataUrl: string;
  auditScope: AuditScope;
  requireContactName: boolean;
  showPhone: boolean;
  showLocation: boolean;
  showMapsUrl: boolean;
}
