import { useState } from 'react';
import { ActivityTimeline } from '../../../components/activity/ActivityTimeline';
import { timelineContent } from '../../../constants/lead-timeline';
import { useLeadTimeline } from '../hooks/useLeadTimeline';

export function LeadTimeline({ leadId }: { leadId: string }) {
  const events = useLeadTimeline(leadId);
  const [showAll, setShowAll] = useState(false);
  const visibleEvents = showAll ? events : events.slice(0, timelineContent.previewLimit);

  return (
    <section className="lead-timeline" aria-labelledby="lead-timeline-title">
      <h3 id="lead-timeline-title">{timelineContent.title}</h3>
      <ActivityTimeline events={visibleEvents} />
      {events.length > timelineContent.previewLimit && (
        <button type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
          {showAll ? timelineContent.showLess : timelineContent.showAll(events.length)}
        </button>
      )}
    </section>
  );
}
