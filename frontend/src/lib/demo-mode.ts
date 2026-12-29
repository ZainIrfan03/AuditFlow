import { demoJourneyRoute } from '../constants/routes';

const demoModeKey = 'auditflow.demo';
export const demoSearch = '?demo=1';

/** The sample workspace is opened on purpose and stays open in that browser tab until the visitor exits. */
export function isDemoMode({ pathname, search }: { pathname: string; search: string }) {
  if (pathname === demoJourneyRoute || pathname.startsWith('/sample-report/') || new URLSearchParams(search).has('demo')) {
    sessionStorage.setItem(demoModeKey, 'on');
  }
  return sessionStorage.getItem(demoModeKey) === 'on';
}

export function leaveDemoMode() {
  sessionStorage.removeItem(demoModeKey);
}
