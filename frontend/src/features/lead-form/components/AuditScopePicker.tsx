import { Check } from 'lucide-react';
import type { UseFormRegister } from 'react-hook-form';
import { leadFormScopeCards, leadFormSetupContent } from '../../../constants/lead-form';
import type { LeadFormConfiguration } from '../../../types/lead-form';

export function AuditScopePicker({ register, selectedScope }: { register: UseFormRegister<LeadFormConfiguration>; selectedScope: LeadFormConfiguration['auditScope'] }) {
  return <fieldset className="setup-scope-picker"><legend className="sr-only">{leadFormSetupContent.auditScopeLabel}</legend>{leadFormScopeCards.map(({ value, title, description, icon: Icon }) => <label key={value} className={`setup-scope-option ${selectedScope === value ? 'is-selected' : ''}`}><input type="radio" value={value} {...register('auditScope')} /><span className="setup-scope-top"><Icon size={18} aria-hidden="true" /><span className="setup-radio-mark" aria-hidden="true">{selectedScope === value && <Check size={11} />}</span></span><strong>{title}</strong><span className="setup-scope-description">{description}</span>{value === 'all' && <span className="setup-recommended">{leadFormSetupContent.recommended}</span>}</label>)}</fieldset>;
}
