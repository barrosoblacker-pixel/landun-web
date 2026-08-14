import { enumToOptions } from '@/utils/enum';

export const reportReview_TEXT: Record<string, string> = {
  ADD: '新增',
  IMPORT: '导入',
  EXPORT: '台账导出',
  DELETE: '删除',
  MU_DELETE: '批量删除',
  EDIT: '编辑',
  DETAIL: '详情',
  CANCEL: '取消',
  CONFIRM: '保存',
  AUDIT: '审核',
  SUBMIT: '提交',
  REPORTCODE: '码上报',
};

export const HAZARD_TYPE_ENUM: Record<string, string> = {
  HIDDEN_PROBLEM: '隐患问题',
  SUGGESTION: '建议意见',
  PROBLEM_COMPLAINT: '问题投诉',
};

export enum HAZARD_AUDIT_ENUM {
  UNDER_REVIEW = 'UNDER_REVIEW',
  ALREADY_PASSED = 'ALREADY_PASSED',
  NOT_PASS = 'NOT_PASS',
}

export const HAZARD_AUDIT_ENUM_OPTION = enumToOptions(HAZARD_AUDIT_ENUM, {
  UNDER_REVIEW: '审核中',
  ALREADY_PASSED: '已通过',
  NOT_PASS: '未通过',
});

export const HAZARD_AUDIT_TYPE: Record<string, { type: ElTagType; label: string; class?: string }> = {
  UNDER_REVIEW: { label: '审核中', type: 'primary' },
  ALREADY_PASSED: { label: '已通过', type: 'success' },
  NOT_PASS: { label: '未通过', type: 'danger' },
};

export const Reward_distribution: Record<string, { type: ElTagType; label: string; class?: string }> = {
  0: { label: '待发放', type: 'warning' },
  1: { label: '已发放', type: 'success' },
};

export const IDENTITY_TYPE: Record<string, string> = {
  0: '匿名',
  1: '实名',
};

export const AUDIT_TYPE: Record<string, string> = {
  0: '不通过',
  1: '通过',
};
