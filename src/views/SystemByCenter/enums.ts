import { enumToOptions } from '@/utils/enum';

// 身份状态
export const IdentityStatus: Record<string, string> = {
  ACTIVE: '正常',
  DISABLED: '停用',
  CANCELLED: '注销',
};

// 身份类型枚举
export const IdentityType: Record<string, string> = {
  ADMIN: '系统管理',
  INDUSTRY_SUPERVISION: '行业监管',
  // ENTERPRISE_SUPERVISION: '企业监管',
  // PROJECT_SUPERVISION: '项目监管',
  INDUSTRY_EXPERT: '行业专家',
  PROJECT_MANAGER: '项目管理',
  CONSTRUCTION: '参建三方-建设',
  SUPERVISOR_UNIT: '参建三方-监理',
  CONSTRUCTION_COMPANY: '参建三方-施工',
  // WORKER: '施工工人',
};

// 验收类型
export enum ACCEPTANCE_TYPE {
  TEMPORARY_POWER = 'TEMPORARY_POWER',
  POWER_SUPPLY = 'POWER_SUPPLY',
}

export const AcceptanceTypeOptions = enumToOptions(ACCEPTANCE_TYPE, {
  TEMPORARY_POWER: '临时用电验收',
  POWER_SUPPLY: '供配电验收',
});

// 电源类型
export enum POWER_TYPE {
  EXTERNAL_POWER = 'EXTERNAL_POWER',
  TRANSFORMER = 'TRANSFORMER',
  GENERATOR = 'GENERATOR',
}

export const PowerTypeOptions = enumToOptions(POWER_TYPE, {
  EXTERNAL_POWER: '外电',
  TRANSFORMER: '变压器',
  GENERATOR: '发电机',
});

export enum REVIEW_TYPE {
  ALREADY_PASSED = 'ALREADY_PASSED',
  NOT_PASSED = 'NOT_PASSED',
  AMENDMENT_AFTER_PASSED = 'AMENDMENT_AFTER_PASSED',
}

export const ReviewTypeOptions = enumToOptions(REVIEW_TYPE, {
  ALREADY_PASSED: '通过',
  NOT_PASSED: '不通过',
  AMENDMENT_AFTER_PASSED: '修改后通过',
});

//临时用电组织设计审核状态
export const StatusTypeOptions = {
  TO_BE_SUBMITTED: { type: 'waiting', label: '待提交' },
  IN_REVIEW: { type: 'warning', label: '审核中' },
  PASSED: { type: 'success', label: '已通过' },
  FAIL: { type: 'danger', label: '未通过' },
  REVOKED: { type: 'info', label: '已撤销' },
};

//防火技术方案审核状态
export const AuditStatus = {
  WAIT_SUBMIT: { type: 'waiting', label: '待提交' },
  REVIEWING: { type: 'warning', label: '审核中' },
  APPROVED: { type: 'success', label: '已通过' },
  NOPASS: { type: 'danger', label: '未通过' },
};

// 接地电阻检测验收类型
export enum RESISTANCE_TYPE {
  REPEATED_GROUNDING = 'REPEATED_GROUNDING',
  LIGHTNING_GROUNDING = 'LIGHTNING_GROUNDING',
  WORKING_GROUNDING = 'WORKING_GROUNDING',
}

export const ResistanceTypeOptions = enumToOptions(RESISTANCE_TYPE, {
  REPEATED_GROUNDING: '重复接地',
  LIGHTNING_GROUNDING: '防雷接地',
  WORKING_GROUNDING: '工作接地',
});

export const ExpertArgumentation = {
  '0': { type: 'danger', label: '否' },
  '1': { type: 'primary', label: '是' },
};
