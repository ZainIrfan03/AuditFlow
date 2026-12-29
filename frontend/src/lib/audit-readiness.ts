import type { AuditModuleType } from '../types/audit';
import type { AuditScope } from '../types/lead';

interface AuditReadinessInput {
  website: string;
  location: string;
  mapsUrl: string;
  auditScope: AuditScope;
}

export const auditModuleTypes = ['technical', 'local', 'optimization'] as const;
const allowedPorts = ['', '80', '443'];

export function isHttpUrl(value: string) {
  try {
    const trimmedValue = value.trim();
    if (!/^https?:\/\//i.test(trimmedValue)) return false;
    const url = new URL(trimmedValue);
    return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password && allowedPorts.includes(url.port);
  } catch {
    return false;
  }
}

export function isGoogleMapsUrl(value: string) {
  if (!isHttpUrl(value)) return false;
  const { hostname, pathname } = new URL(value.trim());
  if (hostname === 'maps.app.goo.gl' || hostname === 'g.page') return pathname.length > 1;
  if (/^maps\.google\.(?:com|[a-z]{2}|(?:com|co)\.[a-z]{2})$/.test(hostname)) return true;
  const isGoogleDomain = /^(?:www\.)?google\.(?:com|[a-z]{2}|(?:com|co)\.[a-z]{2})$/.test(hostname);
  return isGoogleDomain && (pathname === '/maps' || pathname.startsWith('/maps/'));
}

export function getAuditReadiness(
  { website, location, mapsUrl, auditScope }: AuditReadinessInput, availableModules: readonly AuditModuleType[] = auditModuleTypes,
) {
  const modules: readonly AuditModuleType[] = auditScope === 'all' ? auditModuleTypes : [auditScope];
  const hasWebsite = isHttpUrl(website);
  const hasLocation = Boolean(location.trim()) || isGoogleMapsUrl(mapsUrl);

  return modules.map((type) => ({
    type,
    missing: !availableModules.includes(type) ? 'unavailable' as const : !hasWebsite ? 'website' as const : type === 'local' && !hasLocation ? 'location' as const : null,
  }));
}
