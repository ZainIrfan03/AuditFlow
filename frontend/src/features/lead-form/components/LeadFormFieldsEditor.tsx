import { LockKeyhole, UserRound } from 'lucide-react';
import type { UseFormRegister } from 'react-hook-form';
import { leadFormOptionalFields, leadFormRequiredFields, leadFormSetupContent } from '../../../constants/lead-form';
import type { LeadFormConfiguration } from '../../../types/lead-form';

interface LeadFormFieldsEditorProps {
  register: UseFormRegister<LeadFormConfiguration>;
  selectedScope: LeadFormConfiguration['auditScope'];
}

export function LeadFormFieldsEditor({ register, selectedScope }: LeadFormFieldsEditorProps) {
  const includesLocalSeo = selectedScope === 'all' || selectedScope === 'local';

  return (
    <>
      <p className="setup-field-group-label">{leadFormSetupContent.requiredGroup}</p>
      <div className="setup-required-fields">
        {leadFormRequiredFields.map(({ label, icon: Icon }) => (
          <div key={label}>
            <Icon size={14} aria-hidden="true" />
            <span>{label}</span>
            <LockKeyhole size={11} aria-hidden="true" />
          </div>
        ))}
      </div>
      <label className="setup-field-switch">
        <span className="setup-field-option-icon"><UserRound size={17} aria-hidden="true" /></span>
        <span className="setup-field-option-copy">
          <strong>{leadFormSetupContent.contactRequirement}</strong>
          <span>{leadFormSetupContent.contactRequirementDescription}</span>
        </span>
        <input type="checkbox" role="switch" {...register('requireContactName')} />
        <span className="setup-switch-track" aria-hidden="true" />
      </label>
      <p className="setup-field-group-label setup-optional-label">{leadFormSetupContent.optionalGroup}</p>
      {includesLocalSeo && <p className="setup-local-seo-hint">{leadFormSetupContent.localSeoFieldHint}</p>}
      <div className="setup-optional-fields">
        {leadFormOptionalFields.map(({ name, title, description, icon: Icon, recommendedForLocalSeo }) => (
          <label className="setup-field-switch" key={name}>
            <span className="setup-field-option-icon"><Icon size={17} aria-hidden="true" /></span>
            <span className="setup-field-option-copy">
              <strong>
                {title}
                {includesLocalSeo && recommendedForLocalSeo && (
                  <small className="setup-field-recommendation">{leadFormSetupContent.recommended}</small>
                )}
              </strong>
              <span>{description}</span>
            </span>
            <input type="checkbox" role="switch" {...register(name)} />
            <span className="setup-switch-track" aria-hidden="true" />
          </label>
        ))}
      </div>
    </>
  );
}
