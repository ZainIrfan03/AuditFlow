import type { ReactNode } from 'react';
import { liveWorkspaceContent } from '../../constants/live-workspace';
import { signInRoute } from '../../constants/routes';
import { useWorkspace } from '../../contexts/workspace-context';
import { useSignOut } from '../../features/auth/hooks/useSession';
import { leaveDemoMode } from '../../lib/demo-mode';

/** Signs out of a real workspace, or leaves the sample one. */
export function ExitWorkspace({ icon }: { icon?: ReactNode }) {
  const { isLive } = useWorkspace();
  const signOut = useSignOut();
  const label = isLive ? liveWorkspaceContent.signOut : liveWorkspaceContent.exitDemo;
  const labelProps = icon ? { 'aria-label': label, title: label } : {};

  return isLive
    ? <button type="button" disabled={signOut.isPending} onClick={() => signOut.mutate()} {...labelProps}>{icon ?? label}</button>
    : <a href={signInRoute} onClick={leaveDemoMode} {...labelProps}>{icon ?? label}</a>;
}
