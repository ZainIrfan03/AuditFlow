import { FileText, ListChecks } from 'lucide-react';
import type { UseFormRegister } from 'react-hook-form';
import { LogoUpload } from '../../../components/ui/LogoUpload';
import { settingsContent } from '../../../constants/settings';
import type { WorkspaceSettingsValues } from '../schemas/workspace-settings';

interface SettingsBrandingProps {
  branding: Pick<WorkspaceSettingsValues, 'agencyName' | 'brandColor' | 'logoDataUrl'>;
  register: UseFormRegister<WorkspaceSettingsValues>;
  colorError?: string;
  logoError?: string;
  isUploading: boolean;
  onUpload: (file: File) => Promise<void>;
  onRemove: () => void;
}

export function SettingsBranding({ branding, register, colorError, logoError, isUploading, onUpload, onRemove }: SettingsBrandingProps) {
  return (
    <div className="settings-branding">
      <div>
        <LogoUpload logoDataUrl={branding.logoDataUrl} agencyName={branding.agencyName} error={logoError}
          isUploading={isUploading} onUpload={onUpload} onRemove={onRemove} />
        <div className="settings-color">
          <label htmlFor="settings-brand-color">{settingsContent.brandColor}</label>
          <div><input id="settings-brand-color" type="color" {...register('brandColor')} aria-invalid={Boolean(colorError)}
            aria-describedby={colorError ? 'settings-color-error' : undefined} /><output htmlFor="settings-brand-color">{branding.brandColor.toUpperCase()}</output></div>
          {colorError && <p className="input-field-error" id="settings-color-error">{colorError}</p>}
        </div>
      </div>
      <section className="settings-brand-preview" aria-label={settingsContent.brandingPreview}>
        <h3>{settingsContent.brandingPreview}</h3>
        <div className="settings-preview-card" style={{ borderBlockStartColor: branding.brandColor }}>
          <div className="settings-preview-brand">
            {branding.logoDataUrl && <img src={branding.logoDataUrl} alt="" />}
            <strong>{branding.agencyName}</strong>
          </div>
          <p><FileText size={16} aria-hidden="true" />{settingsContent.brandingReport}</p>
          <p><ListChecks size={16} aria-hidden="true" />{settingsContent.brandingForm}</p>
        </div>
      </section>
    </div>
  );
}
