import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { initialPasswordRecoveryValues } from '../../../constants/sign-in';
import { showApiError } from '../../../lib/form-errors';
import { requestPasswordReset } from '../../../services/auth-api';
import { passwordRecoverySchema } from '../schemas/sign-in';
import type { PasswordRecoveryValues } from '../schemas/sign-in';

export function usePasswordRecoveryForm() {
  const recovery = useMutation({ mutationFn: requestPasswordReset });
  const form = useForm<PasswordRecoveryValues>({ resolver: zodResolver(passwordRecoverySchema), defaultValues: initialPasswordRecoveryValues, mode: 'onTouched' });
  const submitPasswordRecovery = form.handleSubmit(async ({ email }) => {
    try {
      await recovery.mutateAsync(email);
    } catch (error) {
      showApiError(error, form.setError, ['email']);
    }
  });

  return { ...form, submitPasswordRecovery, isSent: recovery.isSuccess };
}
