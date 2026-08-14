import { enumToOptions } from '@/utils/enum';

// 身份类型枚举
export enum IdentityTypeEnum {
  ADMIN = 'ADMIN', // 系统管理
  INDUSTRY_SUPERVISION = 'INDUSTRY_SUPERVISION', // 行业监管
  ENTERPRISE_SUPERVISION = 'ENTERPRISE_SUPERVISION', // 企业监管
  PROJECT_SUPERVISION = 'PROJECT_SUPERVISION', // 项目监管
  PROJECT_MANAGER = 'PROJECT_MANAGER', // 项目管理 // 此为"参建三方"三合一的聚合类型，非特定需求场景不得使用
  INDUSTRY_EXPERT = 'INDUSTRY_EXPERT', // 行业专家
  CONSTRUCTION = 'CONSTRUCTION', // 参建三方--建设
  SUPERVISOR_UNIT = 'SUPERVISOR_UNIT', // 参建三方--监理
  CONSTRUCTION_COMPANY = 'CONSTRUCTION_COMPANY', // 参建三方--施工
  WORKER = 'WORKER', // 施工工人
}

// 身份类型枚举选项
export const IdentityTypeOptions = enumToOptions(IdentityTypeEnum, {
  ADMIN: '系统管理',
  INDUSTRY_SUPERVISION: '行业监管',
  ENTERPRISE_SUPERVISION: '企业监管',
  PROJECT_SUPERVISION: '项目监管',
  PROJECT_MANAGER: '项目管理',
  INDUSTRY_EXPERT: '行业专家',
  CONSTRUCTION: '参建三方-建设',
  SUPERVISOR_UNIT: '参建三方-监理',
  CONSTRUCTION_COMPANY: '参建三方-施工',
  WORKER: '施工工人',
});

// 监管类型枚举
export enum supervisionType {
  INDUSTRY_SUPERVISION = 'INDUSTRY_SUPERVISION',
  ENTERPRISE_SUPERVISION = 'ENTERPRISE_SUPERVISION',
  PROJECT_SUPERVISION = 'PROJECT_SUPERVISION',
}

// 监管类型枚举选项
export const supervisionTypeOptions = enumToOptions(supervisionType, {
  INDUSTRY_SUPERVISION: '行业监管',
  ENTERPRISE_SUPERVISION: '企业监管',
  PROJECT_SUPERVISION: '项目监管',
});

// 标段类型枚举
export enum BidSectionType {
  CONSTRUCTION_SECTION = '建设标段',
  CONSTRUCTION_COMPANY_SECTION = '施工标段',
  SUPERVISOR_SECTION = '监理标段',
}

// 意见反馈---问题类型枚举
export enum ProblemType {
  BUG = 'BUG',
  SUGGESTION = 'SUGGESTION',
  OTHER = 'OTHER',
  FEEDBACK = 'FEEDBACK',
}

export const ProblemTypeOptions = enumToOptions(ProblemType, {
  BUG: '功能bug',
  SUGGESTION: '用户建议',
  OTHER: '其他',
  FEEDBACK: '用户反馈',
});

export enum PersonInOutType {
  IN = 'IN',
  OUT = 'OUT',
}

export const PersonInOutTypeOptions = enumToOptions(PersonInOutType, {
  IN: '进场',
  OUT: '出场',
});

export enum QuestionBankTypeEnum {
  SECTION = 'SECTION',
  COMMON = 'COMMON',
  PERSONAL = 'PERSONAL',
  PROJECT = 'PROJECT',
  UNIT = 'UNIT',
}

export const QuestionBankTypeOptions = enumToOptions(QuestionBankTypeEnum, {
  SECTION: '标段题库',
  COMMON: '公共题库',
  PERSONAL: '个人题库',
  PROJECT: '项目题库',
  UNIT: '单位题库',
});

