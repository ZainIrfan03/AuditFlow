import type { ReactNode } from 'react';
import '../../styles/status-badge.css';

export function StatusBadge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'success' | 'warning' | 'danger' | 'neutral' | 'info' }) {
  return <span className={`status-badge status-badge--${tone}`}>{children}</span>;
}
