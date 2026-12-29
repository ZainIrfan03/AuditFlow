import { categoryReportNotes } from '../constants/business-categories.ts';
import type { AuditRun } from '../types/audit';

/** The notes describe the category's conversion check, so they only apply when Website Optimization was checked. */
export function getCategoryNote({ category, modules }: Pick<AuditRun, 'category' | 'modules'>) {
  const hasConversionCheck = modules.some(({ type, checked }) => type === 'optimization' && checked > 0);
  return category && category.source !== 'general' && hasConversionCheck ? categoryReportNotes[category.name] : undefined;
}
