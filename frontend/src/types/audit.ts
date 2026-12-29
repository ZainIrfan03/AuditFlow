import type { AuditScope, AuditStatus, Lead } from './lead';

export type AuditRunStatus = Exclude<AuditStatus, 'not-started'>;
export type AuditModuleType = Exclude<AuditScope, 'all'>;
export type AuditModuleStatus = AuditRunStatus | 'not-checked';
export type AuditCheckState = 'passed' | 'warning' | 'failed' | 'not-checked' | 'inapplicable';
export type BusinessCategoryName = 'Restaurant' | 'Clinic' | 'Law Firm' | 'Online Store' | 'Salon' | 'Real Estate' | 'Digital Agency' | 'Other';

export interface BusinessCategory {
  name: BusinessCategoryName;
  source: 'model' | 'manual' | 'general';
}

export interface AuditCheckResult {
  code: string;
  state: AuditCheckState;
  observedValue?: string;
}

export interface AuditFinding {
  code: string;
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
  checks: readonly AuditCheckResult[];
  checked: number;
  total: number;
  checkSetId?: string;
  score?: number;
  coverage?: number;
  note?: string;
  findings: readonly AuditFinding[];
}

export interface AuditRun {
  id: string;
  leadId: string;
  scope: AuditScope;
  status: AuditRunStatus;
  requestedAt: string;
  finishedAt?: string;
  category?: BusinessCategory;
  modules: readonly AuditModuleResult[];
  scoringVersion?: string;
  report?: 'ready' | 'partial';
  retryOf?: string;
}

export type AuditRecord = AuditRun & { lead: Pick<Lead, 'businessName' | 'website' | 'email'> };
