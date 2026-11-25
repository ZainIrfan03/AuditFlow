import '../styles/lead-dialog.css';
import { Dialog } from '../../../components/ui/Dialog';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { auditScopeOptions, auditStatusLabels, auditStatusTones, leadFormContent, priorityLabels, priorityTones } from '../../../constants/leads';
import type { Lead } from '../../../types/lead';

export function LeadDetailsDrawer({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const detailFields = [
    { label: leadFormContent.contactLabel, value: lead.contactName },
    { label: leadFormContent.emailLabel, value: lead.email },
    { label: leadFormContent.websiteLabel, value: lead.website },
    { label: leadFormContent.phoneLabel, value: lead.phone },
    { label: leadFormContent.locationLabel, value: lead.location },
    { label: leadFormContent.scopeLabel, value: auditScopeOptions.find((option) => option.value === lead.auditScope)?.label },
    { label: leadFormContent.stageLabel, value: lead.crmStage },
    { label: leadFormContent.sourceLabel, value: lead.source },
  ];

  return <Dialog variant="drawer" title={leadFormContent.detailsTitle} description={lead.businessName} onClose={onClose}><div className="lead-drawer-title"><span className="lead-drawer-mark">{lead.businessName.slice(0, 1)}</span><h3>{lead.businessName}</h3></div><div className="lead-drawer-badges"><div><span>{leadFormContent.statusLabel}</span><StatusBadge tone={auditStatusTones[lead.auditStatus]}>{auditStatusLabels[lead.auditStatus]}</StatusBadge></div><div><span>{leadFormContent.priorityLabel}</span><StatusBadge tone={priorityTones[lead.priority]}>{priorityLabels[lead.priority]}</StatusBadge></div></div><dl className="lead-detail-list">{detailFields.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value || leadFormContent.noValue}</dd></div>)}</dl><p className="lead-drawer-note">{leadFormContent.detailsNote}</p></Dialog>;
}
