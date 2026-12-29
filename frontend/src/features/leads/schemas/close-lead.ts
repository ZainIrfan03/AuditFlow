import { z } from 'zod';
import { leadActionsContent } from '../../../constants/lead-actions.ts';

export const closeLeadSchema = z.object({
  note: z.string().trim().max(leadActionsContent.noteLimit, leadActionsContent.noteError),
});

export type CloseLeadValues = z.infer<typeof closeLeadSchema>;
