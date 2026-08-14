import type { UserInfo } from '@/data/projectAudit/projectAudit';

export interface LabourProtectionAppliance extends PageQuery {
  id?: string;
  ppeId?: string;
  ppeNumber?: number;
  manufacturer?: string;
  productionDate?: string;
  validityDate?: string; // 同上
  specification?: string;
  checkDate?: string;
  checkPeople?: UserInfo;
  checkResult?: string;
  checkContent?: string;
  belowStandardIdea?: string;
  reportRecordNo?: string;
  qcRecordNo?: string;
  checkName?: string;
  projectId?: string;
  orgId?: string;
  reportFiles?: string[];
  qcFiles?: string[];
}
