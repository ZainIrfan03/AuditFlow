import { useState } from 'react';
import { Eye, Monitor, Smartphone } from 'lucide-react';
import { leadFormSetupContent } from '../../../constants/lead-form';
import type { LeadFormConfiguration } from '../../../types/lead-form';
import { ProspectFormPreview } from './ProspectFormPreview';

export function LeadFormPreview({ configuration }: { configuration: LeadFormConfiguration }) {
  const [previewSize, setPreviewSize] = useState<'desktop' | 'mobile'>('desktop');

  return (
    <aside className="lead-form-preview-column">
      <div className="lead-preview-heading">
        <Eye size={17} aria-hidden="true" />
        <div><h2>{leadFormSetupContent.previewLabel}</h2><p>{leadFormSetupContent.previewDescription}</p></div>
      </div>
      <div className="lead-preview-size-controls" role="group" aria-label={leadFormSetupContent.previewSizeLabel}>
        <button type="button" aria-pressed={previewSize === 'desktop'} onClick={() => setPreviewSize('desktop')}><Monitor size={14} />{leadFormSetupContent.desktop}</button>
        <button type="button" aria-pressed={previewSize === 'mobile'} onClick={() => setPreviewSize('mobile')}><Smartphone size={14} />{leadFormSetupContent.mobile}</button>
        <span>{leadFormSetupContent.previewBadge}</span>
      </div>
      <div className={`lead-preview-stage lead-preview-stage--${previewSize}`}>
        <ProspectFormPreview configuration={configuration} />
      </div>
    </aside>
  );
}
