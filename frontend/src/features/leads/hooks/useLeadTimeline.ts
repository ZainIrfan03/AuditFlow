import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../constants/api';
import { useWorkspace } from '../../../contexts/workspace-context';
import { toLeadEvent } from '../../../lib/live-records';
import { readActivities } from '../../../services/workspace-api';

/** The workspace timeline holds only recent entries, so a real lead loads its full history. */
export function useLeadTimeline(leadId: string) {
  const { isLive, timeline } = useWorkspace();
  const { data } = useQuery({ queryKey: [...queryKeys.activities, leadId], queryFn: () => readActivities(leadId), enabled: isLive });
  return data?.map(toLeadEvent) ?? timeline.filter((event) => event.leadId === leadId);
}
