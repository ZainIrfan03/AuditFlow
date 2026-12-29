import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useWorkspace } from '../../../contexts/workspace-context';
import { useLogoUpload } from '../../../hooks/useLogoUpload';
import { showApiError } from '../../../lib/form-errors';
import { workspaceSettingsSchema } from '../schemas/workspace-settings';
import type { WorkspaceSettingsValues } from '../schemas/workspace-settings';

export function useWorkspaceSettingsForm() {
  const workspace = useWorkspace();
  const { agencyName, brandColor, logoDataUrl } = workspace.leadFormConfiguration;
  const [hasSaved, setHasSaved] = useState(false);
  const form = useForm<WorkspaceSettingsValues>({
    resolver: zodResolver(workspaceSettingsSchema),
    defaultValues: { ...workspace.workspaceSettings, agencyName, brandColor, logoDataUrl },
    mode: 'onTouched',
    shouldFocusError: false,
  });
  const logoUpload = useLogoUpload((dataUrl) => {
    form.setValue('logoDataUrl', dataUrl, { shouldDirty: true, shouldValidate: true });
  });

  async function saveSettings(values: WorkspaceSettingsValues) {
    const { agencyName: savedAgencyName, brandColor: savedBrandColor, logoDataUrl: savedLogo, ...profile } = values;
    try {
      await workspace.saveWorkspaceSettings(profile, { agencyName: savedAgencyName, brandColor: savedBrandColor, logoDataUrl: savedLogo });
      form.reset(values);
      setHasSaved(true);
    } catch (error) {
      setHasSaved(false);
      showApiError(error, form.setError, Object.keys(values) as (keyof WorkspaceSettingsValues)[]);
    }
  }

  function discardSettings() {
    logoUpload.clearLogoUpload();
    form.reset();
    setHasSaved(false);
  }

  return { ...form, ...logoUpload, workspace, hasSaved, saveSettings, discardSettings };
}
