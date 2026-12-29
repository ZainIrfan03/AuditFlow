import { z } from 'zod';
import { registrationMessages, registrationRules } from '../../../constants/auth.ts';

export const newPasswordSchema = z.string()
  .min(registrationRules.minimumPasswordLength, registrationMessages.passwordTooShort)
  .max(registrationRules.maximumPasswordLength, registrationMessages.passwordTooLong)
  .refine((password) => password.trim().length > 0, registrationMessages.passwordOnlySpaces);
