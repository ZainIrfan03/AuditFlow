import { useState } from 'react';
import type { ReactNode } from 'react';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { WorkspaceHeader } from './WorkspaceHeader';
import { dashboardContent } from '../../constants/dashboard';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import '../../styles/workspace.css';

interface WorkspaceLayoutProps { children: ReactNode; searchQuery: string; onSearchChange: (query: string) => void; pageTitle?: string; hideSearch?: boolean }

export function WorkspaceLayout({ children, searchQuery, onSearchChange, pageTitle = dashboardContent.overviewLabel, hideSearch }: WorkspaceLayoutProps) {
  useDocumentTitle(pageTitle);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return <div className="workspace-layout" onKeyDown={(event) => { if (event.key === 'Escape') setIsSidebarOpen(false); }}><a href="#workspace-main" className="skip-link">Skip to content</a><WorkspaceSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} /><div className="workspace-main-column"><WorkspaceHeader searchQuery={searchQuery} onSearchChange={onSearchChange} onOpenSidebar={() => setIsSidebarOpen(true)} pageTitle={pageTitle} hideSearch={hideSearch} /><main id="workspace-main" className="workspace-main">{children}</main></div></div>;
}
