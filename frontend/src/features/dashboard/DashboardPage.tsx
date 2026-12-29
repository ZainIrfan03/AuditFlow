import { useEffect } from 'react';
import { Info, Play } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { dashboardContent } from '../../constants/dashboard';
import { demoJourneyRoute } from '../../constants/routes';
import { useDashboardPreview } from './hooks/useDashboardPreview';
import { DashboardStats } from './components/DashboardStats';
import { NeedsAttention } from './components/NeedsAttention';
import { RecentLeads } from './components/RecentLeads';
import { RecentActivity } from './components/RecentActivity';
import { LeadDetailsDrawer } from '../leads/components/LeadDetailsDrawer';
import './styles/dashboard.css';

export function DashboardPage() {
  const dashboard = useDashboardPreview();
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash !== '#needs-attention') return;
    const attention = document.getElementById('needs-attention');
    attention?.scrollIntoView({ block: 'start' });
    attention?.focus({ preventScroll: true });
  }, [hash, key]);

  return (
    <WorkspaceLayout searchQuery={dashboard.searchQuery} onSearchChange={dashboard.setSearchQuery}>
      <header className="dashboard-page-heading">
        <div>
          <span>{dashboardContent.overviewLabel}</span>
          <h1>{dashboardContent.greeting}, {dashboard.firstName}</h1>
          <p>{dashboardContent.description}</p>
        </div>
        <Link className="button button--primary dashboard-demo-action" to={demoJourneyRoute}>
          <Play size={16} aria-hidden="true" />{dashboardContent.playDemoJourney}
        </Link>
      </header>
      <p className="dashboard-demo-notice"><Info size={15} />{dashboardContent.demoNotice}</p>
      <DashboardStats summary={dashboard.summary} />
      <NeedsAttention />
      <div className="dashboard-content-grid">
        <RecentLeads leads={dashboard.filteredLeads} searchQuery={dashboard.searchQuery} onSelectLead={dashboard.setSelectedLead} />
        <RecentActivity activity={dashboard.activity} />
      </div>
      {dashboard.selectedLead && <LeadDetailsDrawer lead={dashboard.selectedLead} onClose={() => dashboard.setSelectedLead(null)} />}
    </WorkspaceLayout>
  );
}
