import type { globalAuditStatusEnum } from '@/enums/global';

export interface OperatingInstructionListVo {
  auditStatus: keyof typeof globalAuditStatusEnum;
  content: string;
  createBy: {
    userId: string;
    name: string;
    identityId: string;
  };
  createTime: string;
  deviceType: string;
  id: string;
  name: string;
  orgCode: string;
  orgId: string;
  orgName: string;
  projectId: string;
  projectName: string;
  ruleName: string;
  ruleType: string;
  updateBy: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateTime: string;
  workType: string;
}

export interface equipmentFormVo {
  auditStatus?: string;
  content?: string;
  createBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  createTime?: string;
  deviceType?: string;
  id?: string;
  name?: string;
  orgCode?: string;
  orgId?: string;
  orgName?: string;
  projectId?: string;
  projectName?: string;
  ruleName?: string;
  ruleType?: string;
  updateBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateTime?: string;
  workType?: string;
}

export interface equipmentParamsVo extends equipmentFormVo {
  orgId: string;
  projectId: string;
}
export interface OperatingInstructionLogs extends equipmentFormVo {
  processId: string;
}
