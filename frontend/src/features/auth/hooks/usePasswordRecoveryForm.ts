import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { initialPasswordRecoveryValues } from '../../../constants/sign-in';
import { passwordRecoverySchema } from '../schemas/sign-in';
import type { PasswordRecoveryValues } from '../schemas/sign-in';

export function usePasswordRecoveryForm() {
  const [isPreviewValidated, setIsPreviewValidated] = useState(false);
  const form = useForm<PasswordRecoveryValues>({ resolver: zodResolver(passwordRecoverySchema), defaultValues: initialPasswordRecoveryValues, mode: 'onTouched' });
  const submitPasswordRecovery = form.handleSubmit(() => setIsPreviewValidated(true), () => setIsPreviewValidated(false));

  return { ...form, submitPasswordRecovery, isPreviewValidated, clearPreviewNotice: () => setIsPreviewValidated(false) };
}
