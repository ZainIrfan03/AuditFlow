import { useId } from 'react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export function ManualLeadSection({ title, description, icon: Icon, children }: { title: string; description: string; icon: LucideIcon; children: ReactNode }) {
  const headingId = useId();

  return (
    <section className="manual-lead-panel" aria-labelledby={headingId}>
      <div className="manual-lead-panel-heading">
        <span className="manual-lead-icon"><Icon size={18} aria-hidden="true" /></span>
        <div><h2 id={headingId}>{title}</h2><p>{description}</p></div>
      </div>
      {children}
    </section>
  );
}
