import type { DemoReportMetadata } from '../types/report';

export const demoReportMetadata: Readonly<Partial<Record<string, DemoReportMetadata>>> = {
  'audit-beacon-all': { generatedAt: '2026-11-25T08:45:00Z', emailStatus: 'held' },
  'audit-evergreen-all': { generatedAt: '2026-11-24T12:17:00Z', emailStatus: 'sent' },
  'audit-summit-technical': { generatedAt: '2026-11-24T10:31:00Z', emailStatus: 'failed' },
  'audit-apex-optimization': { generatedAt: '2026-11-23T11:58:00Z', emailStatus: 'pending' },
  'audit-maple-all': { generatedAt: '2026-11-22T14:10:00Z', emailStatus: 'sent' },
};
