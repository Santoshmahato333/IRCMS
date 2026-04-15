import { DOMAIN_WEIGHTS, SCORE_THRESHOLD } from './types.ts';
import type { ChecklistInstance, RiskFlag, ScoreResult, ScoreStatus } from './types.ts';

function calculateDomainScore(domainItems: ChecklistInstance[]): number {
  if (domainItems.length === 0) {
    return 0;
  }

  const passingItems = domainItems.filter((item) => item.status === 'pass').length;
  const applicableItems = domainItems.filter((item) => item.status !== 'not_applicable').length;

  if (applicableItems === 0) {
    return 0;
  }

  return (passingItems / applicableItems) * 100;
}

export function calculateScore(
  checklistInstances: ChecklistInstance[],
  riskFlags: RiskFlag[]
): ScoreResult {
  const domainScores: Record<number, number> = {};

  for (const domain of Object.keys(DOMAIN_WEIGHTS)) {
    const domainNumber = Number(domain) as keyof typeof DOMAIN_WEIGHTS;
    const items = checklistInstances.filter((item) => item.template.domainNumber === domainNumber);
    domainScores[domainNumber] = calculateDomainScore(items);
  }

  let baseScore = 0;
  for (const [domain, weight] of Object.entries(DOMAIN_WEIGHTS)) {
    const domainNumber = Number(domain);
    baseScore += (domainScores[domainNumber] ?? 0) * weight;
  }

  const activeFlags = riskFlags.filter((flag) => flag.status !== 'verified');
  const criticalFlags = activeFlags.filter((flag) => flag.severity === 'critical');
  const highFlags = activeFlags.filter((flag) => flag.severity === 'high');
  const mediumFlags = activeFlags.filter((flag) => flag.severity === 'medium');

  let penaltyMultiplier = 1;
  penaltyMultiplier -= criticalFlags.length * 0.1;
  penaltyMultiplier -= highFlags.length * 0.04;
  penaltyMultiplier -= mediumFlags.length * 0.01;
  penaltyMultiplier = Math.max(0, penaltyMultiplier);

  const overallScore = Math.min(100, Number((baseScore * penaltyMultiplier).toFixed(1)));

  const disqualified = activeFlags.some((flag) => flag.rule?.isDisqualifier);
  let status: ScoreStatus = 'not_ready';

  if (disqualified) {
    status = 'disqualified';
  } else if (overallScore >= SCORE_THRESHOLD.ipoReady && criticalFlags.length === 0) {
    status = 'ipo_ready';
  } else if (overallScore >= SCORE_THRESHOLD.nearlyReady) {
    status = 'nearly_ready';
  } else if (overallScore >= SCORE_THRESHOLD.atRisk) {
    status = 'at_risk';
  }

  return {
    overallScore,
    status,
    baseScore: Number(baseScore.toFixed(1)),
    penaltyMultiplier: Number(penaltyMultiplier.toFixed(2)),
    domainScores,
    criticalFlagCount: criticalFlags.length
  };
}