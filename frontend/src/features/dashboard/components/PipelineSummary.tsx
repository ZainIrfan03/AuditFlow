import { Link } from 'react-router-dom';
import { dashboardContent } from '../../../constants/dashboard';
import { crmStageLabels, crmStages } from '../../../constants/leads';
import { leadStagePath } from '../../../constants/routes';
import type { Lead } from '../../../types/lead';

export function PipelineSummary({ leads }: { leads: readonly Lead[] }) {
  return (
    <section className="dashboard-pipeline" aria-labelledby="dashboard-pipeline-title">
      <h2 id="dashboard-pipeline-title">{dashboardContent.pipelineTitle}</h2>
      <p>{dashboardContent.pipelineDescription}</p>
      <ul>
        {crmStages.map((stage) => (
          <li key={stage}>
            <Link to={leadStagePath(stage)}><span>{crmStageLabels[stage]}</span><strong>{leads.filter(({ crmStage }) => crmStage === stage).length}</strong></Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
