import { ArrowRight, CircleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { demoAppointments } from '../../../constants/appointment-fixtures';
import { workflowContent } from '../../../constants/workspace-workflow';
import { useWorkspacePreview } from '../../../contexts/WorkspacePreviewContext';
import { getLeadWorkflow } from '../../../lib/lead-workflow';
import { getLeadActions } from '../../../lib/workspace-actions';

export function NeedsAttention() {
  const { leads, auditRuns, queuedDemoReportIds } = useWorkspacePreview();
  const items = leads.flatMap((lead) => {
    const workflow = getLeadWorkflow(lead, auditRuns, demoAppointments, queuedDemoReportIds);
    return getLeadActions(lead, workflow, queuedDemoReportIds).attention.map((action) => ({ ...action, lead }));
  });

  return (
    <section className="dashboard-attention" id="needs-attention" tabIndex={-1} aria-labelledby="dashboard-attention-title">
      <header><CircleAlert size={21} aria-hidden="true" /><div><h2 id="dashboard-attention-title">{workflowContent.attention} <span>{items.length}</span></h2><p>{workflowContent.attentionDescription}</p></div></header>
      {items.length ? <ul>{items.map(({ lead, label, path }) => <li key={`${lead.id}-${label}`}><Link to={path}><span>{label}<small>{lead.businessName}</small></span><ArrowRight size={16} aria-hidden="true" /></Link></li>)}</ul> : <p>{workflowContent.clearAttention}</p>}
    </section>
  );
}
