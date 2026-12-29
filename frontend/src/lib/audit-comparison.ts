import type { AuditFinding, AuditModuleResult, AuditRun } from '../types/audit';

function hasCompleteCoverage(module: AuditModuleResult) {
  return module.status === 'completed' && module.total > 0 && module.checked === module.total && Boolean(module.checkSetId);
}

function matchesFinding(first: AuditFinding, second: AuditFinding) {
  return first.title === second.title && first.evidence.source === second.evidence.source;
}

export function getAuditComparison(current: AuditRun, runs: readonly AuditRun[]) {
  const previousRuns = runs.filter((run) => run.leadId === current.leadId && run.scope === current.scope && run.requestedAt < current.requestedAt);
  previousRuns.sort((first, second) => second.requestedAt.localeCompare(first.requestedAt));

  for (const previous of previousRuns) {
    const modules = current.modules.flatMap((currentModule) => {
      const previousModule = previous.modules.find(({ type }) => type === currentModule.type);
      if (!previousModule || !hasCompleteCoverage(currentModule) || !hasCompleteCoverage(previousModule)
        || currentModule.total !== previousModule.total || currentModule.checkSetId !== previousModule.checkSetId) return [];

      const open = currentModule.findings.flatMap((finding) => {
        const earlierFinding = previousModule.findings.find((candidate) => matchesFinding(finding, candidate));
        return earlierFinding ? [{ finding, earlierFinding }] : [];
      });
      return [{
        type: currentModule.type,
        resolved: previousModule.findings.filter((finding) => !currentModule.findings.some((candidate) => matchesFinding(finding, candidate))),
        added: currentModule.findings.filter((finding) => !previousModule.findings.some((candidate) => matchesFinding(finding, candidate))),
        open,
      }];
    });
    if (modules.length > 0) return { previous, modules };
  }
}
