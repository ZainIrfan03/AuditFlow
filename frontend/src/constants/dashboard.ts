import { CalendarDays, CircleCheck, FileText, LayoutDashboard, ListChecks, Settings2, UsersRound, UserPlus } from 'lucide-react';
import type { Lead } from '../types/lead';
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
  userRole: 'Workspace owner',
  navigationLabel: 'Workspace navigation',
  upcoming: 'Coming soon',
  sidebarNote: 'Your agency. One connected workflow.',
  exitLabel: 'Exit preview',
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
  leadsCountLabel: 'leads in this preview',
  businessColumn: 'Business',
  scopeColumn: 'Audit scope',
  statusColumn: 'Audit status',
  priorityColumn: 'Priority',
  actionColumn: 'Details',
  viewLead: 'View lead',
  noResultsTitle: 'No leads found',
  noResultsDescription: 'Try another business name, contact, or website.',
  activityTitle: 'Recent activity',
  activityDescription: 'The latest steps in your sample pipeline.',
  sampleLabel: 'Sample',
  activityFooter: 'Updates will sync when your backend is connected.',
  leadSaved: 'Demo lead added. It will stay here until you refresh.',
  justNow: 'Just now',
  newLeadActivity: 'Lead added',
  newLeadActivityDescription: 'was added manually to the sample workspace.',
  closeDialog: 'Close dialog',
};

export const dashboardStats = [
  { key: 'leads', label: 'Total leads', detail: 'In your sample workspace', icon: UsersRound },
  { key: 'audits', label: 'Completed audits', detail: 'Finished audit runs', icon: CircleCheck },
  { key: 'reports', label: 'Reports ready', detail: 'Available client reports', icon: FileText },
  { key: 'bookings', label: 'Booked consultations', detail: 'Verified sample bookings', icon: CalendarDays },
] as const;

export interface DashboardActivity { id: string; type: 'booking' | 'report' | 'audit' | 'lead'; title: string; description: string; time: string }
export const activityIcons = { booking: CalendarDays, report: FileText, audit: CircleCheck, lead: UserPlus };

export const initialDashboardActivity: DashboardActivity[] = [
  { id: 'activity-booking', type: 'booking', title: 'Consultation booked', description: 'Evergreen Plumbing · Discovery call', time: '18 min ago' },
  { id: 'activity-report', type: 'report', title: 'Report generated', description: 'Summit Roofing · Branded report ready', time: '1 hr ago' },
  { id: 'activity-audit', type: 'audit', title: 'Website audit completed', description: 'Apex Dental Group · Findings available', time: '2 hr ago' },
  { id: 'activity-lead', type: 'lead', title: 'New lead received', description: 'Cedar HVAC · Agency lead form', time: '3 hr ago' },
];

const leadDefaults = { phone: '', location: '', mapsUrl: '', source: 'Hosted form · demo' };
export const initialDashboardLeads: Lead[] = [
  { ...leadDefaults, id: 'lead-evergreen', businessName: 'Evergreen Plumbing', website: 'https://evergreen.example', contactName: 'Jordan Lee', email: 'jordan@evergreen.example', auditScope: 'all', auditStatus: 'completed', priority: 'high', crmStage: 'Meeting Booked', reportReady: true, consultationBooked: true },
  { ...leadDefaults, id: 'lead-summit', businessName: 'Summit Roofing', website: 'https://summit.example', contactName: 'Sam Wilson', email: 'sam@summit.example', auditScope: 'technical', auditStatus: 'completed', priority: 'medium', crmStage: 'Report Ready', reportReady: true, consultationBooked: false },
  { ...leadDefaults, id: 'lead-cedar', businessName: 'Cedar HVAC Solutions', website: 'https://cedar.example', contactName: 'Taylor Reed', email: 'taylor@cedar.example', auditScope: 'local', auditStatus: 'processing', priority: 'not-scored', crmStage: 'Audit Running', reportReady: false, consultationBooked: false },
  { ...leadDefaults, id: 'lead-apex', businessName: 'Apex Dental Group', website: 'https://apex.example', contactName: 'Morgan Ellis', email: 'morgan@apex.example', auditScope: 'optimization', auditStatus: 'completed', priority: 'high', crmStage: 'Report Ready', reportReady: true, consultationBooked: false },
  { ...leadDefaults, id: 'lead-beacon', businessName: 'Beacon Law Associates', website: 'https://beacon.example', contactName: 'Casey Parker', email: 'casey@beacon.example', auditScope: 'all', auditStatus: 'partial', priority: 'medium', crmStage: 'Review Needed', reportReady: false, consultationBooked: false },
  { ...leadDefaults, id: 'lead-maple', businessName: 'Maple Wellness', website: 'https://maple.example', contactName: 'Avery Quinn', email: 'avery@maple.example', auditScope: 'all', auditStatus: 'completed', priority: 'medium', crmStage: 'Meeting Booked', reportReady: true, consultationBooked: true },
  { ...leadDefaults, id: 'lead-arch', businessName: 'Arch Design Studio', website: 'https://arch.example', contactName: 'Jamie Chen', email: 'jamie@arch.example', auditScope: 'technical', auditStatus: 'not-started', priority: 'not-scored', crmStage: 'New lead', reportReady: false, consultationBooked: false },
];

export const dashboardSettings = { recentLeadLimit: 5, activityLimit: 5 };
