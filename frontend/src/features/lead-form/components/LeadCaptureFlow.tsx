import { Workflow } from 'lucide-react';
import { leadFormSetupContent } from '../../../constants/lead-form';

export function LeadCaptureFlow() {
  return <section className="setup-capture-flow" aria-labelledby="setup-capture-flow-title"><div><Workflow size={21} aria-hidden="true" /><div><h2 id="setup-capture-flow-title">{leadFormSetupContent.workflowTitle}</h2><p>{leadFormSetupContent.workflowDescription}</p></div></div><ol>{leadFormSetupContent.workflowSteps.map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span><strong>{step}</strong></li>)}</ol></section>;
}
