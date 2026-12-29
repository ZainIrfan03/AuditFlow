export const contactContent = {
  eyebrow: 'Let’s Talk',
  title: 'A clearer workflow starts with a conversation.',
  description: 'Have a question about AuditFlow or your agency’s workflow? Tell us a little about your business and what you have in mind.',
  formTitle: 'Get in touch',
  formDescription: 'Share your details and your question below.',
  submitLabel: 'Validate message',
  availabilityNotice: 'Form preview. Message delivery requires a backend connection.',
  validNotice: 'Your message passed validation in this preview.',
  errorSummary: 'Please check the highlighted fields.',
  demoLabel: 'Explore the demo journey',
};

export const contactFields = [
  { name: 'fullName', label: 'Full Name', placeholder: 'Your full name', autoComplete: 'name', required: true, maxLength: 100 },
  { name: 'email', label: 'Email Address', placeholder: 'you@agency.com', autoComplete: 'email', type: 'email', required: true, maxLength: 254 },
  { name: 'agencyName', label: 'Agency / Business Name', placeholder: 'Your agency or business', autoComplete: 'organization', required: false, maxLength: 150, fullWidth: true },
  { name: 'message', label: 'Your Message', placeholder: 'Tell us how we can help...', required: true, maxLength: 3000, multiline: true },
] as const;

export type ContactFieldName = (typeof contactFields)[number]['name'];
export type ContactValues = Record<ContactFieldName, string>;

export const initialContactValues: ContactValues = { fullName: '', email: '', agencyName: '', message: '' };
export const contactValidation = {
  minimumMessageLength: 10,
  required: 'Please complete this field.',
  invalidEmail: 'Enter a valid email address.',
  shortMessage: 'Please include at least 10 characters in your message.',
  tooLong: 'Please shorten this field to the allowed length.',
};
