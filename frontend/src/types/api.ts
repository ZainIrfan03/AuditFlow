import type { AuditScope, CrmStage } from './lead';
import type { BusinessCategoryName } from './audit';
import type { LeadFormConfiguration } from './lead-form';
import type { WorkspaceSettings } from './workspace-settings';

export type LeadSource = 'manual' | 'hosted-form';

export interface Session {
  user: { id: string; email: string; fullName: string };
  csrfToken: string;
}

export interface ApiLead {
  id: string;
  contactName: string;
  businessName: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  mapsUrl: string;
  auditScope: AuditScope;
  source: LeadSource;
  manualCategory: BusinessCategoryName | null;
  crmStage: CrmStage;
  needsFollowUp: boolean;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiActivity {
  id: string;
  leadId: string;
  activityType: 'lead_created' | 'lead_edited' | 'lead_closed' | 'category_changed' | 'audit_queued' | 'audit_completed' | 'audit_partial' | 'audit_failed';
  description: string;
  actor: 'system' | 'agency';
  details: { fields?: string[]; note?: string; source?: LeadSource; category?: string | null };
  createdAt: string;
}

export type WorkspaceBranding = Pick<LeadFormConfiguration, 'agencyName' | 'brandColor' | 'logoDataUrl'>;
export type ApiLeadForm = Omit<LeadFormConfiguration, keyof WorkspaceBranding> & { id: string; isPublished: boolean };
export interface ApiWorkspace { settings: WorkspaceSettings & WorkspaceBranding; leadForm: ApiLeadForm }
export type PublicForm = Omit<LeadFormConfiguration, 'formName'>;
