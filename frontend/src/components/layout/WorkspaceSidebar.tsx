import { LogOut, PanelLeftClose } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { BrandLink } from '../ui/BrandLink';
import { dashboardContent, workspaceNavigation } from '../../constants/dashboard';
import { useWorkspacePreview } from '../../contexts/WorkspacePreviewContext';
import { getInitials } from '../../lib/initials';

export function WorkspaceSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { leadFormConfiguration: { agencyName }, workspaceSettings: { fullName } } = useWorkspacePreview();
  return (
    <>
      {isOpen && <button className="workspace-nav-overlay" aria-label={dashboardContent.closeMenu} onClick={onClose} />}
      <aside className={`workspace-sidebar ${isOpen ? 'is-open' : ''}`}>
        <div className="workspace-brand"><BrandLink /><button className="sidebar-close" type="button" onClick={onClose} aria-label={dashboardContent.closeMenu}><PanelLeftClose size={20} /></button></div>
        <div className="workspace-identity"><span>{getInitials(agencyName)}</span><div><strong>{agencyName}</strong><p>{dashboardContent.workspaceSubtitle}</p></div></div>
        <nav className="workspace-navigation" aria-label={dashboardContent.navigationLabel}>
          {workspaceNavigation.map(({ label, icon: Icon, available, ...navigationItem }) => available && 'href' in navigationItem ? <NavLink key={label} to={navigationItem.href!} className={({ isActive }) => isActive ? 'is-active' : ''} onClick={onClose}><Icon size={18} /><span>{label}</span></NavLink> : <button key={label} disabled title={dashboardContent.upcoming}><Icon size={18} /><span>{label}</span><span className="nav-upcoming">{dashboardContent.upcoming}</span></button>)}
        </nav>
        <div className="sidebar-bottom"><p>{dashboardContent.sidebarNote}</p><div className="sidebar-user"><span className="workspace-user-avatar">{getInitials(fullName)}</span><div><strong>{fullName}</strong><span>{dashboardContent.userRole}</span></div><a href="/login" aria-label={dashboardContent.exitLabel} title={dashboardContent.exitLabel}><LogOut size={17} /></a></div></div>
      </aside>
    </>
  );
}
