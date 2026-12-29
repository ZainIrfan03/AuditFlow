import { z } from 'zod';
import { registrationMessages, registrationRules } from '../../../constants/auth.ts';
import { passwordContent } from '../../../constants/password.ts';
import { newPasswordSchema } from '../../auth/schemas/new-password.ts';

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, passwordContent.currentRequired).max(registrationRules.maximumPasswordLength, registrationMessages.passwordTooLong),
  newPassword: newPasswordSchema,
  confirmPassword: z.string().min(1, passwordContent.confirmRequired),
})
  .refine(({ currentPassword, newPassword }) => currentPassword !== newPassword, { message: passwordContent.samePassword, path: ['newPassword'] })
  .refine(({ newPassword, confirmPassword }) => newPassword === confirmPassword, { message: registrationMessages.passwordMismatch, path: ['confirmPassword'] });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
