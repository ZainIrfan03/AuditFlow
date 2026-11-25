import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { initialSignInValues } from '../../../constants/sign-in';
import { signInSchema } from '../schemas/sign-in';
import type { SignInValues } from '../schemas/sign-in';

export function useSignInForm() {
  const [isPreviewValidated, setIsPreviewValidated] = useState(false);
  const form = useForm<SignInValues>({ resolver: zodResolver(signInSchema), defaultValues: initialSignInValues, mode: 'onTouched', reValidateMode: 'onChange' });
  const submitSignIn = form.handleSubmit(() => {
    // Frontend only: no credentials are sent/stored and no session is created.
    setIsPreviewValidated(true);
    form.resetField('password');
  }, () => setIsPreviewValidated(false));

  return { ...form, submitSignIn, isPreviewValidated, clearPreviewNotice: () => setIsPreviewValidated(false) };
}
