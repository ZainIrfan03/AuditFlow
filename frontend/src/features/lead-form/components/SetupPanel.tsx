import { useId } from 'react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export function SetupPanel({ title, description, icon: Icon, step, children }: { title: string; description?: string; icon: LucideIcon; step: string; children: ReactNode }) {
  const headingId = useId();
  return <section className="lead-setup-panel" aria-labelledby={headingId}><div className="lead-setup-panel-heading"><span className="setup-panel-icon"><Icon size={18} aria-hidden="true" /></span><div><h2 id={headingId}>{title}</h2>{description && <p>{description}</p>}</div><span className="setup-panel-number">{step}</span></div>{children}</section>;
}
