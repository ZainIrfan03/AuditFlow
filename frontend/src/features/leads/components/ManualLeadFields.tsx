import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { InputField } from '../../../components/ui/InputField';
import { leadFormFields } from '../../../constants/leads';
import type { AddLeadValues } from '../schemas/add-lead';

interface ManualLeadFieldsProps {
  names: readonly (typeof leadFormFields)[number]['name'][];
  register: UseFormRegister<AddLeadValues>;
  errors: FieldErrors<AddLeadValues>;
}

export function ManualLeadFields({ names, register, errors }: ManualLeadFieldsProps) {
  return (
    <div className="manual-lead-fields">
      {names.map((name) => {
        const field = leadFormFields.find((item) => item.name === name)!;
        return <InputField key={name} {...field} {...register(name, name === 'mapsUrl' ? { deps: 'location' } : undefined)} error={errors[name]?.message} />;
      })}
    </div>
  );
}
