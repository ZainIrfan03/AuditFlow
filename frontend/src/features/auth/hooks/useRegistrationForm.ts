import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { initialRegistrationValues } from '../../../constants/auth';
import { registrationSchema } from '../schemas/registration';
import type { RegistrationValues } from '../schemas/registration';

export function useRegistrationForm() {
  const [isPreviewValidated, setIsPreviewValidated] = useState(false);
  const form = useForm<RegistrationValues>({ resolver: zodResolver(registrationSchema), defaultValues: initialRegistrationValues, mode: 'onTouched', reValidateMode: 'onChange' });
  const password = useWatch({ control: form.control, name: 'password' });
  const selectedAccountType = useWatch({ control: form.control, name: 'accountType' });

  const submitRegistration = form.handleSubmit(() => {
    // Frontend-only milestone: never transmit, persist, or claim account creation.
    setIsPreviewValidated(true);
    form.resetField('password');
    form.resetField('confirmPassword');
  }, () => setIsPreviewValidated(false));

  return { ...form, password, selectedAccountType, isPreviewValidated, submitRegistration, clearPreviewNotice: () => setIsPreviewValidated(false) };
}
