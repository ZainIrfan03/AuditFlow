import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { signInRoute } from '../../constants/routes';
import { LiveWorkspaceProvider } from '../../contexts/LiveWorkspaceProvider';
import { useSession } from '../../features/auth/hooks/useSession';
import { isDemoMode } from '../../lib/demo-mode';
import { PageLoading } from '../ui/PageLoading';
import { ServiceError } from '../ui/ServiceError';

/** Opens the sample workspace when it was requested, otherwise the signed-in workspace. */
export function WorkspaceGate() {
  const location = useLocation();
  const isDemo = isDemoMode(location);
  const session = useSession(!isDemo);

  if (isDemo) return <Outlet />;
  if (session.isPending) return <PageLoading />;
  if (session.isError) return <ServiceError error={session.error} onRetry={() => void session.refetch()} />;
  if (!session.data) return <Navigate to={signInRoute} replace state={{ from: `${location.pathname}${location.search}` }} />;
  return <LiveWorkspaceProvider><Outlet /></LiveWorkspaceProvider>;
}
