import type { LeadFormConfiguration } from '../types/lead-form';
import { Building2, FileText, Globe, MapPin, Phone, ScanLine, Zap } from 'lucide-react';

export const initialLeadFormConfiguration: LeadFormConfiguration = {
  formName: 'Website audit request', heading: 'Discover your website’s next opportunity.',
  description: 'Share a few details about your business to request a website review from our team.',
  agencyName: 'Northstar Studio', brandColor: '#00BF62', logoDataUrl: '', auditScope: 'all',
  requireContactName: true, showPhone: false, showLocation: true, showMapsUrl: false,
};

export const leadFormSetupContent = {
  pageTitle: 'Lead Form Setup', eyebrow: 'LEAD CAPTURE', title: 'A first impression, in your brand.',
  description: 'Configure the form your prospects will see. One form for your hosted page and website embed.',
  backLabel: 'Back to leads', saveLabel: 'Save preview changes',
  savedMessage: 'Changes saved in this preview. They stay while you navigate and reset on refresh.',
  demoNote: 'Frontend preview only. Publishing, hosted links, and embedded submissions need the backend connection.',
  contentTitle: 'Form content', contentDescription: 'Keep the introduction clear and welcoming.',
  formNameLabel: 'Internal form name', headingLabel: 'Form heading', descriptionLabel: 'Description',
  auditScopeLabel: 'Audits to request',
  fieldsTitle: 'Fields to collect', fieldsDescription: 'Business name, website, and email are always required.',
  brandingTitle: 'Agency branding', agencyNameLabel: 'Agency name', colorLabel: 'Brand color',
  distributionTitle: 'Share your form', hostedLabel: 'Hosted form link', embedLabel: 'Website embed',
  distributionDescription: 'Both will use this same saved form configuration.', unavailable: 'Available after backend integration',
  previewLabel: 'Live form preview', previewBadge: 'Preview', previewDescription: 'Your changes appear here as you edit.',
  previewSubmit: 'Request My Audit', previewNote: 'Design preview only. No lead will be submitted.',
  required: 'Required', optional: 'Optional',
  scopePrefix: 'Requested scope',
  previewFields: {
    businessName: { label: 'Business name', placeholder: 'Your business name' },
    website: { label: 'Website URL', placeholder: 'https://yourwebsite.com' },
    contactName: { label: 'Your name', placeholder: 'Your full name' },
    email: { label: 'Email address', placeholder: 'you@business.com' },
    phone: { label: 'Phone', placeholder: '+92 300 0000000' },
    location: { label: 'Location', placeholder: 'City, country' },
    mapsUrl: { label: 'Google Maps / Business Profile URL', placeholder: 'https://maps.google.com/...' },
  },
  errors: { required: 'Please complete this field.', description: 'Use 10–500 characters for the description.', length: 'Please shorten this value.', color: 'Choose a valid hex color.' },
  openPreview: 'Open preview', previewDialogTitle: 'Prospect form preview',
  previewDialogDescription: 'This is the current design, including any unsaved changes. Submissions are disabled.',
  desktop: 'Desktop', mobile: 'Mobile', previewSizeLabel: 'Preview screen size',
  discardChanges: 'Discard changes', unsavedState: 'Unsaved changes', savedState: 'Saved in preview', draftState: 'Preview draft',
  localSeoFieldHint: 'Location and a Google Maps link help match the right business listing. Prospects can leave both blank.',
  errorSummary: 'Please review the highlighted fields before saving.',
  scopeTitle: 'Choose the audit scope', scopeDescription: 'Select which modules the form will request. This applies to new leads from this form.',
  recommended: 'Recommended', requiredGroup: 'Always required', optionalGroup: 'Optional details',
  contentStep: '01', scopeStep: '02', fieldsStep: '03', brandingStep: '04',
  contactRequirement: 'Contact name is required', contactRequirementDescription: 'Turn off to let prospects leave their name blank.',
  brandingDescription: 'Apply your agency identity consistently to this form.',
  sharingTitle: 'One form. Two ways to share.', sharingDescription: 'Hosted and embedded access will use the same configuration and submission workflow.',
  hostedDescription: 'Share a direct form link with prospects.', embedDescription: 'Place the same form inside your agency website.',
  hostedPlaceholder: 'Your hosted form link will appear here', embedPlaceholder: 'Embed code will appear after publishing',
  copyLink: 'Copy link', copyEmbed: 'Copy embed', notPublished: 'Not published',
  workflowTitle: 'From inquiry to your next conversation', workflowDescription: 'Workflow overview only. Processing and delivery are not active in this preview; partial reports require review.',
  workflowSteps: ['Prospect submits', 'Lead enters CRM', 'Selected audits run', 'Branded report', 'Calendly booking'],
} as const;

export const leadFormScopeCards = [
  { value: 'all', title: 'All three audits', description: 'Technical SEO, Local SEO, and Website Optimization.', icon: ScanLine },
  { value: 'technical', title: 'Technical SEO', description: 'Page structure, crawl checks, and technical findings.', icon: FileText },
  { value: 'local', title: 'Local SEO', description: 'Available public listing details and business matching.', icon: MapPin },
  { value: 'optimization', title: 'Website Optimization', description: 'Performance signals and practical usability checks.', icon: Zap },
] as const;

export const leadFormRequiredFields = [
  { label: 'Business name', icon: Building2 }, { label: 'Website URL', icon: Globe }, { label: 'Email address', icon: FileText },
];
export const leadFormOptionalFields = [
  { name: 'showPhone', title: 'Phone number', description: 'Give prospects another way to be contacted.', icon: Phone, recommendedForLocalSeo: false },
  { name: 'showLocation', title: 'Business location', description: 'Add context for public business listing matching.', icon: MapPin, recommendedForLocalSeo: true },
  { name: 'showMapsUrl', title: 'Google Maps / Business Profile URL', description: 'Let prospects identify their public business listing.', icon: Globe, recommendedForLocalSeo: true },
] as const;
