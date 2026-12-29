import { CalendarDays, FileText, LayoutDashboard, ListChecks, Settings2, UsersRound } from 'lucide-react';
import type { LeadRecord } from '../types/lead';
import { appointmentsRoute, auditsRoute, dashboardRoute, leadsRoute, reportsRoute, settingsRoute } from './routes.ts';

export const workspaceNavigation = [
  { label: 'Overview', icon: LayoutDashboard, href: dashboardRoute, available: true },
  { label: 'Leads', icon: UsersRound, href: leadsRoute, available: true },
  { label: 'Audits', icon: ListChecks, href: auditsRoute, available: true },
  { label: 'Reports', icon: FileText, href: reportsRoute, available: true },
  { label: 'Appointments', icon: CalendarDays, href: appointmentsRoute, available: true },
  { label: 'Settings', icon: Settings2, href: settingsRoute, available: true },
];

export const dashboardContent = {
  workspaceSubtitle: 'Agency workspace',
  userRole: 'Agency user',
  navigationLabel: 'Workspace navigation',
  upcoming: 'Coming soon',
  sidebarNote: 'Your agency. One connected workflow.',
  overviewLabel: 'Overview',
  playDemoJourney: 'Play Demo Journey',
  breadcrumb: 'Workspace',
  searchPlaceholder: 'Search leads...',
  searchLabel: 'Search recent leads by business, contact, email, or website',
  clearSearch: 'Clear search',
  menuLabel: 'Open workspace navigation',
  closeMenu: 'Close workspace navigation',
  profileButton: 'Open profile menu',
  publicSite: 'View public website',
  previewLabel: 'Demo workspace',
  greeting: 'Welcome back',
  description: 'A clear view of your leads, audits, and next conversations.',
  addLead: 'Add New Lead',
  demoNotice: 'You’re exploring a sample workspace. All figures and activity below are demo data.',
  recentLeadsTitle: 'Recent leads',
  recentLeadsDescription: 'Your latest opportunities, all in one place.',
  viewAllLeads: 'View all leads',
  showLess: 'Show recent leads',
  searchResultsLabel: 'matching leads',
  leadsCountLabel: 'leads',
  businessColumn: 'Business',
  scopeColumn: 'Audit scope',
  stageColumn: 'CRM stage',
  pipelineTitle: 'Pipeline',
  pipelineDescription: 'Leads in each CRM stage.',
  statusColumn: 'Audit status',
  priorityColumn: 'Priority score',
  actionColumn: 'Details',
  viewLead: 'View lead',
  noResultsTitle: 'No leads found',
  noResultsDescription: 'Try another business name, contact, or website.',
  activityTitle: 'Recent activity',
  activityDescription: 'The latest steps in your pipeline.',
  sampleLabel: 'Sample',
  closeDialog: 'Close dialog',
};

export const dashboardStats = [
  { key: 'leads', label: 'Total leads', detail: 'In your workspace', icon: UsersRound },
  { key: 'auditsInProgress', label: 'Audits in progress', detail: 'Queued or running', icon: ListChecks },
  { key: 'awaitingApproval', label: 'Reports to approve', detail: 'Drafts waiting for your review', icon: FileText },
  { key: 'upcomingConsultations', label: 'Upcoming consultations', detail: 'Scheduled meetings', icon: CalendarDays },
] as const;

const leadDefaults = { phone: '', location: '', mapsUrl: '', source: 'Hosted form · demo' };
export const initialDashboardLeads: LeadRecord[] = [
  { ...leadDefaults, id: 'lead-evergreen', createdAt: '2026-11-14T13:29:00Z', businessName: 'Evergreen Plumbing', website: 'https://evergreen.example', contactName: 'Jordan Lee', email: 'jordan@evergreen.example', phone: '+1 202-555-0148', location: 'Denver, CO', auditScope: 'all' },
  { ...leadDefaults, id: 'lead-summit', createdAt: '2026-11-22T09:09:00Z', businessName: 'Summit Roofing', website: 'https://summit.example', contactName: 'Sam Wilson', email: 'sam@summit.example', phone: '+1 202-555-0119', auditScope: 'technical' },
  { ...leadDefaults, id: 'lead-cedar', createdAt: '2026-11-25T09:29:00Z', businessName: 'Cedar HVAC Solutions', website: 'https://cedar.example', contactName: 'Taylor Reed', email: 'taylor@cedar.example', location: 'Austin, TX', auditScope: 'local' },
  { ...leadDefaults, id: 'lead-apex', createdAt: '2026-11-23T11:44:00Z', businessName: 'Apex Dental Group', website: 'https://apex.example', contactName: 'Morgan Ellis', email: 'morgan@apex.example', phone: '+1 202-555-0133', location: 'Phoenix, AZ', auditScope: 'optimization', manualCategory: 'Clinic' },
  { ...leadDefaults, id: 'lead-beacon', createdAt: '2026-11-25T08:14:00Z', businessName: 'Beacon Law Associates', website: 'https://beacon.example', contactName: 'Casey Parker', email: 'casey@beacon.example', phone: '+1 202-555-0107', auditScope: 'all' },
  { ...leadDefaults, id: 'lead-maple', createdAt: '2026-11-22T13:59:00Z', businessName: 'Maple Wellness', website: 'https://maple.example', contactName: 'Avery Quinn', email: 'avery@maple.example', phone: '+1 202-555-0172', location: 'Portland, OR', auditScope: 'all' },
  { ...leadDefaults, id: 'lead-arch', createdAt: '2026-11-25T10:15:00Z', businessName: 'Arch Design Studio', website: 'https://arch.example', contactName: 'Jamie Chen', email: 'jamie@arch.example', auditScope: 'technical' },
];

export const dashboardSettings = { recentLeadLimit: 5, activityLimit: 5 };
