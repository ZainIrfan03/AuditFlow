import { z } from 'zod';
import { contactValidation } from '../../../constants/contact';

export const contactSchema = z.object({
  fullName: z.string().trim().min(1, contactValidation.required).max(100, contactValidation.tooLong),
  email: z.string().trim().min(1, contactValidation.required).max(254, contactValidation.tooLong).email(contactValidation.invalidEmail),
  agencyName: z.string().trim().max(150, contactValidation.tooLong),
  message: z.string().trim().min(1, contactValidation.required).min(contactValidation.minimumMessageLength, contactValidation.shortMessage).max(3000, contactValidation.tooLong),
});
