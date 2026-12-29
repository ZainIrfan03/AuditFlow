import assert from 'node:assert/strict';
import { test } from 'node:test';
import { demoAuditRuns } from '../src/constants/audit-fixtures.ts';
import { createModuleResult, getAuditTotals, getModuleChecks, scoreChecks } from '../src/lib/audit-scoring.ts';

test('module scores weigh passed, warning, and failed checks and ignore the rest', () => {
  const checks = [
    { code: 'TS-01', state: 'passed' }, { code: 'TS-02', state: 'warning' }, { code: 'TS-03', state: 'failed' },
    { code: 'TS-05', state: 'not-checked' }, { code: 'TS-07', state: 'inapplicable' },
  ];
  // Weights 2, 1, 1: (2 + 0.5 + 0) / 4. Three of four applicable checks were completed.
  assert.deepEqual(scoreChecks(checks), { checked: 3, total: 4, score: 63, coverage: 75, status: 'partial' });
});

test('a module without evaluated or applicable checks has no score', () => {
  const unchecked = scoreChecks([{ code: 'TS-01', state: 'not-checked' }]);
  assert.equal(unchecked.score, undefined);
  assert.equal(unchecked.coverage, 0);
  assert.equal(unchecked.status, 'failed');
  assert.equal(scoreChecks([{ code: 'LS-02', state: 'inapplicable' }]).coverage, undefined);
});

test('the business category adds at most one conversion check', () => {
  const codes = (category) => getModuleChecks('optimization', category).map(({ code }) => code);
  assert.equal(codes('Other').length, 7);
  assert.equal(codes('Clinic').at(-1), 'WO-08');
  assert.equal(codes('Online Store').at(-1), 'WO-09');
  assert.equal(codes('Online Store').length, 8);
});

test('the overall score averages only modules that have a score', () => {
  const technical = createModuleResult('technical', {}, { findings: [] });
  const local = createModuleResult('local', { 'LS-01': 'failed', 'LS-02': 'inapplicable', 'LS-03': 'inapplicable', 'LS-04': 'inapplicable', 'LS-05': 'inapplicable' }, { findings: [] });
  const failed = { type: 'optimization', status: 'failed', checks: [], checked: 0, total: 0, findings: [] };
  assert.equal(local.score, 33);
  assert.equal(getAuditTotals([technical, local, failed]).score, 67);
  assert.deepEqual(getAuditTotals([]), { score: undefined, coverage: undefined });
});

test('sample findings match the warning and failed checks they explain', () => {
  for (const { id, status, modules } of demoAuditRuns) {
    if (status === 'running') continue;
    for (const { type, checks, findings } of modules) {
      const flagged = checks.filter(({ state }) => state === 'warning' || state === 'failed').map(({ code }) => code).sort();
      assert.deepEqual(findings.map(({ code }) => code).sort(), flagged, `${id} ${type}`);
    }
    const allEvaluated = modules.every((module) => module.status === 'completed');
    assert.equal(status === 'completed', allEvaluated, id);
  }
});
