export type UserRole =
  | 'admin'
  | 'manager'
  | 'compliance_officer'
  | 'auditor'
  | 'staff'
  | 'expert';

export type CompanyStatus =
  | 'active'
  | 'preparing'
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected';

export const APP_NAME = 'IRCMS';