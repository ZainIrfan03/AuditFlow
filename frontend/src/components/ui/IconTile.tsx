import type { LucideIcon } from 'lucide-react';

export function IconTile({ icon: Icon, className = '' }: { icon: LucideIcon; className?: string }) {
  return <span className={`icon-tile ${className}`}><Icon size={25} strokeWidth={1.9} aria-hidden="true" /></span>;
}
