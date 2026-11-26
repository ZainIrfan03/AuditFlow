import { Bell, ChevronRight, Menu, Search, X } from 'lucide-react';
import { dashboardContent } from '../../constants/dashboard';
import type { DashboardActivity } from '../../constants/dashboard';
import { useWorkspacePreview } from '../../contexts/WorkspacePreviewContext';
import { getInitials } from '../../lib/initials';

interface WorkspaceHeaderProps { searchQuery: string; onSearchChange: (query: string) => void; onOpenSidebar: () => void; activity: DashboardActivity[]; pageTitle?: string; hideSearch?: boolean }

export function WorkspaceHeader({ searchQuery, onSearchChange, onOpenSidebar, activity, pageTitle = dashboardContent.overviewLabel, hideSearch = false }: WorkspaceHeaderProps) {
  const { workspaceSettings: { fullName } } = useWorkspacePreview();
  return (
    <header className="workspace-header">
      <button className="workspace-mobile-menu" type="button" aria-label={dashboardContent.menuLabel} onClick={onOpenSidebar}><Menu size={20} /></button>
      <div className="workspace-breadcrumb"><span>{dashboardContent.breadcrumb}</span><ChevronRight size={13} /><strong>{pageTitle}</strong></div>
      {!hideSearch && <div className="workspace-search"><Search size={16} aria-hidden="true" /><input aria-label={dashboardContent.searchLabel} placeholder={dashboardContent.searchPlaceholder} value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} type="search" />{searchQuery && <button type="button" aria-label={dashboardContent.clearSearch} onClick={() => onSearchChange('')}><X size={14} /></button>}</div>}
      <div className="workspace-header-actions"><span className="workspace-preview-tag">{dashboardContent.previewLabel}</span><details className="workspace-popover"><summary aria-label={dashboardContent.activityButton}><Bell size={19} /></summary><div className="workspace-popover-panel"><h3>{dashboardContent.activityTitle}</h3>{activity.slice(0, 3).map((activityItem) => <div className="notification-item" key={activityItem.id}><strong>{activityItem.title}</strong><p>{activityItem.description}</p><span>{activityItem.time}</span></div>)}</div></details><details className="workspace-popover"><summary className="workspace-user-avatar" aria-label={dashboardContent.profileButton}>{getInitials(fullName)}</summary><div className="workspace-popover-panel workspace-profile-menu"><strong>{fullName}</strong><span>{dashboardContent.userRole}</span><a href="/">{dashboardContent.publicSite}</a><a href="/login">{dashboardContent.exitLabel}</a></div></details></div>
    </header>
  );
}
