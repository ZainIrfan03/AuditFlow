import type { AuditCheckState, AuditModuleType, BusinessCategoryName } from '../types/audit';

/** Identifies the check rules and weights behind a saved score. */
export const scoringConfigVersion = '1.0';

export const checkStateValues = { passed: 1, warning: 0.5, failed: 0 } as const;

export interface AuditCheckDefinition {
  code: string;
  module: AuditModuleType;
  name: string;
  weight: 1 | 2;
  categories?: readonly BusinessCategoryName[];
}

export const auditCheckCatalogue: readonly AuditCheckDefinition[] = [
  { code: 'TS-01', module: 'technical', name: 'Title present and length', weight: 2 },
  { code: 'TS-02', module: 'technical', name: 'Meta description', weight: 1 },
  { code: 'TS-03', module: 'technical', name: 'Single H1', weight: 1 },
  { code: 'TS-04', module: 'technical', name: 'Heading order', weight: 1 },
  { code: 'TS-05', module: 'technical', name: 'HTTP status', weight: 2 },
  { code: 'TS-06', module: 'technical', name: 'Canonical tag', weight: 1 },
  { code: 'TS-07', module: 'technical', name: 'robots.txt', weight: 2 },
  { code: 'TS-08', module: 'technical', name: 'sitemap.xml', weight: 1 },
  { code: 'TS-09', module: 'technical', name: 'Structured data', weight: 1 },
  { code: 'TS-10', module: 'technical', name: 'Internal links', weight: 1 },
  { code: 'LS-01', module: 'local', name: 'Public listing match', weight: 2 },
  { code: 'LS-02', module: 'local', name: 'Name, address, and phone consistency', weight: 2 },
  { code: 'LS-03', module: 'local', name: 'Listing category', weight: 1 },
  { code: 'LS-04', module: 'local', name: 'Rating', weight: 1 },
  { code: 'LS-05', module: 'local', name: 'Review count', weight: 1 },
  { code: 'LS-06', module: 'local', name: 'LocalBusiness schema', weight: 1 },
  { code: 'WO-01', module: 'optimization', name: 'Lab performance', weight: 2 },
  { code: 'WO-02', module: 'optimization', name: 'Field Core Web Vitals', weight: 2 },
  { code: 'WO-03', module: 'optimization', name: 'Mobile viewport', weight: 2 },
  { code: 'WO-04', module: 'optimization', name: 'HTTPS', weight: 2 },
  { code: 'WO-05', module: 'optimization', name: 'Page weight', weight: 1 },
  { code: 'WO-06', module: 'optimization', name: 'Contact path', weight: 2 },
  { code: 'WO-07', module: 'optimization', name: 'Trust signal', weight: 1 },
  { code: 'WO-08', module: 'optimization', name: 'Booking or quote path', weight: 2, categories: ['Restaurant', 'Clinic', 'Law Firm', 'Salon', 'Real Estate', 'Digital Agency'] },
  { code: 'WO-09', module: 'optimization', name: 'Purchase path', weight: 2, categories: ['Online Store'] },
];

export const checkStateLabels: Record<AuditCheckState, string> = {
  passed: 'Passed', warning: 'Warning', failed: 'Failed', 'not-checked': 'Not checked', inapplicable: 'Not applicable',
};
export const checkListLabel = 'Checks';
