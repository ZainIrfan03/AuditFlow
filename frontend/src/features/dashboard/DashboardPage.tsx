import { Info } from 'lucide-react';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { dashboardContent } from '../../constants/dashboard';
import { useDashboardPreview } from './hooks/useDashboardPreview';
import { DashboardStats } from './components/DashboardStats';
import { RecentLeads } from './components/RecentLeads';
import { RecentActivity } from './components/RecentActivity';
import { LeadDetailsDrawer } from '../leads/components/LeadDetailsDrawer';
import './styles/dashboard.css';

export function DashboardPage() {
  const dashboard = useDashboardPreview();

  return <WorkspaceLayout searchQuery={dashboard.searchQuery} onSearchChange={dashboard.setSearchQuery} activity={dashboard.activity}><div className="dashboard-page-heading"><div><span>{dashboardContent.overviewLabel}</span><h1>{dashboardContent.greeting}, {dashboard.firstName}</h1><p>{dashboardContent.description}</p></div></div><p className="dashboard-demo-notice"><Info size={15} />{dashboardContent.demoNotice}</p><DashboardStats summary={dashboard.summary} /><div className="dashboard-content-grid"><RecentLeads leads={dashboard.filteredLeads} searchQuery={dashboard.searchQuery} onSelectLead={dashboard.setSelectedLead} /><RecentActivity activity={dashboard.activity} /></div>{dashboard.selectedLead && <LeadDetailsDrawer lead={dashboard.selectedLead} onClose={() => dashboard.setSelectedLead(null)} />}</WorkspaceLayout>;
}
