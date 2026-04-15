export type ScoreStatus = 'ipo_ready' | 'nearly_ready' | 'at_risk' | 'not_ready' | 'disqualified';

export type ChecklistStatus = 'pass' | 'fail' | 'partial' | 'pending' | 'not_applicable';

export type ChecklistTemplate = {
  domainNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7;
};

export type ChecklistInstance = {
  status: ChecklistStatus;
  template: ChecklistTemplate;
};

export type RiskFlagSeverity = 'critical' | 'high' | 'medium' | 'low';

export type RiskFlagStatus = 'open' | 'acknowledged' | 'in_progress' | 'resolved' | 'verified';

export type RiskFlag = {
  severity: RiskFlagSeverity;
  status: RiskFlagStatus;
  rule?: {
    isDisqualifier?: boolean;
  };
};

export type ScoreResult = {
  overallScore: number;
  status: ScoreStatus;
  baseScore: number;
  penaltyMultiplier: number;
  domainScores: Record<number, number>;
  criticalFlagCount: number;
};

export const DOMAIN_WEIGHTS: Record<1 | 2 | 3 | 4 | 5 | 6 | 7, number> = {
  1: 0.25,
  2: 0.2,
  3: 0.15,
  4: 0.15,
  5: 0.1,
  6: 0.1,
  7: 0.05
};

export const SCORE_THRESHOLD = {
  ipoReady: 85,
  nearlyReady: 70,
  atRisk: 50
} as const;