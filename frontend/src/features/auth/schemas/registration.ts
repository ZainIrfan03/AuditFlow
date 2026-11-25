import { z } from 'zod';
import { registrationMessages, registrationRules } from '../../../constants/auth.ts';

export const registrationSchema = z.object({
  accountType: z.enum(['agency', 'freelancer']),
  fullName: z.string().trim().min(1, registrationMessages.fullName).max(registrationRules.maximumNameLength, registrationMessages.nameTooLong),
  email: z.string().trim().email(registrationMessages.email).max(254, registrationMessages.emailTooLong),
  workspaceName: z.string().trim().min(1, registrationMessages.workspaceName).max(registrationRules.maximumNameLength, registrationMessages.nameTooLong),
  password: z.string().min(registrationRules.minimumPasswordLength, registrationMessages.passwordTooShort).max(registrationRules.maximumPasswordLength, registrationMessages.passwordTooLong).refine((password) => password.trim().length > 0, registrationMessages.passwordOnlySpaces),
  confirmPassword: z.string().min(1, registrationMessages.confirmPassword),
}).refine((values) => values.password === values.confirmPassword, { message: registrationMessages.passwordMismatch, path: ['confirmPassword'] });

export type RegistrationValues = z.infer<typeof registrationSchema>;
