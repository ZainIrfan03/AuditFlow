import type { AuditScope, AuditStatus, Lead } from './lead';

export type AuditRunStatus = Exclude<AuditStatus, 'not-started'>;
export type AuditModuleType = Exclude<AuditScope, 'all'>;
export type AuditModuleStatus = AuditRunStatus | 'not-checked';

export interface AuditFinding {
  title: string;
  severity: 'high' | 'medium' | 'low';
  explanation: string;
  recommendation: string;
  evidence: {
    source: string;
    observedValue: string;
  };
}

export interface AuditModuleResult {
  type: AuditModuleType;
  status: AuditModuleStatus;
  checked: number;
  total: number;
  checkSetId?: string;
  score?: number;
  note?: string;
  findings: readonly AuditFinding[];
}

export interface AuditRun {
  id: string;
  leadId: string;
  scope: AuditScope;
  status: AuditRunStatus;
  requestedAt: string;
  modules: readonly AuditModuleResult[];
  report?: 'ready' | 'partial';
  retryOf?: string;
}

export type AuditRecord = AuditRun & { lead: Pick<Lead, 'businessName' | 'website' | 'email'> };
