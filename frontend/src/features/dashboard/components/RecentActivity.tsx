import { Link } from 'react-router-dom';
import { ActivityTimeline } from '../../../components/activity/ActivityTimeline';
import { dashboardContent, dashboardSettings } from '../../../constants/dashboard';
import { leadDetailsPath } from '../../../constants/routes';
import type { Lead } from '../../../types/lead';
import type { LeadEvent } from '../../../types/timeline';

export function RecentActivity({ timeline, leads }: { timeline: readonly LeadEvent[]; leads: readonly Lead[] }) {
  const leadNames = new Map(leads.map(({ id, businessName }) => [id, businessName]));

  return (
    <section className="dashboard-panel activity-panel" aria-labelledby="dashboard-activity-heading">
      <div className="dashboard-panel-heading">
        <div><h2 id="dashboard-activity-heading">{dashboardContent.activityTitle}</h2><p>{dashboardContent.activityDescription}</p></div>
      </div>
      <ActivityTimeline
        events={timeline.slice(0, dashboardSettings.activityLimit)}
        renderLead={({ leadId }) => <Link to={leadDetailsPath(leadId)}>{leadNames.get(leadId)}</Link>}
      />
    </section>
  );
}
