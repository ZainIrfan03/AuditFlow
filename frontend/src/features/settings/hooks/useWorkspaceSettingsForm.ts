import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useWorkspacePreview } from '../../../contexts/WorkspacePreviewContext';
import { useLogoUpload } from '../../../hooks/useLogoUpload';
import { workspaceSettingsSchema } from '../schemas/workspace-settings';
import type { WorkspaceSettingsValues } from '../schemas/workspace-settings';

export function useWorkspaceSettingsForm() {
  const workspace = useWorkspacePreview();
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

  function saveSettings(values: WorkspaceSettingsValues) {
    const { agencyName: savedAgencyName, brandColor: savedBrandColor, logoDataUrl: savedLogo, ...profile } = values;
    workspace.saveLeadFormConfiguration({
      ...workspace.leadFormConfiguration,
      agencyName: savedAgencyName,
      brandColor: savedBrandColor,
      logoDataUrl: savedLogo,
    });
    workspace.saveWorkspaceSettings(profile);
    form.reset(values);
    setHasSaved(true);
  }

  function discardSettings() {
    logoUpload.clearLogoUpload();
    form.reset();
    setHasSaved(false);
  }

  return { ...form, ...logoUpload, workspace, hasSaved, saveSettings, discardSettings };
}
