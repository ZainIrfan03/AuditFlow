import { leadActionsContent } from './lead-actions.ts';
import type { BusinessCategoryName } from '../types/audit';

export const businessCategories = [
  'Restaurant', 'Clinic', 'Law Firm', 'Online Store', 'Salon', 'Real Estate', 'Digital Agency', 'Other',
] as const satisfies readonly BusinessCategoryName[];

export const businessCategoryOptions = [
  { value: '', label: leadActionsContent.automaticCategory },
  ...businessCategories.map((name) => ({ value: name, label: name })),
];

/** Notes the report adds for each business category (Deliverable-I, Table 2.18). */
export const categoryReportNotes: Partial<Record<BusinessCategoryName, string>> = {
  Restaurant: 'For restaurants, we also look at how easily guests can reserve or order. Clear opening hours and an easy-to-find menu help too.',
  Clinic: 'For clinics, we also look at how easily patients can request an appointment and whether the site gives them reasons to trust it.',
  'Law Firm': 'For law firms, we also look at how easily visitors can request a consultation.',
  Salon: 'For salons, we also look at how easily clients can book online.',
  'Real Estate': 'For real estate businesses, we also look at how easily visitors can ask about or view a property.',
  'Digital Agency': 'For agencies, we also look at how easily visitors can request a quote. A public business listing matters less if you serve clients remotely.',
  'Online Store': 'For online stores, we also look at the path to purchase. A public business listing is optional if you only sell online.',
};
