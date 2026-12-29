import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { initialLeadValues } from '../../../constants/leads';
import { manualLeadSchema } from '../schemas/add-lead';
import type { AddLeadValues } from '../schemas/add-lead';

export function useAddLeadForm(onSave: (values: AddLeadValues) => Promise<void>, defaultValues: AddLeadValues = initialLeadValues) {
  const form = useForm<AddLeadValues>({ resolver: zodResolver(manualLeadSchema), defaultValues, mode: 'onTouched' });
  return { ...form, submitLead: form.handleSubmit(onSave) };
}
