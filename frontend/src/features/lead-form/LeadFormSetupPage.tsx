import { useState } from 'react';
import { CheckCircle2, Eye, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { Dialog } from '../../components/ui/Dialog';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { UnsavedChangesDialog } from '../../components/ui/UnsavedChangesDialog';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { leadFormSetupContent } from '../../constants/lead-form';
import { useLeadFormSetup } from './hooks/useLeadFormSetup';
import { LeadFormEditor } from './components/LeadFormEditor';
import { LeadFormPreview } from './components/LeadFormPreview';
import { ProspectFormPreview } from './components/ProspectFormPreview';
import { liveWorkspaceContent } from '../../constants/live-workspace';
import { FormPublishing } from './components/FormPublishing';
import { FormDistribution } from './components/FormDistribution';
import './styles/lead-form-setup.css';

export function LeadFormSetupPage() {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const { register, formState: { errors, isSubmitting, isDirty }, isLive, publication, previewValues, hasSaved, saveConfiguration, discardChanges, clearSavedNotice } = useLeadFormSetup();
  const navigationBlocker = useUnsavedChanges(isDirty);
  const saveStateLabel = isDirty ? leadFormSetupContent.unsavedState : isLive ? liveWorkspaceContent.formSavedState : hasSaved ? leadFormSetupContent.savedState : leadFormSetupContent.draftState;

  return (
    <WorkspaceLayout pageTitle={leadFormSetupContent.pageTitle} searchQuery="" onSearchChange={() => {}} hideSearch>
      <form onSubmit={saveConfiguration} onChange={clearSavedNotice} noValidate>
        <Link className="lead-setup-back" to="/leads">{leadFormSetupContent.backLabel}</Link>
        <div className="lead-setup-page-heading">
          <div><span>{leadFormSetupContent.eyebrow}</span><h1>{leadFormSetupContent.pageTitle}</h1><p>{leadFormSetupContent.description}</p></div>
          <div className="setup-page-actions"><button className="button setup-preview-button" type="button" onClick={() => setIsPreviewOpen(true)}><Eye size={16} />{leadFormSetupContent.openPreview}</button><button className="button button--primary" type="submit" disabled={isSubmitting || !isDirty}><Save size={16} />{isLive ? liveWorkspaceContent.saveForm : leadFormSetupContent.saveLabel}</button></div>
        </div>
        <div className="setup-save-status"><StatusBadge tone={isDirty ? 'warning' : hasSaved ? 'success' : 'neutral'}>{saveStateLabel}</StatusBadge>{isDirty && <button type="button" onClick={discardChanges}>{leadFormSetupContent.discardChanges}</button>}</div>
        <div role="status" aria-live="polite">{hasSaved && <p className="lead-setup-saved"><CheckCircle2 size={16} />{isLive ? liveWorkspaceContent.formSaved : leadFormSetupContent.savedMessage}</p>}</div>
        {Object.keys(errors).length > 0 && <p className="setup-validation-summary" role="alert">{errors.root?.message ?? leadFormSetupContent.errorSummary}</p>}
        <div className="lead-setup-layout"><LeadFormEditor register={register} errors={errors} configuration={previewValues} /><LeadFormPreview configuration={previewValues} /></div>
        {publication ? <FormPublishing {...publication} hasUnsavedChanges={isDirty} /> : <FormDistribution />}
      </form>
      {isPreviewOpen && navigationBlocker.state !== 'blocked' && <Dialog title={leadFormSetupContent.previewDialogTitle} description={leadFormSetupContent.previewDialogDescription} onClose={() => setIsPreviewOpen(false)}><div className="setup-full-preview"><ProspectFormPreview configuration={previewValues} /></div></Dialog>}
      {navigationBlocker.state === 'blocked' && (
        <UnsavedChangesDialog onStay={navigationBlocker.reset} onLeave={navigationBlocker.proceed} />
      )}
    </WorkspaceLayout>
  );
}
