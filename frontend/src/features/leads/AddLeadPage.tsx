import { useState } from 'react';
import { ArrowLeft, Building2, CheckCircle2, ClipboardCheck, Info, ScanLine, UserRound } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { SelectField } from '../../components/ui/SelectField';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { UnsavedChangesDialog } from '../../components/ui/UnsavedChangesDialog';
import { auditScopeOptions, auditStatusLabels, crmStageLabels, crmStageTones, leadFormContent, leadFormFields, manualLeadContent } from '../../constants/leads';
import { availableAuditModules, liveAuditContent, liveWorkspaceContent } from '../../constants/live-workspace';
import { showApiError } from '../../lib/form-errors';
import { leadDetailsPath, leadsRoute } from '../../constants/routes';
import { workflowContent } from '../../constants/workspace-workflow';
import { useWorkspace } from '../../contexts/workspace-context';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { getAuditReadiness } from '../../lib/audit-readiness';
import type { Lead } from '../../types/lead';
import { AuditReadiness } from './components/AuditReadiness';
import { ManualLeadFields } from './components/ManualLeadFields';
import { ManualLeadSection } from './components/ManualLeadSection';
import { useAddLeadForm } from './hooks/useAddLeadForm';
import type { AddLeadValues } from './schemas/add-lead';
import './styles/add-lead.css';

export function AddLeadPage() {
  const [searchParams] = useSearchParams();
  const leadId = searchParams.get('edit');
  return <ManualLeadRoute key={leadId ?? 'new'} leadId={leadId} />;
}

function ManualLeadRoute({ leadId }: { leadId: string | null }) {
  const { leads } = useWorkspace();
  const [savedLead] = useState(() => leads.find(({ id }) => id === leadId));
  if (leadId && !savedLead) {
    return (
      <WorkspaceLayout pageTitle={workflowContent.editTitle} searchQuery="" onSearchChange={() => {}} hideSearch>
        <div className="manual-lead-page">
          <Link className="manual-lead-back" to={leadsRoute}><ArrowLeft size={16} aria-hidden="true" />{manualLeadContent.back}</Link>
          <div className="manual-lead-heading"><h1>{workflowContent.editUnavailable}</h1><p>{workflowContent.editUnavailableDescription}</p></div>
        </div>
      </WorkspaceLayout>
    );
  }
  return <ManualLeadForm savedLead={savedLead} />;
}

function ManualLeadForm({ savedLead }: { savedLead?: Lead }) {
  const { isLive, saveLead, leads } = useWorkspace();
  const [saved, setSaved] = useState<{ id: string; name: string; queued: boolean }>();
  const { register, reset, setError, watch, handleSubmit, submitLead, formState: { errors, isDirty, isSubmitting } } = useAddLeadForm((values) => submitValues(values), savedLead);
  const blocker = useUnsavedChanges(isDirty && !saved);
  const [website, location, mapsUrl, auditScope] = watch(['website', 'location', 'mapsUrl', 'auditScope']);
  const readiness = getAuditReadiness({ website, location, mapsUrl, auditScope }, isLive ? availableAuditModules : undefined);
  const hasReadyModule = readiness.some(({ missing }) => !missing);
  const currentLead = leads.find(({ id }) => id === savedLead?.id);
  const isAuditInProgress = currentLead?.auditStatus === 'queued' || currentLead?.auditStatus === 'running';
  const stage = currentLead?.crmStage ?? 'new-lead';
  const pageTitle = savedLead ? workflowContent.editTitle : leadFormContent.title;

  async function submitValues(values: AddLeadValues, shouldQueue = false) {
    try {
      const id = await saveLead(values, shouldQueue, savedLead?.id);
      reset();
      setSaved({ id, name: values.businessName, queued: shouldQueue });
    } catch (error) {
      showApiError(error, setError, leadFormFields.map(({ name }) => name));
    }
  }

  return (
    <WorkspaceLayout pageTitle={pageTitle} searchQuery="" onSearchChange={() => {}} hideSearch>
      <div className="manual-lead-page">
        <Link className="manual-lead-back" to="/leads"><ArrowLeft size={16} aria-hidden="true" />{manualLeadContent.back}</Link>
        <div className="manual-lead-heading"><h1>{pageTitle}</h1><p>{leadFormContent.description}</p></div>

        {saved ? (
          <section className="manual-lead-panel manual-lead-success" aria-labelledby="manual-lead-saved">
            <span className="manual-lead-icon"><CheckCircle2 size={20} aria-hidden="true" /></span>
            <div role="status"><h2 id="manual-lead-saved">{savedLead ? manualLeadContent.updatedTitle : manualLeadContent.savedTitle}</h2><p>{saved.name}</p>{saved.queued && <p>{isLive ? liveAuditContent.queuedConfirmation : workflowContent.queuedConfirmation}</p>}</div>
            <div className="manual-lead-actions">
              {!savedLead && <button type="button" className="button button--secondary" onClick={() => setSaved(undefined)}>{manualLeadContent.addAnother}</button>}
              <Link className="button button--primary" to={leadDetailsPath(saved.id)}>{workflowContent.viewContact}</Link>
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
              {Object.keys(errors).length > 0 && <p role="alert" className="input-field-error">{errors.root?.message ?? leadFormContent.errorSummary}</p>}
              <div className="manual-lead-actions">
                <Link className="button button--secondary" to="/leads">{leadFormContent.cancelLabel}</Link>
                <button className="button button--secondary" type="submit" disabled={isSubmitting}>{leadFormContent.saveLabel}</button>
                <button type="button" className="button button--primary" disabled={isSubmitting || !hasReadyModule || isAuditInProgress}
                  onClick={handleSubmit((values) => submitValues(values, true))}>{isLive ? liveAuditContent.saveAndRun : workflowContent.queue}</button>
              </div>
              {isAuditInProgress && <p className="manual-lead-scope-hint">{workflowContent.auditActive}</p>}
            </form>

            <aside className="manual-lead-aside">
              <ManualLeadSection title={workflowContent.readiness} description={manualLeadContent.readinessDescription} icon={ScanLine}>
                <AuditReadiness modules={readiness} />
              </ManualLeadSection>
              <ManualLeadSection title={manualLeadContent.saveSummary} description={manualLeadContent.saveSummaryDescription} icon={ClipboardCheck}>
                <dl className="manual-lead-summary">
                  <div><dt>{leadFormContent.stageLabel}</dt><dd><StatusBadge tone={crmStageTones[stage]}>{crmStageLabels[stage]}</StatusBadge></dd></div>
                  <div><dt>{leadFormContent.statusLabel}</dt><dd>{auditStatusLabels[currentLead?.auditStatus ?? 'not-started']}</dd></div>
                </dl>
              </ManualLeadSection>
              <p className="manual-lead-note" id="manual-lead-demo-note"><Info size={17} aria-hidden="true" />{isLive ? liveWorkspaceContent.leadPreviewNote : leadFormContent.previewNote}</p>
            </aside>
          </div>
        )}
      </div>
      {blocker.state === 'blocked' && <UnsavedChangesDialog onStay={blocker.reset} onLeave={blocker.proceed} />}
    </WorkspaceLayout>
  );
}
