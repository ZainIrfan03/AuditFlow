import type { ReportState } from '../types/report';

export const demoReportStates: Readonly<Partial<Record<string, ReportState>>> = {
  'audit-beacon-all': { generatedAt: '2026-11-25T08:20:00Z', status: 'draft', emailStatus: 'not-sent' },
  'audit-evergreen-all': { generatedAt: '2026-11-24T12:10:00Z', status: 'published', emailStatus: 'accepted', approvedAt: '2026-11-24T12:30:00Z', emailedAt: '2026-11-24T12:31:00Z' },
  'audit-summit-technical': { generatedAt: '2026-11-24T10:25:00Z', status: 'approved', emailStatus: 'failed', approvedAt: '2026-11-24T11:00:00Z', emailedAt: '2026-11-24T11:01:00Z' },
  'audit-apex-optimization': { generatedAt: '2026-11-23T11:50:00Z', status: 'published', emailStatus: 'accepted', approvedAt: '2026-11-23T13:00:00Z', emailedAt: '2026-11-23T13:01:00Z' },
  'audit-maple-all': { generatedAt: '2026-11-22T14:05:00Z', status: 'published', emailStatus: 'accepted', approvedAt: '2026-11-22T15:00:00Z', emailedAt: '2026-11-22T15:01:00Z' },
};