// 审核状态枚举---全局
export enum globalAuditStatusEnum {
  // NOT_COMPILED = 'NOT_COMPILED', //未编
  // PUBLISHED = 'PUBLISHED', //已发布
  RETURNED = 'RETURNED', //已退回
  PASSED = 'PASSED', //已通过 ==
  DRAFT = 'DRAFT', //草稿
  IN_REVIEW = 'IN_REVIEW', //审核中 ==
  FAIL = 'FAIL', //未通过 ==
  TO_BE_SUBMITTED = 'TO_BE_SUBMITTED', //待提交 ==
  REVOKED = 'REVOKED', //已撤销 ==
  DEACTIVATE = 'DEACTIVATE', //停用
  ENABLE = 'ENABLE', //启用
}

export const globalAuditStatusOptions = enumToOptions(globalAuditStatusEnum, {
  // NOT_COMPILED: '未编',
  // PUBLISHED: '已发布',
  RETURNED: '已退回',
  PASSED: '已通过',
  DRAFT: '草稿',
  IN_REVIEW: '审核中',
  FAIL: '未通过',
  TO_BE_SUBMITTED: '待提交',
  REVOKED: '已撤销',
  DEACTIVATE: '停用',
  ENABLE: '启用',
});
// 审核状态tags枚举---全局
export const globalAuditStatusTagsOptions: Record<string, toTagsType> = {
  // NOT_COMPILED: { type: 'success', label: '未编', class: 'customClass' },
  // PUBLISHED: { type: 'info', label: '已发布', class: 'customClass' },
  RETURNED: { type: 'warning', label: '已退回', class: 'customClass' },
  PASSED: { type: 'success', label: '已通过', class: 'customClass' },
  DRAFT: { type: 'waiting', label: '草稿', class: 'customClass' },
  IN_REVIEW: { type: 'warning', label: '审核中', class: 'customClass' },
  FAIL: { type: 'danger', label: '未通过', class: 'customClass' },
  TO_BE_SUBMITTED: { type: 'waiting', label: '待提交', class: 'customClass' },
  REVOKED: { type: 'danger', label: '已撤销', class: 'customClass' },
  DEACTIVATE: { type: 'danger', label: '停用', class: 'customClass' },
  ENABLE: { type: 'success', label: '启用', class: 'customClass' },
};
// 通知状态---全局
export enum globalNotifiedStatusEnum {
  WAIT = 'WAIT', //待通知 ==
  NOTIFIED = 'NOTIFIED', //已通知 ==
  CANCEL = 'CANCEL', //已取消 ==
}
export const globalNotifiedStatusOptions = enumToOptions(globalNotifiedStatusEnum, {
  WAIT: '待通知', //待通知 ==
  NOTIFIED: '已通知', //已通知 ==
  CANCEL: '已取消', //已取消 ==
});
// 通知状态tags枚举---全局
export const globalNotifiedStatusTagsOptions: Record<string, toTagsType> = {
  NOTIFIED: { type: 'success', label: '已通知', class: 'customClass' },
  WAIT: { type: 'waiting', label: '待通知', class: 'customClass' },
  CANCEL: { type: 'danger', label: '已取消', class: 'customClass' },
};
// 审批流模块对应枚举
export enum ApprovalFlowModuleEnum {
  MANAGEMENT_SYSTEM = 'MANAGEMENT_SYSTEM',
  OPERATING_PROCEDURES = 'OPERATING_PROCEDURES',
  SUPERVISION_REGULATIONS = 'SUPERVISION_REGULATIONS',
  GOAL_MANAGEMENT = 'GOAL_MANAGEMENT',
  STAKEHOLDER_MANAGEMENT = 'STAKEHOLDER_MANAGEMENT',
  STAFF_MANAGEMENT = 'STAFF_MANAGEMENT',
  SHIP_MACHINERY_EQUIPMENT = 'SHIP_MACHINERY_EQUIPMENT',
  SPECIAL_WORK = 'SPECIAL_WORK',
  CONSTRUCTION_ORGANIZATION_DESIGN = 'CONSTRUCTION_ORGANIZATION_DESIGN',
  DYNAMIC_REVIEW = 'DYNAMIC_REVIEW',
  SPECIAL_CONSTRUCTION_PLAN = 'SPECIAL_CONSTRUCTION_PLAN',
  SPECIAL_PLAN_DYNAMIC_APPROVAL = 'SPECIAL_PLAN_DYNAMIC_APPROVAL',
  TEMPORARY_ELECTRICITY_DESIGN = 'TEMPORARY_ELECTRICITY_DESIGN',
  SECTION_START_CHECK = 'SECTION_START_CHECK',
  MAJOR_PROJECT_START_CHECK = 'MAJOR_PROJECT_START_CHECK',
  DANGEROUS_OPERATION_CONFIRMATION = 'DANGEROUS_OPERATION_CONFIRMATION',
  SAFETY_INSPECTION = 'SAFETY_INSPECTION',
  SPECIAL_RISK_ASSESSMENT = 'SPECIAL_RISK_ASSESSMENT',
  DYNAMIC_RISK_IDENTIFICATION = 'DYNAMIC_RISK_IDENTIFICATION',
  DYNAMIC_RISK_IMPORT = 'DYNAMIC_RISK_IMPORT',
  FIRE_PREVENTION_PLAN = 'FIRE_PREVENTION_PLAN',
  COMPREHENSIVE_EMERGENCY_PLAN = 'COMPREHENSIVE_EMERGENCY_PLAN',
  SPECIAL_EMERGENCY_PLAN = 'SPECIAL_EMERGENCY_PLAN',
  SITE_DISPOSAL_PLAN = 'SITE_DISPOSAL_PLAN',
  EMERGENCY_RESPONSE_CARD = 'EMERGENCY_RESPONSE_CARD',
  PROJECT_UPDATES = 'PROJECT_UPDATES',
  MANAGE_USER_DETAIL = 'MANAGE_USER_DETAIL',
}

