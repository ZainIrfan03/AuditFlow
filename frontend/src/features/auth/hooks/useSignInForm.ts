import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { initialSignInValues } from '../../../constants/sign-in';
import { showApiError } from '../../../lib/form-errors';
import { signInSchema } from '../schemas/sign-in';
import type { SignInValues } from '../schemas/sign-in';
import { useSignIn } from './useSession';

export function useSignInForm() {
  const signIn = useSignIn();
  const form = useForm<SignInValues>({ resolver: zodResolver(signInSchema), defaultValues: initialSignInValues, mode: 'onTouched', reValidateMode: 'onChange' });
  const submitSignIn = form.handleSubmit(async ({ email, password }) => {
    try {
      await signIn.mutateAsync({ email, password });
    } catch (error) {
      form.resetField('password');
      showApiError(error, form.setError, ['email', 'password']);
    }
  });

  return { ...form, submitSignIn };
}
