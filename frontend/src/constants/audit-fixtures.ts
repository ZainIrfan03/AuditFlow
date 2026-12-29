import type { AuditRun } from '../types/audit';

const evergreenCheckSets = { technical: 'technical-v1', local: 'local-v1', optimization: 'optimization-v1' } as const;

export const demoAuditRuns = [
  {
    id: 'audit-cedar-local',
    leadId: 'lead-cedar',
    scope: 'local',
    status: 'processing',
    requestedAt: '2026-11-25T09:30:00Z',
    modules: [
      {
        type: 'local', status: 'processing', checked: 2, total: 6, findings: [],
        note: 'The sample listing has been identified. Contact details are still being compared.',
      },
    ],
  },
  {
    id: 'audit-beacon-all',
    leadId: 'lead-beacon',
    scope: 'all',
    status: 'partial',
    requestedAt: '2026-11-25T08:15:00Z',
    report: 'partial',
    modules: [
      {
        type: 'technical', status: 'completed', checked: 10, total: 10, score: 87,
        findings: [{
          title: 'Homepage has no canonical URL',
          severity: 'medium',
          explanation: 'The homepage does not specify the preferred URL for this content.',
          recommendation: 'Add a canonical tag that points to the preferred homepage URL.',
          evidence: { source: 'https://beacon.example/', observedValue: 'No <link rel="canonical"> in the inspected document.' },
        }],
      },
      {
        type: 'local', status: 'not-checked', checked: 0, total: 6, findings: [],
        note: 'The available business details did not identify a public listing confidently. Confirm the business location or Maps link before reviewing this module.',
      },
      { type: 'optimization', status: 'completed', checked: 8, total: 8, score: 100, findings: [] },
    ],
  },
  {
    id: 'audit-evergreen-all',
    leadId: 'lead-evergreen',
    scope: 'all',
    status: 'completed',
    requestedAt: '2026-11-24T12:05:00Z',
    report: 'ready',
    modules: [
      {
        type: 'technical', status: 'completed', checked: 10, total: 10, checkSetId: evergreenCheckSets.technical, score: 84,
        findings: [{
          title: 'Homepage is missing a meta description',
          severity: 'medium',
          explanation: 'The homepage is missing a short summary that search engines can use in search results.',
          recommendation: 'Write a short summary that names your main service and service area.',
          evidence: { source: 'https://evergreen.example/', observedValue: 'No <meta name="description"> in the inspected document.' },
        }],
      },
      {
        type: 'local', status: 'completed', checked: 6, total: 6, checkSetId: evergreenCheckSets.local, score: 81,
        findings: [{
          title: 'Contact number differs from the business listing',
          severity: 'medium',
          explanation: 'The website and the matched public listing show different numbers for customer inquiries.',
          recommendation: 'Confirm the main business number and use it in both places.',
          evidence: { source: 'https://evergreen.example/contact', observedValue: 'Website: +1 202-555-0148. Sample listing: +1 202-555-0164.' },
        }],
      },
      {
        type: 'optimization', status: 'completed', checked: 8, total: 8, checkSetId: evergreenCheckSets.optimization, score: 76,
        findings: [{
          title: 'Large image slows the mobile homepage',
          severity: 'high',
          explanation: 'The main image is the largest asset in the sample mobile check.',
          recommendation: 'Serve an appropriately sized WebP image and reserve space for it in the layout.',
          evidence: { source: 'https://evergreen.example/', observedValue: 'Homepage hero image transfer size: 1.8 MB.' },
        }],
      },
    ],
  },
  {
    id: 'audit-evergreen-before',
    leadId: 'lead-evergreen',
    scope: 'all',
    status: 'completed',
    requestedAt: '2026-11-14T13:30:00Z',
    modules: [
      {
        type: 'technical', status: 'completed', checked: 10, total: 10, checkSetId: evergreenCheckSets.technical, score: 72,
        findings: [{
          title: 'Homepage has no canonical URL', severity: 'medium',
          explanation: 'The homepage is available without a declared preferred URL.',
          recommendation: 'Declare the preferred homepage URL with a canonical tag.',
          evidence: { source: 'https://evergreen.example/', observedValue: 'No canonical tag in the inspected document.' },
        }],
      },
      {
        type: 'local', status: 'completed', checked: 6, total: 6, checkSetId: evergreenCheckSets.local, score: 81,
        findings: [{
          title: 'Contact number differs from the business listing', severity: 'medium',
          explanation: 'The website and sample listing show different contact numbers.',
          recommendation: 'Use the same customer contact number in both places.',
          evidence: { source: 'https://evergreen.example/contact', observedValue: 'Website: +1 202-555-0148. Sample listing: +1 202-555-0164.' },
        }],
      },
      {
        type: 'optimization', status: 'completed', checked: 8, total: 8, checkSetId: evergreenCheckSets.optimization, score: 61,
        findings: [{
          title: 'Large image slows the mobile homepage', severity: 'high',
          explanation: 'The main image is the largest asset in the sample mobile check.',
          recommendation: 'Serve a smaller image sized for the mobile viewport.',
          evidence: { source: 'https://evergreen.example/', observedValue: 'Homepage hero image transfer size: 2.6 MB.' },
        }],
      },
    ],
  },
  {
    id: 'audit-summit-technical',
    leadId: 'lead-summit',
    scope: 'technical',
    status: 'completed',
    requestedAt: '2026-11-24T10:20:00Z',
    report: 'ready',
    modules: [
      {
        type: 'technical', status: 'completed', checked: 10, total: 10, score: 78,
        findings: [{
          title: 'A service link goes to a missing page',
          severity: 'high',
          explanation: 'Visitors who follow the roof repair link reach a page that is unavailable.',
          recommendation: 'Update the link to point to the current roof repair page.',
          evidence: { source: 'https://summit.example/services/roof-repair', observedValue: 'HTTP 404 from the URL linked on the services page.' },
        }],
      },
    ],
  },
  {
    id: 'audit-apex-optimization',
    leadId: 'lead-apex',
    scope: 'optimization',
    status: 'completed',
    requestedAt: '2026-11-23T11:45:00Z',
    report: 'ready',
    modules: [
      {
        type: 'optimization', status: 'completed', checked: 8, total: 8, score: 82,
        findings: [{
          title: 'The phone number is plain text on mobile',
          severity: 'low',
          explanation: 'Mobile visitors need to copy the number before calling the practice.',
          recommendation: 'Make the number a tap-to-call link on the contact page.',
          evidence: { source: 'https://apex.example/contact', observedValue: 'Phone number displayed without a tel: link.' },
        }],
      },
    ],
  },
  {
    id: 'audit-maple-all',
    leadId: 'lead-maple',
    scope: 'all',
    status: 'completed',
    requestedAt: '2026-11-22T14:00:00Z',
    report: 'ready',
    modules: [
      { type: 'technical', status: 'completed', checked: 10, total: 10, score: 100, findings: [] },
      { type: 'local', status: 'completed', checked: 6, total: 6, score: 100, findings: [] },
      { type: 'optimization', status: 'completed', checked: 8, total: 8, score: 100, findings: [] },
    ],
  },
  {
    id: 'audit-summit-optimization',
    leadId: 'lead-summit',
    scope: 'optimization',
    status: 'failed',
    requestedAt: '2026-11-22T09:10:00Z',
    modules: [
      {
        type: 'optimization', status: 'failed', checked: 0, total: 8, findings: [],
        note: 'The sample performance check timed out before it could verify any results.',
      },
    ],
  },
] as const satisfies readonly AuditRun[];
