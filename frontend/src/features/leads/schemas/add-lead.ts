import { z } from 'zod';
import { businessCategories } from '../../../constants/business-categories.ts';
import { leadFormContent } from '../../../constants/leads.ts';
import { isGoogleMapsUrl, isHttpUrl } from '../../../lib/audit-readiness.ts';

const websiteUrl = z.string().trim().min(1, leadFormContent.websiteError).max(2048, leadFormContent.lengthError).refine((value) => !value || isHttpUrl(value), leadFormContent.urlError);

export const addLeadSchema = z.object({
  businessName: z.string().trim().min(1, leadFormContent.requiredError).max(150, leadFormContent.lengthError),
  website: websiteUrl,
  contactName: z.string().trim().min(1, leadFormContent.contactError).max(100, leadFormContent.lengthError),
  email: z.string().trim().max(254, leadFormContent.lengthError).email(leadFormContent.emailError),
  phone: z.string().trim().max(40, leadFormContent.lengthError),
  location: z.string().trim().max(200, leadFormContent.lengthError),
  mapsUrl: z.string().trim().max(2048, leadFormContent.lengthError).refine((value) => !value || isGoogleMapsUrl(value), leadFormContent.mapsUrlError),
  manualCategory: z.enum(businessCategories).optional(),
  auditScope: z.enum(['all', 'technical', 'local', 'optimization']),
});

/** The agency's own form asks for a location, because the Google listing cannot be found without one. */
export const manualLeadSchema = addLeadSchema.refine(
  ({ auditScope, location, mapsUrl }) => auditScope === 'technical' || auditScope === 'optimization' || Boolean(location?.trim() || mapsUrl?.trim()),
  // Shows this error together with the errors of the other fields.
  { path: ['location'], message: leadFormContent.locationError, when: () => true },
);

export type AddLeadValues = z.infer<typeof addLeadSchema>;
