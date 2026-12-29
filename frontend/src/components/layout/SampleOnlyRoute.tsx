import { Clock3 } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { liveWorkspaceContent } from '../../constants/live-workspace';
import { useWorkspace } from '../../contexts/workspace-context';
import { demoSearch } from '../../lib/demo-mode';
import { WorkspaceLayout } from './WorkspaceLayout';

/** Keeps sample reports and bookings out of a real workspace until those services exist. */
export function SampleOnlyRoute({ title, path }: { title: string; path: string }) {
  if (!useWorkspace().isLive) return <Outlet />;

  return (
    <WorkspaceLayout pageTitle={title} searchQuery="" onSearchChange={() => {}} hideSearch>
      <section className="workspace-pending">
        <Clock3 size={26} aria-hidden="true" />
        <span>{liveWorkspaceContent.pendingEyebrow}</span>
        <h1>{title}</h1>
        <p>{liveWorkspaceContent.pendingDescription}</p>
        <Link className="button button--secondary" to={`${path}${demoSearch}`} target="_blank" rel="noopener">{liveWorkspaceContent.openSample}</Link>
      </section>
    </WorkspaceLayout>
  );
}
