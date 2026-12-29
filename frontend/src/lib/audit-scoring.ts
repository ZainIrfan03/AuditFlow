import { auditCheckCatalogue, checkStateValues, scoringConfigVersion } from '../constants/audit-checks.ts';
import type { AuditCheckResult, AuditCheckState, AuditModuleResult, AuditModuleType, AuditRun, BusinessCategoryName } from '../types/audit';

const checksByCode = new Map(auditCheckCatalogue.map((check) => [check.code, check]));

export function getCheckDefinition(code: string) {
  return checksByCode.get(code);
}

/** Common checks for a module, plus the one its business category adds. */
export function getModuleChecks(type: AuditModuleType, category: BusinessCategoryName = 'Other') {
  return auditCheckCatalogue.filter(({ module, categories }) => module === type && (!categories || categories.includes(category)));
}

function isEvaluated(state: AuditCheckState): state is keyof typeof checkStateValues {
  return state in checkStateValues;
}

export function scoreChecks(checks: readonly AuditCheckResult[]) {
  const applicable = checks.filter(({ state }) => state !== 'inapplicable');
  let checked = 0;
  let totalWeight = 0;
  let earnedWeight = 0;
  for (const { code, state } of applicable) {
    if (!isEvaluated(state)) continue;
    const weight = getCheckDefinition(code)?.weight ?? 0;
    checked += 1;
    totalWeight += weight;
    earnedWeight += weight * checkStateValues[state];
  }
  return {
    checked,
    total: applicable.length,
    score: totalWeight ? Math.round(100 * earnedWeight / totalWeight) : undefined,
    coverage: applicable.length ? Math.round(100 * checked / applicable.length) : undefined,
    status: checked === 0 ? 'failed' as const : checked < applicable.length ? 'partial' as const : 'completed' as const,
  };
}

/** Builds a finished module; checks without a listed state passed. */
export function createModuleResult(
  type: AuditModuleType,
  states: Readonly<Record<string, AuditCheckState>>,
  { category, ...details }: Pick<AuditModuleResult, 'findings' | 'note'> & { category?: BusinessCategoryName },
): AuditModuleResult {
  const checks = getModuleChecks(type, category).map(({ code }) => ({ code, state: states[code] ?? 'passed' }));
  const checkSetId = [scoringConfigVersion, ...checks.map(({ code }) => code)].join('|');
  return { type, checks, checkSetId, ...scoreChecks(checks), ...details };
}

export function getAuditTotals(modules: AuditRun['modules']) {
  const finished = modules.filter(({ status }) => status !== 'queued' && status !== 'running');
  const scores = finished.flatMap(({ score }) => score ?? []);
  return {
    score: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : undefined,
    coverage: scoreChecks(finished.flatMap(({ checks }) => checks)).coverage,
  };
}
