import { createModuleResult } from '../lib/audit-scoring.ts';
import type { AuditFinding, AuditRun } from '../types/audit';

const listingPhoneFinding: AuditFinding = {
  code: 'LS-02',
  title: 'Contact number differs from the business listing',
  severity: 'medium',
  explanation: 'The website and the matched public listing show different numbers for customer inquiries.',
  recommendation: 'Confirm the main business number and use it in both places.',
  evidence: { source: 'https://evergreen.example/contact', observedValue: 'Website: +1 202-555-0148. Sample listing: +1 202-555-0164.' },
};

/** Ordered from newest to oldest. Scores, coverage, and module statuses are calculated from the check states. */
export const demoAuditRuns: readonly AuditRun[] = [
  {
    id: 'audit-cedar-local',
    leadId: 'lead-cedar',
    scope: 'local',
    status: 'running',
    requestedAt: '2026-11-25T09:30:00Z',
    modules: [
      {
        type: 'local', status: 'running', checked: 1, total: 6, findings: [],
        checks: [{ code: 'LS-01', state: 'passed' }],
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
    finishedAt: '2026-11-25T08:19:00Z',
    report: 'partial',
    category: { name: 'Law Firm', source: 'model' },
    modules: [
      createModuleResult('technical', { 'TS-06': 'warning' }, {
        findings: [{
          code: 'TS-06',
          title: 'Homepage has no canonical URL',
          severity: 'medium',
          explanation: 'The homepage does not specify the preferred URL for this content.',
          recommendation: 'Add a canonical tag that points to the preferred homepage URL.',
          evidence: { source: 'https://beacon.example/', observedValue: 'No <link rel="canonical"> in the inspected document.' },
        }],
      }),
      createModuleResult('local', {
        'LS-01': 'warning', 'LS-02': 'inapplicable', 'LS-03': 'inapplicable', 'LS-04': 'inapplicable', 'LS-05': 'inapplicable',
      }, {
        note: 'No business location was provided, so the public listing lookup was skipped.',
        findings: [{
          code: 'LS-01',
          title: 'Public listing was not looked up',
          severity: 'low',
          explanation: 'We need the business location to match the right public listing.',
          recommendation: 'Share the business address so the listing can be reviewed.',
          evidence: { source: 'Lead details', observedValue: 'Business location not provided.' },
        }],
      }),
      createModuleResult('optimization', { 'WO-02': 'not-checked', 'WO-08': 'failed' }, {
        category: 'Law Firm',
        note: 'Field Core Web Vitals are not available for this site, so that check was not completed.',
        findings: [{
          code: 'WO-08',
          title: 'No way to request a consultation online',
          severity: 'high',
          explanation: 'Visitors cannot find a form or link to request a consultation.',
          recommendation: 'Add a consultation request link to the homepage and main menu.',
          evidence: { source: 'https://beacon.example/', observedValue: 'No verified booking or quote link on the inspected pages.' },
        }],
      }),
    ],
  },
  {
    id: 'audit-evergreen-all',
    leadId: 'lead-evergreen',
    scope: 'all',
    status: 'completed',
    requestedAt: '2026-11-24T12:05:00Z',
    finishedAt: '2026-11-24T12:09:00Z',
    report: 'ready',
    category: { name: 'Other', source: 'general' },
    modules: [
      createModuleResult('technical', { 'TS-02': 'failed' }, {
        findings: [{
          code: 'TS-02',
          title: 'Homepage is missing a meta description',
          severity: 'medium',
          explanation: 'The homepage is missing a short summary that search engines can use in search results.',
          recommendation: 'Write a short summary that names your main service and service area.',
          evidence: { source: 'https://evergreen.example/', observedValue: 'No <meta name="description"> in the inspected document.' },
        }],
      }),
      createModuleResult('local', { 'LS-02': 'warning' }, { findings: [listingPhoneFinding] }),
      createModuleResult('optimization', { 'WO-01': 'failed' }, {
        findings: [{
          code: 'WO-01',
          title: 'Large image slows the mobile homepage',
          severity: 'high',
          explanation: 'The main image is the largest asset in the sample mobile check.',
          recommendation: 'Serve an appropriately sized WebP image and reserve space for it in the layout.',
          evidence: { source: 'https://evergreen.example/', observedValue: 'Mobile performance: 46 / 100. Homepage hero image transfer size: 1.8 MB.' },
        }],
      }),
    ],
  },
  {
    id: 'audit-summit-technical',
    leadId: 'lead-summit',
    scope: 'technical',
    status: 'completed',
    requestedAt: '2026-11-24T10:20:00Z',
    finishedAt: '2026-11-24T10:24:00Z',
    report: 'ready',
    category: { name: 'Other', source: 'general' },
    modules: [
      createModuleResult('technical', { 'TS-01': 'failed', 'TS-08': 'warning', 'TS-10': 'failed' }, {
        findings: [
          {
            code: 'TS-10',
            title: 'A service link goes to a missing page',
            severity: 'high',
            explanation: 'Visitors who follow the roof repair link reach a page that is unavailable.',
            recommendation: 'Update the link to point to the current roof repair page.',
            evidence: { source: 'https://summit.example/services/roof-repair', observedValue: 'HTTP 404 from the URL linked on the services page.' },
          },
          {
            code: 'TS-01',
            title: 'Homepage has no title',
            severity: 'high',
            explanation: 'Browsers and search engines have no page name to show for the homepage.',
            recommendation: 'Add a title of 30 to 60 characters that names the business and its main service.',
            evidence: { source: 'https://summit.example/', observedValue: 'No <title> text in the inspected document.' },
          },
          {
            code: 'TS-08',
            title: 'No sitemap was found',
            severity: 'low',
            explanation: 'A sitemap lists the pages that search engines should know about.',
            recommendation: 'Publish a sitemap and reference it from robots.txt.',
            evidence: { source: 'https://summit.example/sitemap.xml', observedValue: 'Not listed in robots.txt or available at /sitemap.xml.' },
          },
        ],
      }),
    ],
  },
  {
    id: 'audit-apex-optimization',
    leadId: 'lead-apex',
    scope: 'optimization',
    status: 'completed',
    requestedAt: '2026-11-23T11:45:00Z',
    finishedAt: '2026-11-23T11:49:00Z',
    report: 'ready',
    category: { name: 'Clinic', source: 'manual' },
    modules: [
      createModuleResult('optimization', { 'WO-01': 'warning', 'WO-08': 'failed' }, {
        category: 'Clinic',
        findings: [
          {
            code: 'WO-08',
            title: 'Patients cannot request an appointment online',
            severity: 'high',
            explanation: 'The inspected pages have no working form or link for booking a visit.',
            recommendation: 'Add an appointment request link to the homepage and contact page.',
            evidence: { source: 'https://apex.example/contact', observedValue: 'No verified booking link or form on the inspected pages.' },
          },
          {
            code: 'WO-01',
            title: 'The homepage loads slowly on mobile',
            severity: 'medium',
            explanation: 'The sample mobile test scored below the recommended level.',
            recommendation: 'Compress large images and delay scripts that are not needed at first.',
            evidence: { source: 'https://apex.example/', observedValue: 'Mobile performance: 72 / 100.' },
          },
        ],
      }),
    ],
  },
  {
    id: 'audit-maple-all',
    leadId: 'lead-maple',
    scope: 'all',
    status: 'completed',
    requestedAt: '2026-11-22T14:00:00Z',
    finishedAt: '2026-11-22T14:04:00Z',
    report: 'ready',
    category: { name: 'Salon', source: 'model' },
    modules: [
      createModuleResult('technical', {}, { findings: [] }),
      createModuleResult('local', {}, { findings: [] }),
      createModuleResult('optimization', {}, { category: 'Salon', findings: [] }),
    ],
  },
  {
    id: 'audit-summit-optimization',
    leadId: 'lead-summit',
    scope: 'optimization',
    status: 'failed',
    requestedAt: '2026-11-22T09:10:00Z',
    finishedAt: '2026-11-22T09:14:00Z',
    modules: [
      createModuleResult('optimization', {
        'WO-01': 'not-checked', 'WO-02': 'not-checked', 'WO-03': 'not-checked', 'WO-04': 'not-checked',
        'WO-05': 'not-checked', 'WO-06': 'not-checked', 'WO-07': 'not-checked',
      }, { findings: [], note: 'The sample website timed out before any check could be completed.' }),
    ],
  },
  {
    id: 'audit-evergreen-before',
    leadId: 'lead-evergreen',
    scope: 'all',
    status: 'completed',
    requestedAt: '2026-11-14T13:30:00Z',
    finishedAt: '2026-11-14T13:34:00Z',
    category: { name: 'Other', source: 'general' },
    modules: [
      createModuleResult('technical', { 'TS-06': 'warning' }, {
        findings: [{
          code: 'TS-06',
          title: 'Homepage has no canonical URL',
          severity: 'medium',
          explanation: 'The homepage is available without a declared preferred URL.',
          recommendation: 'Declare the preferred homepage URL with a canonical tag.',
          evidence: { source: 'https://evergreen.example/', observedValue: 'No canonical tag in the inspected document.' },
        }],
      }),
      createModuleResult('local', { 'LS-02': 'warning' }, { findings: [listingPhoneFinding] }),
      createModuleResult('optimization', { 'WO-01': 'failed', 'WO-05': 'warning' }, {
        findings: [
          {
            code: 'WO-01',
            title: 'Large image slows the mobile homepage',
            severity: 'high',
            explanation: 'The main image is the largest asset in the sample mobile check.',
            recommendation: 'Serve a smaller image sized for the mobile viewport.',
            evidence: { source: 'https://evergreen.example/', observedValue: 'Mobile performance: 38 / 100. Homepage hero image transfer size: 2.6 MB.' },
          },
          {
            code: 'WO-05',
            title: 'The homepage is heavy to download',
            severity: 'low',
            explanation: 'Visitors on slower connections wait longer for the page.',
            recommendation: 'Reduce image sizes to bring the page under 3 MB.',
            evidence: { source: 'https://evergreen.example/', observedValue: 'Total page transfer: 3.9 MB.' },
          },
        ],
      }),
    ],
  },
];
