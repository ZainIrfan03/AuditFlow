import { z } from 'zod';
import { reportNarrativeContent } from '../../../constants/report-narrative.ts';

export const reportSummarySchema = z.object({
  summary: z.string().trim()
    .min(reportNarrativeContent.minimumLength, reportNarrativeContent.tooShort)
    .max(reportNarrativeContent.maximumLength, reportNarrativeContent.tooLong),
});

export type ReportSummaryValues = z.infer<typeof reportSummarySchema>;
