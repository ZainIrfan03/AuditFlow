import { z } from 'zod';
import { leadFormContent } from '../../../constants/leads.ts';
import { addLeadSchema } from '../../leads/schemas/add-lead.ts';

const { contactName, ...sharedFields } = addLeadSchema.omit({ auditScope: true, manualCategory: true }).shape;

export function createPublicFormSchema(requireContactName: boolean) {
  return z.object({
    ...sharedFields,
    contactName: requireContactName ? contactName : z.string().trim().max(100, leadFormContent.lengthError),
    faxNumber: z.string(),
  });
}

export type PublicFormValues = z.infer<ReturnType<typeof createPublicFormSchema>>;
export const initialPublicFormValues: PublicFormValues = { businessName: '', website: '', contactName: '', email: '', phone: '', location: '', mapsUrl: '', faxNumber: '' };
