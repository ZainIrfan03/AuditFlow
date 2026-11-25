import { useState } from 'react';
import { ArrowLeft, Building2, CheckCircle2, ClipboardCheck, Info, ScanLine, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { SelectField } from '../../components/ui/SelectField';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { UnsavedChangesDialog } from '../../components/ui/UnsavedChangesDialog';
import { auditScopeOptions, auditStatusLabels, leadFormContent, manualLeadContent, priorityLabels } from '../../constants/leads';
import { useWorkspacePreview } from '../../contexts/WorkspacePreviewContext';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { ManualLeadFields } from './components/ManualLeadFields';
import { ManualLeadSection } from './components/ManualLeadSection';
import { useAddLeadForm } from './hooks/useAddLeadForm';
import type { AddLeadValues } from './schemas/add-lead';
import './styles/add-lead.css';

export function AddLeadPage() {
  const { activity, addDemoLead } = useWorkspacePreview();
  const [savedBusinessName, setSavedBusinessName] = useState('');
  const { register, reset, watch, submitLead, formState: { errors, isDirty, isSubmitting } } = useAddLeadForm(saveLead);
  const blocker = useUnsavedChanges(isDirty && !savedBusinessName);
  const auditScope = watch('auditScope');

  function saveLead(values: AddLeadValues) {
    addDemoLead(values);
    reset();
    setSavedBusinessName(values.businessName);
  }

  function startAnotherLead() {
    setSavedBusinessName('');
  }

  return (
    <WorkspaceLayout pageTitle={leadFormContent.title} searchQuery="" onSearchChange={() => {}} activity={activity} hideSearch>
      <div className="manual-lead-page">
        <Link className="manual-lead-back" to="/leads"><ArrowLeft size={16} aria-hidden="true" />{manualLeadContent.back}</Link>
        <div className="manual-lead-heading"><h1>{leadFormContent.title}</h1><p>{leadFormContent.description}</p></div>

        {savedBusinessName ? (
          <section className="manual-lead-panel manual-lead-success" aria-labelledby="manual-lead-saved">
            <span className="manual-lead-icon"><CheckCircle2 size={20} aria-hidden="true" /></span>
            <div role="status"><h2 id="manual-lead-saved">{manualLeadContent.savedTitle}</h2><p>{savedBusinessName}</p></div>
            <div className="manual-lead-actions">
              <button type="button" className="button button--secondary" onClick={startAnotherLead}>{manualLeadContent.addAnother}</button>
              <Link className="button button--primary" to="/leads">{manualLeadContent.viewLeads}</Link>
            </div>
          </section>
        ) : (
          <div className="manual-lead-layout">
            <form className="manual-lead-form" onSubmit={submitLead} noValidate aria-describedby="manual-lead-demo-note">
              <ManualLeadSection title={manualLeadContent.businessTitle} description={manualLeadContent.businessDescription} icon={Building2}>
                <ManualLeadFields names={manualLeadContent.businessFields} register={register} errors={errors} />
              </ManualLeadSection>
              <ManualLeadSection title={manualLeadContent.contactTitle} description={manualLeadContent.contactDescription} icon={UserRound}>
                <ManualLeadFields names={manualLeadContent.contactFields} register={register} errors={errors} />
              </ManualLeadSection>
              <ManualLeadSection title={manualLeadContent.auditTitle} description={manualLeadContent.auditDescription} icon={ScanLine}>
                <SelectField label={leadFormContent.scopeLabel} options={auditScopeOptions} {...register('auditScope')} error={errors.auditScope?.message} />
                {(auditScope === 'all' || auditScope === 'local') && <p className="manual-lead-scope-hint">{manualLeadContent.localSeoHint}</p>}
              </ManualLeadSection>
              {Object.keys(errors).length > 0 && <p role="alert" className="input-field-error">{leadFormContent.errorSummary}</p>}
              <div className="manual-lead-actions">
                <Link className="button button--secondary" to="/leads">{leadFormContent.cancelLabel}</Link>
                <button className="button button--primary" type="submit" disabled={isSubmitting}>{leadFormContent.saveLabel}</button>
              </div>
            </form>

            <aside className="manual-lead-aside">
              <ManualLeadSection title={manualLeadContent.saveSummary} description={manualLeadContent.saveSummaryDescription} icon={ClipboardCheck}>
                <dl className="manual-lead-summary">
                  <div><dt>{leadFormContent.stageLabel}</dt><dd><StatusBadge tone="success">{leadFormContent.newStage}</StatusBadge></dd></div>
                  <div><dt>{leadFormContent.statusLabel}</dt><dd>{auditStatusLabels['not-started']}</dd></div>
                  <div><dt>{leadFormContent.priorityLabel}</dt><dd>{priorityLabels['not-scored']}</dd></div>
                </dl>
              </ManualLeadSection>
              <p className="manual-lead-note" id="manual-lead-demo-note"><Info size={17} aria-hidden="true" />{leadFormContent.previewNote}</p>
            </aside>
          </div>
        )}
      </div>
      {blocker.state === 'blocked' && <UnsavedChangesDialog onStay={blocker.reset} onLeave={blocker.proceed} />}
    </WorkspaceLayout>
  );
}
