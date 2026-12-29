import { z } from 'zod';
import { registrationMessages } from '../../../constants/auth.ts';
import { newPasswordSchema } from './new-password.ts';

export const resetPasswordSchema = z.object({
  newPassword: newPasswordSchema,
  confirmPassword: z.string().min(1, registrationMessages.confirmPassword),
}).refine(({ newPassword, confirmPassword }) => newPassword === confirmPassword, { message: registrationMessages.passwordMismatch, path: ['confirmPassword'] });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
