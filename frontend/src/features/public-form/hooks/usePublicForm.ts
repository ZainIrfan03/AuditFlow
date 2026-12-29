import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { showApiError } from '../../../lib/form-errors';
import { submitPublicForm } from '../../../services/public-form-api';
import { createPublicFormSchema, initialPublicFormValues } from '../schemas/public-form';
import type { PublicFormValues } from '../schemas/public-form';

export function usePublicForm(formId: string, requireContactName: boolean) {
  const submission = useMutation({ mutationFn: (values: PublicFormValues) => submitPublicForm(formId, values) });
  const form = useForm<PublicFormValues>({ resolver: zodResolver(createPublicFormSchema(requireContactName)), defaultValues: initialPublicFormValues, mode: 'onTouched' });
  const submitRequest = form.handleSubmit(async (values) => {
    try {
      await submission.mutateAsync(values);
    } catch (error) {
      showApiError(error, form.setError, ['businessName', 'website', 'contactName', 'email', 'phone', 'location', 'mapsUrl']);
    }
  });

  return { ...form, submitRequest, isSent: submission.isSuccess };
}
