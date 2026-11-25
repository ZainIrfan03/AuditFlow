import { CalendarDays, Check, CheckCircle2, FileText, Link2, Mail, ShieldCheck } from 'lucide-react';
import { productContent, productPreviewData } from '../../../constants/product';

interface ProductPreviewProps { activeStepIndex: number }

function LeadCapturePreview() {
  return (
    <>
      <div className="tour-lead-fields">
        {productPreviewData.leadFields.map((leadField) => <div key={leadField.label}><span>{leadField.label}</span><strong>{leadField.value}</strong></div>)}
      </div>
      <div className="tour-note"><CheckCircle2 size={19} /><div><strong>{productPreviewData.leadNote}</strong><span>{productPreviewData.leadDetail}</span></div></div>
    </>
  );
}

function AuditResultsPreview() {
  return (
    <>
      <div className="tour-audit-list">
        {productPreviewData.modules.map(({ title, detail, icon: Icon }) => <div key={title}><span className="tour-module-icon"><Icon size={18} /></span><div><strong>{title}</strong><span>{detail}</span></div><span className="tour-module-status"><Check size={13} />{productPreviewData.moduleStatus}</span></div>)}
      </div>
      <p className="tour-evidence"><ShieldCheck size={16} />{productPreviewData.auditNote}</p>
    </>
  );
}

function BrandedReportPreview() {
  return (
    <>
      <div className="tour-report-document"><div className="tour-report-title"><FileText size={23} /><div><h4>{productPreviewData.reportTitle}</h4><span>{productPreviewData.reportSubtitle}</span></div></div><p>{productPreviewData.reportSummary}</p><ul>{productPreviewData.reportFindings.map((finding) => <li key={finding}><Check size={14} />{finding}</li>)}</ul></div>
      <div className="tour-report-delivery"><span><CheckCircle2 size={15} />{productPreviewData.reportFooter}</span><span><Mail size={15} />{productPreviewData.reportEmail}</span></div>
    </>
  );
}

function AppointmentPreview() {
  return (
    <>
      <div className="tour-appointment"><span className="tour-calendar-icon"><CalendarDays size={28} /></span><p>{productPreviewData.meetingProvider}</p><h4>{productPreviewData.meetingTitle}</h4><strong>{productPreviewData.meetingDate}</strong><span>{productPreviewData.meetingDuration}</span></div>
      <div className="tour-appointment-link"><Link2 size={16} /><span>{productPreviewData.meetingLead}</span><strong>{productPreviewData.meetingStage}</strong></div>
    </>
  );
}

export function ProductPreview({ activeStepIndex }: ProductPreviewProps) {
  const activeStep = productContent.steps[activeStepIndex];

  return (
    <div className="product-preview" id="workflow-demo">
      <div className="tour-window-bar"><span className="tour-window-dots" aria-hidden="true"><i /><i /><i /></span><span>{productContent.workspaceLabel}</span><span className="tour-sample-label">{productContent.sampleLabel}</span></div>
      <div className="tour-workspace-row"><span className="tour-workspace-mark">AG</span><div><strong>{productContent.workspace}</strong><span>{productContent.previewLabel}</span></div><ShieldCheck size={19} aria-hidden="true" /></div>
      <div className="tour-panel" key={activeStep.id}>
        <div className="tour-panel-heading"><span>{activeStep.label}</span><span className="tour-panel-status"><CheckCircle2 size={13} />{activeStep.status}</span></div>
        <h3>{activeStep.panelTitle}</h3><p className="tour-panel-description">{activeStep.panelDescription}</p>
        <div className="tour-business"><span>{productContent.businessInitials}</span><div><strong>{productContent.business}</strong><span>{productContent.businessCategory}</span></div></div>
        <div className="tour-panel-content">
          {activeStepIndex === 0 && <LeadCapturePreview />}
          {activeStepIndex === 1 && <AuditResultsPreview />}
          {activeStepIndex === 2 && <BrandedReportPreview />}
          {activeStepIndex === 3 && <AppointmentPreview />}
        </div>
      </div>
      <div className="tour-progress" role="progressbar" aria-label={productContent.progressLabel} aria-valuemin={1} aria-valuemax={productContent.steps.length} aria-valuenow={activeStepIndex + 1}>
        {productContent.steps.map((step, stepIndex) => <span key={step.id} className={stepIndex <= activeStepIndex ? 'is-complete' : ''} />)}
      </div>
    </div>
  );
}
