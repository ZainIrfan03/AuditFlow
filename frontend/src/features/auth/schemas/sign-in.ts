import { z } from 'zod';
import { signInValidation } from '../../../constants/sign-in.ts';

export const passwordRecoverySchema = z.object({
  email: z.string().trim().email(signInValidation.email).max(signInValidation.maximumEmailLength, signInValidation.emailTooLong),
});

export const signInSchema = passwordRecoverySchema.extend({
  password: z.string().min(1, signInValidation.password).max(signInValidation.maximumPasswordLength, signInValidation.passwordTooLong).refine((password) => password.trim().length > 0, signInValidation.password),
  rememberMe: z.boolean(),
});

export type SignInValues = z.infer<typeof signInSchema>;
export type PasswordRecoveryValues = z.infer<typeof passwordRecoverySchema>;
