import { z } from 'zod';
import { settingsContent, workspaceTimeZones } from '../../../constants/settings.ts';
import { isCalendlyEventUrl } from '../../../lib/calendly-link.ts';
import { leadFormConfigurationSchema } from '../../lead-form/schemas/lead-form.ts';

const { errors } = settingsContent;

const optionalWebsite = z.string().trim().max(2048, errors.length).refine((value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password;
  } catch {
    return false;
  }
}, errors.website);

export const workspaceSettingsSchema = leadFormConfigurationSchema.pick({ agencyName: true, brandColor: true, logoDataUrl: true }).extend({
  contactEmail: z.string().trim().max(254, errors.length).email(errors.email),
  phone: z.string().trim().max(40, errors.length),
  website: optionalWebsite,
  location: z.string().trim().max(160, errors.length),
  bookingUrl: z.string().trim().max(2048, errors.length).refine((value) => !value || isCalendlyEventUrl(value), errors.calendly),
  fullName: z.string().trim().min(1, errors.required).max(100, errors.length),
  timeZone: z.string().refine((value) => workspaceTimeZones.some((zone) => zone.value === value), errors.timeZone),
});

export type WorkspaceSettingsValues = z.infer<typeof workspaceSettingsSchema>;
