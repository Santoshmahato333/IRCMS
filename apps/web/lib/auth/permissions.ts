import type { UserRole } from '@ircms/shared';

export type Permission =
  | 'company:read'
  | 'company:update'
  | 'financial_data:read'
  | 'financial_data:create'
  | 'financial_data:update'
  | 'checklist:read'
  | 'checklist:update_any'
  | 'task:read_any'
  | 'task:create'
  | 'task:update_any'
  | 'task:assign'
  | 'document:read'
  | 'document:upload'
  | 'document:verify'
  | 'risk_flag:read'
  | 'risk_flag:acknowledge'
  | 'risk_flag:resolve'
  | 'risk_flag:verify'
  | 'score:read'
  | 'score:simulate'
  | 'report:generate'
  | 'report:export'
  | 'audit_log:read'
  | 'audit_log:export'
  | 'expert:nominate'
  | 'expert:submit_report';

export const ROLE_PERMISSIONS: Record<UserRole, Permission[] | ['*']> = {
  admin: ['*'],
  manager: [
    'company:read',
    'company:update',
    'financial_data:read',
    'financial_data:create',
    'financial_data:update',
    'checklist:read',
    'checklist:update_any',
    'task:read_any',
    'task:create',
    'task:update_any',
    'task:assign',
    'document:read',
    'document:upload',
    'document:verify',
    'risk_flag:read',
    'risk_flag:acknowledge',
    'risk_flag:resolve',
    'risk_flag:verify',
    'score:read',
    'score:simulate',
    'report:generate',
    'report:export',
    'audit_log:read',
    'audit_log:export',
    'expert:nominate'
  ],
  compliance_officer: [
    'financial_data:create',
    'financial_data:read',
    'financial_data:update',
    'checklist:read',
    'checklist:update_any',
    'task:read_any',
    'task:create',
    'task:update_any',
    'document:upload',
    'document:read',
    'risk_flag:read',
    'risk_flag:acknowledge',
    'risk_flag:resolve',
    'score:read',
    'company:read'
  ],
  auditor: [
    'company:read',
    'financial_data:read',
    'checklist:read',
    'task:read_any',
    'document:read',
    'risk_flag:read',
    'audit_log:read',
    'audit_log:export',
    'report:generate',
    'score:read'
  ],
  expert: [
    'financial_data:read',
    'checklist:read',
    'document:read',
    'document:upload',
    'task:read_any',
    'task:update_any',
    'expert:submit_report',
    'company:read'
  ],
  staff: [
    'task:read_any',
    'task:update_any',
    'document:upload',
    'document:read',
    'checklist:read',
    'company:read'
  ]
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  const permissions = ROLE_PERMISSIONS[role];

  if (permissions.length === 1 && permissions[0] === '*') {
    return true;
  }

  return (permissions as Permission[]).includes(permission);
}