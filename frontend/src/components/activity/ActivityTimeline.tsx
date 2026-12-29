import type { ReactNode } from 'react';
import { timelineContent, timelineDateFormatter, timelineIcons } from '../../constants/lead-timeline';
import type { LeadEvent } from '../../types/timeline';
import '../../styles/activity-timeline.css';

interface ActivityTimelineProps {
  events: readonly LeadEvent[];
  renderLead?: (event: LeadEvent) => ReactNode;
}

export function ActivityTimeline({ events, renderLead }: ActivityTimelineProps) {
  if (events.length === 0) return <p className="activity-timeline-empty">{timelineContent.empty}</p>;

  return (
    <ol className="activity-timeline">
      {events.map((event) => {
        const EventIcon = timelineIcons[event.type];
        return (
          <li key={event.id}>
            <span className="activity-timeline-icon"><EventIcon size={17} aria-hidden="true" /></span>
            <div>
              <div className="activity-timeline-heading">
                <strong>{event.title}</strong>
                <time dateTime={event.at}>{timelineDateFormatter.format(new Date(event.at))}</time>
              </div>
              {renderLead?.(event)}
              {event.detail && <p>{event.detail}</p>}
              <p>{timelineContent.actors[event.actor]}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