export const ApprovalFlowModuleOptions = enumToOptions(ApprovalFlowModuleEnum, {
  MANAGEMENT_SYSTEM: '管理制度',
  OPERATING_PROCEDURES: '操作规程',
  SUPERVISION_REGULATIONS: '监理细则',
  GOAL_MANAGEMENT: '目标管理',
  STAKEHOLDER_MANAGEMENT: '相关方',
  STAFF_MANAGEMENT: '作业人员',
  SHIP_MACHINERY_EQUIPMENT: '船机设备',
  SPECIAL_WORK: '专项工作',
  CONSTRUCTION_ORGANIZATION_DESIGN: '施工组织设计',
  DYNAMIC_REVIEW: '动态审核',
  SPECIAL_CONSTRUCTION_PLAN: '专项施工方案',
  SPECIAL_PLAN_DYNAMIC_APPROVAL: '专项施工方案动态审批',
  TEMPORARY_ELECTRICITY_DESIGN: '临时用电组织设计',
  SECTION_START_CHECK: '标段开工核查',
  MAJOR_PROJECT_START_CHECK: '危大工程开工核查',
  DANGEROUS_OPERATION_CONFIRMATION: '危险作业条件确认',
  SAFETY_INSPECTION: '安全检测',
  SPECIAL_RISK_ASSESSMENT: '专项风险评估',
  DYNAMIC_RISK_IDENTIFICATION: '风险源动态辨识',
  FIRE_PREVENTION_PLAN: '防火技术方案',
  COMPREHENSIVE_EMERGENCY_PLAN: '综合应急预案',
  SPECIAL_EMERGENCY_PLAN: '专项应急预案',
  SITE_DISPOSAL_PLAN: '现场处置方案',
  EMERGENCY_RESPONSE_CARD: '应急处置卡',
  PROJECT_UPDATES: '项目动态',
  DYNAMIC_RISK_IMPORT: '较大以上风险',
  MANAGE_USER_DETAIL: '岗位安全生产责任书',
});

