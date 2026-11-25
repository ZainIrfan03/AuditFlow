import { activityIcons, dashboardContent, dashboardSettings } from '../../../constants/dashboard';
import type { DashboardActivity } from '../../../constants/dashboard';

export function RecentActivity({ activity }: { activity: DashboardActivity[] }) {
  return <section className="dashboard-panel activity-panel" aria-labelledby="dashboard-activity-heading"><div className="dashboard-panel-heading"><div><h2 id="dashboard-activity-heading">{dashboardContent.activityTitle}</h2><p>{dashboardContent.activityDescription}</p></div></div><ol className="dashboard-activity-list">{activity.slice(0, dashboardSettings.activityLimit).map((activityItem) => { const ActivityIcon = activityIcons[activityItem.type]; return <li key={activityItem.id}><span className="activity-item-icon"><ActivityIcon size={17} aria-hidden="true" /></span><div><div className="activity-item-heading"><h3>{activityItem.title}</h3><span>{activityItem.time}</span></div><p>{activityItem.description}</p></div></li>; })}</ol><p className="dashboard-activity-footer">{dashboardContent.activityFooter}</p></section>;
}
