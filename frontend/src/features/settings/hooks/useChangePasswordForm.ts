import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { initialPasswordValues } from '../../../constants/password';
import { useWorkspace } from '../../../contexts/workspace-context';
import { showApiError } from '../../../lib/form-errors';
import { changePassword } from '../../../services/auth-api';
import { changePasswordSchema } from '../schemas/change-password';
import type { ChangePasswordValues } from '../schemas/change-password';

export function useChangePasswordForm() {
  const { isLive } = useWorkspace();
  const passwordChange = useMutation({
    // The sample workspace has no account, so it only checks the entries.
    mutationFn: async ({ currentPassword, newPassword }: ChangePasswordValues) => { if (isLive) await changePassword({ currentPassword, newPassword }); },
  });
  const form = useForm<ChangePasswordValues>({ resolver: zodResolver(changePasswordSchema), defaultValues: initialPasswordValues });
  const submitPassword = form.handleSubmit(async (values) => {
    try {
      await passwordChange.mutateAsync(values);
      form.reset();
    } catch (error) {
      showApiError(error, form.setError, ['currentPassword', 'newPassword']);
    }
  }, () => passwordChange.reset());

  return { ...form, isLive, isDone: passwordChange.isSuccess, submitPassword };
}
