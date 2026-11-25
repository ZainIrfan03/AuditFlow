import { dashboardStats } from '../../../constants/dashboard';
import type { getDashboardSummary } from '../lib/dashboard-summary';

export function DashboardStats({ summary }: { summary: ReturnType<typeof getDashboardSummary> }) {
  return <div className="dashboard-stats">{dashboardStats.map(({ key, label, detail, icon: Icon }) => <article className="dashboard-stat" key={key}><div className="dashboard-stat-top"><h2>{label}</h2><span><Icon size={19} aria-hidden="true" /></span></div><strong>{String(summary[key]).padStart(2, '0')}</strong><p>{detail}</p></article>)}</div>;
}
