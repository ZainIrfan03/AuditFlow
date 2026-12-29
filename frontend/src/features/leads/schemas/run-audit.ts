import { z } from 'zod';
import { businessCategories } from '../../../constants/business-categories.ts';

export const runAuditSchema = z.object({ category: z.union([z.literal(''), z.enum(businessCategories)]) });

export type RunAuditValues = z.infer<typeof runAuditSchema>;
