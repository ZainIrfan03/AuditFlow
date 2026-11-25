import { z } from 'zod';
import { leadFormSetupContent } from '../../../constants/lead-form.ts';
import { logoContent, logoRules } from '../../../constants/logo.ts';

const errors = leadFormSetupContent.errors;
export const leadFormConfigurationSchema = z.object({
  formName: z.string().trim().min(1, errors.required).max(100, errors.length),
  heading: z.string().trim().min(1, errors.required).max(120, errors.length),
  description: z.string().trim().min(10, errors.description).max(500, errors.description),
  agencyName: z.string().trim().min(1, errors.required).max(100, errors.length),
  brandColor: z.string().regex(/^#[0-9a-f]{6}$/i, errors.color),
  logoDataUrl: z.string().max(logoRules.maximumEncodedLength, logoContent.errors.size).regex(logoRules.dataUrlPattern, logoContent.errors.invalid),
  auditScope: z.enum(['all', 'technical', 'local', 'optimization']),
  requireContactName: z.boolean(), showPhone: z.boolean(), showLocation: z.boolean(), showMapsUrl: z.boolean(),
});
