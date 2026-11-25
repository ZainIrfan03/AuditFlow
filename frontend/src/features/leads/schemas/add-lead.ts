import { z } from 'zod';
import { leadFormContent } from '../../../constants/leads.ts';

const optionalUrl = z.string().trim().max(2048, leadFormContent.lengthError).refine((value) => {
  if (!value) return true;
  try { const parsedUrl = new URL(value); return ['http:', 'https:'].includes(parsedUrl.protocol) && !parsedUrl.username && !parsedUrl.password; } catch { return false; }
}, leadFormContent.urlError);

export const addLeadSchema = z.object({
  businessName: z.string().trim().min(1, leadFormContent.requiredError).max(150, leadFormContent.lengthError),
  website: optionalUrl,
  contactName: z.string().trim().max(100, leadFormContent.lengthError),
  email: z.string().trim().max(254, leadFormContent.lengthError).refine((value) => !value || z.string().email().safeParse(value).success, leadFormContent.emailError),
  phone: z.string().trim().max(40, leadFormContent.lengthError),
  location: z.string().trim().max(200, leadFormContent.lengthError),
  mapsUrl: optionalUrl,
  auditScope: z.enum(['all', 'technical', 'local', 'optimization']),
});

export type AddLeadValues = z.infer<typeof addLeadSchema>;
