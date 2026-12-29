import { LockKeyhole } from 'lucide-react';
import { initialLeadFormConfiguration, leadFormSetupContent } from '../../../constants/lead-form';
import { auditScopeOptions } from '../../../constants/leads';
import type { LeadFormConfiguration } from '../../../types/lead-form';
import { getInitials } from '../../../lib/initials';
import { readableColor } from '../lib/readable-color';

export function ProspectFormPreview({ configuration }: { configuration: LeadFormConfiguration }) {
  const fields = leadFormSetupContent.previewFields;
  const visibleFields = [
    { ...fields.businessName, required: true, fullWidth: true }, { ...fields.website, required: true, fullWidth: true },
    { ...fields.contactName, required: configuration.requireContactName, fullWidth: false }, { ...fields.email, required: true, fullWidth: false },
    ...(configuration.showPhone ? [{ ...fields.phone, required: false, fullWidth: true }] : []),
    ...(configuration.showLocation ? [{ ...fields.location, required: false, fullWidth: true }] : []),
    ...(configuration.showMapsUrl ? [{ ...fields.mapsUrl, required: false, fullWidth: true }] : []),
  ];
  const brandColor = /^#[0-9a-f]{6}$/i.test(configuration.brandColor) ? configuration.brandColor : initialLeadFormConfiguration.brandColor;

  return <div className="lead-form-preview-card" style={{ borderTopColor: brandColor }}><div className="lead-preview-agency">{configuration.logoDataUrl ? <img src={configuration.logoDataUrl} alt={configuration.agencyName} /> : <span style={{ background: brandColor, color: readableColor(brandColor) }}>{getInitials(configuration.agencyName.trim() || initialLeadFormConfiguration.agencyName)}</span>}<strong>{configuration.agencyName || initialLeadFormConfiguration.agencyName}</strong></div><h3>{configuration.heading || initialLeadFormConfiguration.heading}</h3><p>{configuration.description || initialLeadFormConfiguration.description}</p><div className="lead-preview-fields">{visibleFields.map((field) => <label className={field.fullWidth ? 'lead-preview-field--wide' : ''} key={field.label}><span>{field.label}<small>{field.required ? leadFormSetupContent.required : leadFormSetupContent.optional}</small></span><input readOnly placeholder={field.placeholder} tabIndex={-1} /></label>)}</div><p className="lead-preview-scope">{leadFormSetupContent.scopePrefix}: <strong>{auditScopeOptions.find((option) => option.value === configuration.auditScope)?.label}</strong></p><button type="button" className="lead-preview-submit" disabled style={{ background: brandColor, color: readableColor(brandColor) }}>{leadFormSetupContent.previewSubmit}</button><p className="lead-preview-disclaimer"><LockKeyhole size={12} aria-hidden="true" />{leadFormSetupContent.previewNote}</p></div>;
}
