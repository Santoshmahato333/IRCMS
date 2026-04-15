import { calculateScore } from '@ircms/score-engine';
import type { ChecklistInstance, RiskFlag } from '@ircms/score-engine';

export const dashboardChecklistInstances: ChecklistInstance[] = [
  { status: 'pass', template: { domainNumber: 1 } },
  { status: 'pass', template: { domainNumber: 1 } },
  { status: 'pass', template: { domainNumber: 1 } },
  { status: 'pass', template: { domainNumber: 1 } },
  { status: 'pass', template: { domainNumber: 1 } },
  { status: 'pass', template: { domainNumber: 1 } },
  { status: 'pass', template: { domainNumber: 1 } },
  { status: 'pass', template: { domainNumber: 1 } },
  { status: 'pass', template: { domainNumber: 2 } },
  { status: 'pass', template: { domainNumber: 2 } },
  { status: 'pass', template: { domainNumber: 2 } },
  { status: 'pass', template: { domainNumber: 2 } },
  { status: 'pass', template: { domainNumber: 2 } },
  { status: 'fail', template: { domainNumber: 2 } },
  { status: 'pass', template: { domainNumber: 2 } },
  { status: 'pass', template: { domainNumber: 3 } },
  { status: 'pass', template: { domainNumber: 3 } },
  { status: 'pass', template: { domainNumber: 3 } },
  { status: 'pass', template: { domainNumber: 3 } },
  { status: 'pass', template: { domainNumber: 4 } },
  { status: 'pass', template: { domainNumber: 4 } },
  { status: 'pass', template: { domainNumber: 4 } },
  { status: 'fail', template: { domainNumber: 4 } },
  { status: 'pass', template: { domainNumber: 4 } },
  { status: 'pass', template: { domainNumber: 4 } },
  { status: 'pass', template: { domainNumber: 5 } },
  { status: 'pass', template: { domainNumber: 5 } },
  { status: 'pass', template: { domainNumber: 5 } },
  { status: 'pass', template: { domainNumber: 5 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'fail', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 6 } },
  { status: 'pass', template: { domainNumber: 7 } },
  { status: 'pass', template: { domainNumber: 7 } },
  { status: 'fail', template: { domainNumber: 7 } }
];

export const dashboardRiskFlags: RiskFlag[] = [
  { severity: 'critical', status: 'open' },
  { severity: 'critical', status: 'open' },
  { severity: 'critical', status: 'verified' },
  { severity: 'high', status: 'open' },
  { severity: 'high', status: 'in_progress' },
  { severity: 'medium', status: 'open' },
  { severity: 'low', status: 'verified' },
  { severity: 'low', status: 'open' }
];

export const dashboardScore = calculateScore(dashboardChecklistInstances, dashboardRiskFlags);

export const dashboardMetrics = {
  openFlags: dashboardRiskFlags.filter((flag) => flag.status !== 'verified').length,
  criticalFlags: dashboardScore.criticalFlagCount,
  checklistComplete: `${dashboardChecklistInstances.filter((item) => item.status === 'pass').length} / ${dashboardChecklistInstances.length}`,
  checklistPercent: `${Math.round((dashboardChecklistInstances.filter((item) => item.status === 'pass').length / dashboardChecklistInstances.length) * 100)}%`
};

export const dashboardDomainLabels: Record<number, string> = {
  1: 'Financial Integrity',
  2: 'Revenue & Receivables',
  3: 'Related Party',
  4: 'Governance & Legal',
  5: 'Contingent Liabilities',
  6: 'Expert DD',
  7: 'Projections'
};