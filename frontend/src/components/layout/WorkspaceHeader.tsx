import { ChevronRight, CircleAlert, Menu, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dashboardContent } from '../../constants/dashboard';
import { attentionPath } from '../../constants/routes';
import { workflowContent } from '../../constants/workspace-workflow';
import { useWorkspace } from '../../contexts/workspace-context';
import { ExitWorkspace } from './ExitWorkspace';
import { getInitials } from '../../lib/initials';

interface WorkspaceHeaderProps { searchQuery: string; onSearchChange: (query: string) => void; onOpenSidebar: () => void; pageTitle?: string; hideSearch?: boolean }

export function WorkspaceHeader({ searchQuery, onSearchChange, onOpenSidebar, pageTitle = dashboardContent.overviewLabel, hideSearch = false }: WorkspaceHeaderProps) {
  const { isLive, workspaceSettings: { fullName } } = useWorkspace();
  return (
    <header className="workspace-header">
      <button className="workspace-mobile-menu" type="button" aria-label={dashboardContent.menuLabel} onClick={onOpenSidebar}><Menu size={20} /></button>
      <div className="workspace-breadcrumb"><span>{dashboardContent.breadcrumb}</span><ChevronRight size={13} /><strong>{pageTitle}</strong></div>
      {!hideSearch && <div className="workspace-search"><Search size={16} aria-hidden="true" /><input aria-label={dashboardContent.searchLabel} placeholder={dashboardContent.searchPlaceholder} value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} type="search" />{searchQuery && <button type="button" aria-label={dashboardContent.clearSearch} onClick={() => onSearchChange('')}><X size={14} /></button>}</div>}
      <div className="workspace-header-actions">{!isLive && <span className="workspace-preview-tag">{dashboardContent.previewLabel}</span>}<Link className="workspace-attention-link" to={attentionPath} aria-label={workflowContent.attention} title={workflowContent.attention}><CircleAlert size={18} aria-hidden="true" /><span>{workflowContent.attention}</span></Link><details className="workspace-popover"><summary className="workspace-user-avatar" aria-label={dashboardContent.profileButton}>{getInitials(fullName)}</summary><div className="workspace-popover-panel workspace-profile-menu"><strong>{fullName}</strong><span>{dashboardContent.userRole}</span><a href="/">{dashboardContent.publicSite}</a><ExitWorkspace /></div></details></div>
    </header>
  );
}
