import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useWorkspace } from '../../../contexts/workspace-context';
import type { LeadFormConfiguration } from '../../../types/lead-form';
import { showApiError } from '../../../lib/form-errors';
import { leadFormConfigurationSchema } from '../schemas/lead-form';

export function useLeadFormSetup() {
  const workspace = useWorkspace();
  const [hasSaved, setHasSaved] = useState(false);
  const form = useForm<LeadFormConfiguration>({ resolver: zodResolver(leadFormConfigurationSchema), defaultValues: workspace.leadFormConfiguration, mode: 'onTouched' });
  const saveConfiguration = form.handleSubmit(async (values) => {
    try {
      await workspace.saveLeadFormConfiguration(values);
      form.reset(values);
      setHasSaved(true);
    } catch (error) {
      showApiError(error, form.setError, Object.keys(values) as (keyof LeadFormConfiguration)[]);
    }
  }, () => setHasSaved(false));
  function discardChanges() { form.reset(workspace.leadFormConfiguration); setHasSaved(false); }

  return { ...form, isLive: workspace.isLive, publication: workspace.publication, previewValues: form.watch(), hasSaved, saveConfiguration, discardChanges, clearSavedNotice: () => setHasSaved(false) };
}
