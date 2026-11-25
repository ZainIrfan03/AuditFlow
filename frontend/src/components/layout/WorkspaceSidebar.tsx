import { LogOut, PanelLeftClose } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { BrandLink } from '../ui/BrandLink';
import { dashboardContent, workspaceNavigation } from '../../constants/dashboard';

export function WorkspaceSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { pathname } = useLocation();
  return (
    <>
      {isOpen && <button className="workspace-nav-overlay" aria-label={dashboardContent.closeMenu} onClick={onClose} />}
      <aside className={`workspace-sidebar ${isOpen ? 'is-open' : ''}`}>
        <div className="workspace-brand"><BrandLink /><button className="sidebar-close" type="button" onClick={onClose} aria-label={dashboardContent.closeMenu}><PanelLeftClose size={20} /></button></div>
        <div className="workspace-identity"><span>{dashboardContent.workspaceInitials}</span><div><strong>{dashboardContent.workspaceName}</strong><p>{dashboardContent.workspaceSubtitle}</p></div></div>
        <nav className="workspace-navigation" aria-label={dashboardContent.navigationLabel}>
          {workspaceNavigation.map(({ label, icon: Icon, available, ...navigationItem }) => available && 'href' in navigationItem ? <NavLink key={label} to={navigationItem.href!} className={({ isActive }) => isActive || navigationItem.href === '/leads' && pathname.startsWith('/leads/') ? 'is-active' : ''} onClick={onClose} end><Icon size={18} /><span>{label}</span></NavLink> : <button key={label} disabled title={dashboardContent.upcoming}><Icon size={18} /><span>{label}</span><span className="nav-upcoming">{dashboardContent.upcoming}</span></button>)}
        </nav>
        <div className="sidebar-bottom"><p>{dashboardContent.sidebarNote}</p><div className="sidebar-user"><span className="workspace-user-avatar">{dashboardContent.userInitials}</span><div><strong>{dashboardContent.userName}</strong><span>{dashboardContent.userRole}</span></div><a href="/login" aria-label={dashboardContent.exitLabel} title={dashboardContent.exitLabel}><LogOut size={17} /></a></div></div>
      </aside>
    </>
  );
}
