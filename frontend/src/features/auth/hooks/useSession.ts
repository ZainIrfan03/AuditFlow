import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import type { Session } from '../../../types/api';
import { queryKeys } from '../../../constants/api';
import { setCsrfToken } from '../../../lib/api-client';
import { leaveDemoMode } from '../../../lib/demo-mode';
import { readSession, signIn, signOut } from '../../../services/auth-api';

/** Changes the account and drops cached records, so nobody sees another account's data. */
function replaceSession(queryClient: QueryClient, session: Session | null) {
  queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== queryKeys.session[0] });
  queryClient.setQueryData(queryKeys.session, session);
}

export function useSession(isEnabled = true) {
  return useQuery({ queryKey: queryKeys.session, queryFn: readSession, enabled: isEnabled, staleTime: Infinity, retry: false });
}

export function useSignIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signIn,
    onSuccess: (session) => {
      leaveDemoMode();
      replaceSession(queryClient, session);
    },
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      setCsrfToken('');
      replaceSession(queryClient, null);
    },
  });
}
