import { Info, MessageSquare } from 'lucide-react';
import { TextField } from '../../../components/ui/TextField';
import { contactContent, contactFields } from '../../../constants/contact';
import { useContactForm } from '../hooks/useContactForm';

export function ContactForm() {
  const { values, errors, isValidated, updateField, handleSubmit } = useContactForm();
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate aria-labelledby="contact-form-title" aria-describedby="contact-availability">
      <div className="contact-form-heading">
        <span className="icon-tile"><MessageSquare size={23} aria-hidden="true" /></span>
        <div>
          <h3 id="contact-form-title">{contactContent.formTitle}</h3>
          <p>{contactContent.formDescription}</p>
        </div>
      </div>
      <div className="contact-fields">
        {contactFields.map((field) => (
          <TextField
            key={field.name}
            {...field}
            value={values[field.name]}
            error={errors[field.name]}
            onValueChange={(fieldValue) => updateField(field.name, fieldValue)}
          />
        ))}
      </div>
      <p id="contact-availability" className="contact-availability"><Info size={16} aria-hidden="true" />{contactContent.availabilityNotice}</p>
      <button className="button button--primary contact-submit" type="submit">{contactContent.submitLabel}</button>
      <div aria-live="polite" aria-atomic="true">
        {hasErrors && <p className="contact-feedback contact-feedback--error">{contactContent.errorSummary}</p>}
        {isValidated && <p className="contact-feedback">{contactContent.validNotice}</p>}
      </div>
    </form>
  );
}