// 审批流模块对应枚举
export enum ApprovalFlowModuleVoEnum {
  MANAGEMENT_SYSTEM = 'bscManagementSystemVO', // 管理制度
  OPERATING_PROCEDURES = 'bscOptProcessVO', // 操作规程
  SUPERVISION_REGULATIONS = 'bscSupervisionPlanVo', // 监理细则
  GOAL_MANAGEMENT = 'targetVO', // 目标管理
  STAKEHOLDER_MANAGEMENT = 'bscRelatedManageVo', // 相关方
  STAFF_MANAGEMENT = 'bscOrgPersonDTO', // 作业人员
  SHIP_MACHINERY_EQUIPMENT = 'bscOrgDeviceBO', // 船机设备
  SPECIAL_WORK = 'specPlanVo', // 专项工作
  CONSTRUCTION_ORGANIZATION_DESIGN = 'designOrDetectionOrgVo', // 施工组织设计
  DYNAMIC_REVIEW = 'bscSchemeReviewVO', // 动态审核
  SPECIAL_CONSTRUCTION_PLAN = 'bscSpecialSchemeVO', // 专项施工方案
  SPECIAL_PLAN_DYNAMIC_APPROVAL = 'SPECIAL_PLAN_DYNAMIC_APPROVAL', // 专项施工方案动态审批
  TEMPORARY_ELECTRICITY_DESIGN = 'designOrDetectionVo', // 临时用电组织设计
  SECTION_START_CHECK = 'SECTION_START_CHECK', // 标段开工核查
  MAJOR_PROJECT_START_CHECK = 'MAJOR_PROJECT_START_CHECK', // 危大工程开工核查
  DANGEROUS_OPERATION_CONFIRMATION = 'DANGEROUS_OPERATION_CONFIRMATION', // 危险作业条件确认
  SAFETY_INSPECTION = 'SAFETY_INSPECTION', // 安全检测
  SPECIAL_RISK_ASSESSMENT = 'bscRiskAssessBO', // 专项风险评估
  DYNAMIC_RISK_IDENTIFICATION = 'bscRiskIdentifyDynamicVO', // 风险源动态辨识-动态辨识
  DYNAMIC_RISK_IMPORT = 'bscRiskIdentifyImportVO', //风险源动态辨识-较大以上风险
  FIRE_PREVENTION_PLAN = 'planPageVo', // 防火技术方案
  COMPREHENSIVE_EMERGENCY_PLAN = 'emergencyManagementComprehensiveVo', // 综合应急预案
  SPECIAL_EMERGENCY_PLAN = 'emergencyManagementSpecialVo', // 专项应急预案
  SITE_DISPOSAL_PLAN = 'emergencyManagementSiteVo', // 现场处置方案
  EMERGENCY_RESPONSE_CARD = 'emergencyManagementEmergencyVo', // 应急处置卡
  PROJECT_UPDATES = 'sysIndustryDynamicsVo', // 项目动态
}
// 签订状态枚举---全局
export enum globalSignStatusEnum {
  SIGNING = 'SIGNING', //签订中
  SIGNED = 'SIGNED', //已签
  NO_SIGN = 'NO_SIGN', //未签
}
export const globalSignStatusOptions = enumToOptions(globalSignStatusEnum, {
  SIGNING: '签订中', //签订中
  SIGNED: '已签', //已签
  NO_SIGN: '未签', //未签
});
// 签订状态tags枚举---全局
export const globalSignStatusTagsOptions: Record<string, toTagsType> = {
  SIGNING: { type: 'warning', label: '签订中', class: 'customClass' },
  SIGNED: { type: 'success', label: '已签', class: 'customClass' },
  NO_SIGN: { type: 'waiting', label: '未签', class: 'customClass' },
};
// 待我签字类型枚举
export const SIGN_TYPE_OPTIONS = {
  MANAGER_LIABILITY: '责任书签订',
};
// 整改类型枚举
export const rectificationTypeEnum = {
  '0': '立即整改',
  '1': '限期整改',
  '2': '停工整改',
};
