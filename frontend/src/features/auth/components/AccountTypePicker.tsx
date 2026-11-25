import { Check } from 'lucide-react';
import type { UseFormRegister } from 'react-hook-form';
import { accountTypes, authContent } from '../../../constants/auth';
import type { RegistrationValues } from '../schemas/registration';

interface AccountTypePickerProps { register: UseFormRegister<RegistrationValues>; selectedAccountType: RegistrationValues['accountType'] }

export function AccountTypePicker({ register, selectedAccountType }: AccountTypePickerProps) {
  return (
    <fieldset className="account-type-picker"><legend>{authContent.accountTypeLabel}</legend><div>
      {accountTypes.map(({ value, label, description, icon: Icon }) => <label className={`account-type-option ${selectedAccountType === value ? 'is-selected' : ''}`} key={value}><input type="radio" value={value} {...register('accountType')} /><span className="account-type-title"><Icon size={17} aria-hidden="true" /><strong>{label}</strong><span className="account-type-check" aria-hidden="true">{selectedAccountType === value && <Check size={11} />}</span></span><span className="account-type-description">{description}</span></label>)}
    </div></fieldset>
  );
}
