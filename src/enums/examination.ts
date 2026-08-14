import { enumToOptions } from '@/utils/enum';

export enum examinationStatus {
  NO_START = 'NO_START', // 未开始
  ON_GOING = 'ON_GOING', // 进行中,
  ALREADY_END = 'ALREADY_END', // 已结束,
  ALREADY_CANCEL = 'ALREADY_CANCEL', // 已撤销;
}

export const examinationOptions = enumToOptions(examinationStatus, {
  NO_START: '未开始',
  ON_GOING: '进行中',
  ALREADY_END: '已结束',
  ALREADY_CANCEL: '已撤销',
});

export const examinationTagsOptions: Record<string, toTagsType> = {
  NO_START: { type: 'waiting', label: '未开始', class: 'customClass' },
  ON_GOING: { type: 'warning', label: '进行中', class: 'customClass' },
  ALREADY_END: { type: 'success', label: '已结束', class: 'customClass' },
  ALREADY_CANCEL: { type: 'danger', label: '已撤销', class: 'customClass' },
};

export const confirmTagsOptions: Record<string, toTagsType> = {
  0: { type: 'waiting', label: '未显示', class: 'customClass' },
  1: { type: 'warning', label: '专家组长待确认', class: 'customClass' },
  2: { type: 'success', label: '专家组长已确认', class: 'customClass' },
};

export enum ArgumentContentEnum {
  SPECIFIC_CONSTRUCTION = 'SPECIFIC_CONSTRUCTION',
  OVERALL_RISK_ASSESSMENT = 'OVERALL_RISK_ASSESSMENT', // 总体风险评估
  SPECIFIC_RISK_ASSESSMENT = 'SPECIFIC_RISK_ASSESSMENT', // 专项风险评估,
  // HAZARDOUS_OPERATING_CONDITIONS = 'HAZARDOUS_OPERATING_CONDITIONS', // 危险作业条件,
  SPECIAL_EMERGENCY_PLAN = 'SPECIAL_EMERGENCY_PLAN', // 专项应急预案;
  DISPOSAL_PLAN = 'DISPOSAL_PLAN', // 现场处置方案
  TEMPORARY_ELECTRICITY = 'TEMPORARY_ELECTRICITY', // 临时用电组织设计
  CONSTRUCTION_PLAN = 'CONSTRUCTION_PLAN', // 施工组织设计
  EMERGENCY_CARD = 'EMERGENCY_CARD', // "应急处置卡"
  OTHER_REVIEW_PLAN = 'OTHER_REVIEW_PLAN', // 其他,
}

export const ArgumentContentOptions = enumToOptions(ArgumentContentEnum, {
  SPECIFIC_CONSTRUCTION: '专项施工方案',
  // HAZARDOUS_OPERATING_CONDITIONS: '危险作业条件',
  OVERALL_RISK_ASSESSMENT: '总体风险评估',
  SPECIFIC_RISK_ASSESSMENT: '专项风险评估',
  SPECIAL_EMERGENCY_PLAN: '专项应急预案',
  DISPOSAL_PLAN: '现场处置方案',
  EMERGENCY_CARD: '应急处置卡',
  TEMPORARY_ELECTRICITY: '临时用电组织设计',
  CONSTRUCTION_PLAN: '施工组织设计',
  OTHER_REVIEW_PLAN: '其他',
});

export enum ExaminationStatus {
  WAIT_NOTICE = 'WAIT_NOTICE', // 待通知
  NO_START = 'NO_START', // 未开始
  ON_GOING = 'ON_GOING', // 进行中,
  ALREADY_END = 'ALREADY_END', // 已结束,
  ALREADY_CANCEL = 'ALREADY_CANCEL', // 已撤销;
}

export enum ExpertResultEnum {
  ALREADY_PASSED = 'ALREADY_PASSED', // 通过
  AMENDMENT_AFTER_PASSED = 'AMENDMENT_AFTER_PASSED', // 修改后通过;
  NOT_PASSED = 'NOT_PASSED', // 不通过,
}

export const ExpertResultOptions = enumToOptions(ExpertResultEnum, {
  ALREADY_PASSED: '通过',
  AMENDMENT_AFTER_PASSED: '修改后通过',
  NOT_PASSED: '不通过',
});

export const ExpertResultTagsOptions: Record<string, toTagsType> = {
  ALREADY_PASSED: { type: 'success', label: '通过', class: 'customClass' },
  AMENDMENT_AFTER_PASSED: { type: 'warning', label: '修改后通过', class: 'customClass' },
  NOT_PASSED: { type: 'danger', label: '不通过', class: 'customClass' },
};
