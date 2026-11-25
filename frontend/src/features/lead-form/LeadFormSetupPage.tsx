import { useState } from 'react';
import { CheckCircle2, Eye, Info, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { Dialog } from '../../components/ui/Dialog';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { UnsavedChangesDialog } from '../../components/ui/UnsavedChangesDialog';
import { useWorkspacePreview } from '../../contexts/WorkspacePreviewContext';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { leadFormSetupContent } from '../../constants/lead-form';
import { useLeadFormSetup } from './hooks/useLeadFormSetup';
import { LeadFormEditor } from './components/LeadFormEditor';
import { LeadFormPreview } from './components/LeadFormPreview';
import { ProspectFormPreview } from './components/ProspectFormPreview';
import { FormDistribution } from './components/FormDistribution';
import { LeadCaptureFlow } from './components/LeadCaptureFlow';
import './styles/lead-form-setup.css';

export function LeadFormSetupPage() {
  const { activity } = useWorkspacePreview();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const { register, formState: { errors, isSubmitting, isDirty }, previewValues, hasSaved, saveConfiguration, discardChanges, clearSavedNotice, uploadLogo, removeLogo, isUploadingLogo, logoError } = useLeadFormSetup();
  const navigationBlocker = useUnsavedChanges(isDirty || isUploadingLogo);
  const saveStateLabel = isDirty ? leadFormSetupContent.unsavedState : hasSaved ? leadFormSetupContent.savedState : leadFormSetupContent.draftState;

  return (
    <WorkspaceLayout pageTitle={leadFormSetupContent.pageTitle} searchQuery="" onSearchChange={() => {}} activity={activity} hideSearch>
      <form onSubmit={saveConfiguration} onChange={clearSavedNotice} noValidate>
        <Link className="lead-setup-back" to="/leads">{leadFormSetupContent.backLabel}</Link>
        <div className="lead-setup-page-heading">
          <div><span>{leadFormSetupContent.eyebrow}</span><h1>{leadFormSetupContent.pageTitle}</h1><p>{leadFormSetupContent.description}</p></div>
          <div className="setup-page-actions"><button className="button setup-preview-button" type="button" onClick={() => setIsPreviewOpen(true)}><Eye size={16} />{leadFormSetupContent.openPreview}</button><button className="button button--primary" type="submit" disabled={isSubmitting || isUploadingLogo || !isDirty}><Save size={16} />{leadFormSetupContent.saveLabel}</button></div>
        </div>
        <div className="setup-save-status"><StatusBadge tone={isDirty ? 'warning' : hasSaved ? 'success' : 'neutral'}>{saveStateLabel}</StatusBadge>{isDirty && <button type="button" onClick={discardChanges}>{leadFormSetupContent.discardChanges}</button>}</div>
        <div role="status" aria-live="polite">{hasSaved && <p className="lead-setup-saved"><CheckCircle2 size={16} />{leadFormSetupContent.savedMessage}</p>}</div>
        {Object.keys(errors).length > 0 && <p className="setup-validation-summary" role="alert">{leadFormSetupContent.errorSummary}</p>}
        <div className="lead-setup-layout"><LeadFormEditor register={register} errors={errors} brandColor={previewValues.brandColor} selectedScope={previewValues.auditScope} logoUploadProps={{ logoDataUrl: previewValues.logoDataUrl, agencyName: previewValues.agencyName, isUploading: isUploadingLogo, error: logoError || errors.logoDataUrl?.message, onUpload: uploadLogo, onRemove: removeLogo }} /><LeadFormPreview configuration={previewValues} /></div>
        <FormDistribution />
        <LeadCaptureFlow />
        <p className="lead-setup-demo-note"><Info size={14} />{leadFormSetupContent.demoNote}</p>
      </form>
      {isPreviewOpen && navigationBlocker.state !== 'blocked' && <Dialog title={leadFormSetupContent.previewDialogTitle} description={leadFormSetupContent.previewDialogDescription} onClose={() => setIsPreviewOpen(false)}><div className="setup-full-preview"><ProspectFormPreview configuration={previewValues} /></div></Dialog>}
      {navigationBlocker.state === 'blocked' && (
        <UnsavedChangesDialog onStay={navigationBlocker.reset} onLeave={navigationBlocker.proceed} />
      )}
    </WorkspaceLayout>
  );
}
