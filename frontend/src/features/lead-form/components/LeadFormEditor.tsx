import { ArrowRight, FileText, ListFilter, Palette, ScanLine } from 'lucide-react';
import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { InputField } from '../../../components/ui/InputField';
import { leadFormSetupContent } from '../../../constants/lead-form';
import { brandingSettingsPath } from '../../../constants/routes';
import type { LeadFormConfiguration } from '../../../types/lead-form';
import { AuditScopePicker } from './AuditScopePicker';
import { LeadFormFieldsEditor } from './LeadFormFieldsEditor';
import { SetupPanel } from './SetupPanel';

interface LeadFormEditorProps { register: UseFormRegister<LeadFormConfiguration>; errors: FieldErrors<LeadFormConfiguration>; configuration: LeadFormConfiguration }

export function LeadFormEditor({ register, errors, configuration: { agencyName, auditScope, logoDataUrl, brandColor } }: LeadFormEditorProps) {
  return <div className="lead-form-editor">
    <SetupPanel title={leadFormSetupContent.contentTitle} description={leadFormSetupContent.contentDescription} icon={FileText} step={leadFormSetupContent.contentStep}><div className="lead-setup-fields"><InputField label={leadFormSetupContent.formNameLabel} {...register('formName')} error={errors.formName?.message} maxLength={100} required /><InputField label={leadFormSetupContent.headingLabel} {...register('heading')} error={errors.heading?.message} maxLength={120} required /><div className="lead-setup-textarea"><label htmlFor="lead-form-description">{leadFormSetupContent.descriptionLabel}</label><textarea id="lead-form-description" {...register('description')} rows={3} maxLength={500} required aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'lead-description-error' : undefined} />{errors.description && <p className="input-field-error" id="lead-description-error">{errors.description.message}</p>}</div></div></SetupPanel>
    <SetupPanel title={leadFormSetupContent.scopeTitle} description={leadFormSetupContent.scopeDescription} icon={ScanLine} step={leadFormSetupContent.scopeStep}><AuditScopePicker register={register} selectedScope={auditScope} /></SetupPanel>
    <SetupPanel title={leadFormSetupContent.fieldsTitle} description={leadFormSetupContent.fieldsDescription} icon={ListFilter} step={leadFormSetupContent.fieldsStep}><LeadFormFieldsEditor register={register} selectedScope={auditScope} /></SetupPanel>
    <SetupPanel title={leadFormSetupContent.brandingTitle} description={leadFormSetupContent.brandingDescription} icon={Palette} step={leadFormSetupContent.brandingStep}>
      <div className="lead-setup-brand-summary">
        {logoDataUrl && <img src={logoDataUrl} alt="" />}
        <span className="lead-setup-brand-swatch" style={{ backgroundColor: brandColor }} aria-hidden="true" />
        <strong>{agencyName}</strong><span>{brandColor.toUpperCase()}</span>
      </div>
      <Link className="lead-setup-brand-link" to={brandingSettingsPath}>{leadFormSetupContent.editBranding}<ArrowRight size={15} aria-hidden="true" /></Link>
    </SetupPanel>
  </div>;
}
