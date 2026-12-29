import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useWorkspacePreview } from '../../../contexts/WorkspacePreviewContext';
import type { LeadFormConfiguration } from '../../../types/lead-form';
import { leadFormConfigurationSchema } from '../schemas/lead-form';

export function useLeadFormSetup() {
  const workspace = useWorkspacePreview();
  const [hasSaved, setHasSaved] = useState(false);
  const form = useForm<LeadFormConfiguration>({ resolver: zodResolver(leadFormConfigurationSchema), defaultValues: workspace.leadFormConfiguration, mode: 'onTouched' });
  const saveConfiguration = form.handleSubmit((values) => { workspace.saveLeadFormConfiguration(values); form.reset(values); setHasSaved(true); }, () => setHasSaved(false));
  function discardChanges() { form.reset(workspace.leadFormConfiguration); setHasSaved(false); }

  return { ...form, previewValues: form.watch(), hasSaved, saveConfiguration, discardChanges, clearSavedNotice: () => setHasSaved(false) };
}
