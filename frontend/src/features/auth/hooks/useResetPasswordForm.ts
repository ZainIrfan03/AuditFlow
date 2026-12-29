import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { initialResetPasswordValues } from '../../../constants/account-links';
import { showApiError } from '../../../lib/form-errors';
import { resetPassword } from '../../../services/auth-api';
import { resetPasswordSchema } from '../schemas/reset-password';
import type { ResetPasswordValues } from '../schemas/reset-password';

export function useResetPasswordForm(token: string) {
  const reset = useMutation({ mutationFn: resetPassword });
  const form = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema), defaultValues: initialResetPasswordValues, mode: 'onTouched' });
  const newPassword = useWatch({ control: form.control, name: 'newPassword' });
  const submitNewPassword = form.handleSubmit(async (values) => {
    try {
      await reset.mutateAsync({ token, newPassword: values.newPassword });
    } catch (error) {
      showApiError(error, form.setError, ['newPassword']);
    }
  });

  return { ...form, newPassword, submitNewPassword, isChanged: reset.isSuccess };
}
