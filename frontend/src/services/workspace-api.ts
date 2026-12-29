import type { AddLeadValues } from '../features/leads/schemas/add-lead';
import { apiRequest } from '../lib/api-client';
import type { AuditRun } from '../types/audit';
import type { ApiActivity, ApiLead, ApiLeadForm, ApiWorkspace } from '../types/api';

const pageSize = 100;

/** The CRM filters and sorts in the browser, so it needs every lead. */
export async function readLeads() {
  const leads = new Map<string, ApiLead>();
  for (let page = 1, total = 1; (page - 1) * pageSize < total; page += 1) {
    const result = await apiRequest<{ items: ApiLead[]; total: number }>(`/leads?page=${page}&pageSize=${pageSize}`);
    result.items.forEach((lead) => leads.set(lead.id, lead));
    total = result.total;
  }
  return [...leads.values()];
}

export function saveLead(lead: AddLeadValues, runAudit: boolean, leadId?: string) {
  const { businessName, website, contactName, email, phone, location, mapsUrl, auditScope, manualCategory = null } = lead;
  const values = { businessName, website, contactName, email, phone, location, mapsUrl, auditScope, manualCategory, runAudit };
  return leadId ? apiRequest<ApiLead>(`/leads/${leadId}`, 'PUT', values) : apiRequest<ApiLead>('/leads', 'POST', values);
}

export const closeLead = (leadId: string, note: string) => apiRequest<ApiLead>(`/leads/${leadId}/close`, 'POST', { note });
export const deleteLead = (leadId: string) => apiRequest<void>(`/leads/${leadId}`, 'DELETE');
export const readActivities = (leadId?: string) => apiRequest<ApiActivity[]>(leadId ? `/leads/${leadId}/activities` : '/activities');

/** Findings and evidence are only part of the runs of one lead. */
export const readAudits = () => apiRequest<AuditRun[]>('/audits');
export const readLeadAudits = (leadId: string) => apiRequest<AuditRun[]>(`/leads/${leadId}/audits`);
export const retryAudit = (auditId: string) => apiRequest<AuditRun>(`/audits/${auditId}/retry`, 'POST');

export const readWorkspace = () => apiRequest<ApiWorkspace>('/workspace');
export const saveSettings = (values: ApiWorkspace['settings']) => apiRequest<ApiWorkspace['settings']>('/workspace/settings', 'PUT', values);
export const saveLeadForm = (values: Omit<ApiLeadForm, 'id' | 'isPublished'>) => apiRequest<ApiLeadForm>('/workspace/lead-form', 'PUT', values);
export const publishLeadForm = (isPublished: boolean) => apiRequest<ApiLeadForm>('/workspace/lead-form/publication', 'PUT', { isPublished });
