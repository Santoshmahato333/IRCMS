export interface RuleEvaluationContext {
  companyId: string;
}

export async function evaluateAllRules(companyId: string): Promise<void> {
  void companyId;
}

export function evaluateRule(): { triggered: boolean } {
  return { triggered: false };
}