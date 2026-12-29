import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { initialRegistrationValues } from '../../../constants/auth';
import { showApiError } from '../../../lib/form-errors';
import { registerWorkspace } from '../../../services/auth-api';
import { registrationSchema } from '../schemas/registration';
import type { RegistrationValues } from '../schemas/registration';

export function useRegistrationForm() {
  const registration = useMutation({ mutationFn: registerWorkspace });
  const form = useForm<RegistrationValues>({ resolver: zodResolver(registrationSchema), defaultValues: initialRegistrationValues, mode: 'onTouched', reValidateMode: 'onChange' });
  const password = useWatch({ control: form.control, name: 'password' });

  const submitRegistration = form.handleSubmit(async (values) => {
    try {
      await registration.mutateAsync({ fullName: values.fullName, email: values.email, workspaceName: values.workspaceName, password: values.password });
      form.reset();
    } catch (error) {
      showApiError(error, form.setError, ['fullName', 'email', 'workspaceName', 'password']);
    }
  });

  return { ...form, password, submitRegistration, sentTo: registration.isSuccess ? registration.variables.email : undefined };
}
