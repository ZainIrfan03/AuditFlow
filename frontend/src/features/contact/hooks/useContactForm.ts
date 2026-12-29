import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { initialContactValues } from '../../../constants/contact';
import { contactSchema } from '../schemas/contact';

export function useContactForm() {
  const [isValidated, setIsValidated] = useState(false);
  const form = useForm({ defaultValues: initialContactValues, resolver: zodResolver(contactSchema) });
  const submitContact = form.handleSubmit(() => setIsValidated(true), () => setIsValidated(false));
  return { ...form, isValidated, submitContact, clearNotice: () => setIsValidated(false) };
}
