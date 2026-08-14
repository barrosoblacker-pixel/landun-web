import { enumToOptions } from '@/utils/enum';

// 审批节点类型枚举
export enum NODE_TYPE_ENUM {
  PREVIOUS_NODE = 'PREVIOUS_NODE',
  INITIATOR_NODE = 'INITIATOR_NODE',
  ALL_PREVIOUS_NODES = 'ALL_PREVIOUS_NODES',
}

export const NODE_TYPE_ENUM_OPTIONS = enumToOptions(NODE_TYPE_ENUM, {
  PREVIOUS_NODE: '上一节点',
  INITIATOR_NODE: '发起人节点',
  ALL_PREVIOUS_NODES: '之前所有节点',
});

// 警示窗内容枚举
export const WARN_INFO_ENUM: Record<string, string> = {
  INTERNAL: '在当前标段（单位）内进行流转审批',
  SUPERVISION_APPROVAL: '支持节点跨度至监理单位进行流转审批',
  CONSTRUCTION_APPROVAL: '支持节点跨度至现场指挥部、项目办进行流转审批',
  '4': '支持节点跨度至企业法人单位进行流转审批',
  '5': '支持节点跨度至建设单位单位（项目法人）进行流转审批',
};

// 审批方式枚举
export const APPROVAL_MENU = [
  { value: '2', label: '或签（多名审批人中，有一人通过或拒绝即可完成审批）' },
  { value: '1', label: '会签（多名审批人的审批结果一致为通过时，审批结果才视为通过）' },
];

// 重复审批策略枚举
export const STRATEGY_OPTS = [
  { label: '当审批人为发起人时仅需审批一次', value: '1' },
  { label: '相邻审批节点为同一审批人时仅需审批一次', value: '2' },
];

// 发起人类型节点警示语枚举
export const INITIATOR_WARN_MENU: Record<string, string> = {
  ALL_TYPES_OF_EVENTS: '当前标段（单位）下注册的人员均可进行发起',
  SOME_PERSONNEL_TYPES_OF_EVENTS: '仅选中的部分人员可进行操作',
  ACCORDING_ROLES_TYPES_OF_EVENTS: '仅选中的角色可进行操作',
  ACCORDING_POSITION_TYPES_OF_EVENTS: '仅选中的岗位可进行操作',
  ACCORDING_DEPARTMENT_TYPES_OF_EVENTS: '仅选择的部门可进行操作',
};

// 操作列按钮
export const BUTTON_LIST = { ADD: '新增', EDIT: '编辑', DETAIL: '详情', DEL: '删除' };

// 抄送人抄送类型对应数据弹窗
export const COPY_TYPE_ENUM: Record<string, string> = {
  '0': '',
  '2': '选择人员',
  '3': '选择角色',
  '4': '选择岗位',
  '5': '选择部门',
};
// 重复审批策略枚举
export const STRATEGY_OPTS_ENUM = [
  { label: '当审批人为发起人时仅需审批一次', value: '1' },
  { label: '相邻审批节点为同一审批人时仅需审批一次', value: '2' },
];

export enum PROMOTER_ENUM {
  ALL_TYPES_OF_EVENTS = 'ALL_TYPES_OF_EVENTS', // 全部人员
  ACCORDING_ROLES_TYPES_OF_EVENTS = 'ACCORDING_ROLES_TYPES_OF_EVENTS', // 按照角色
  SOME_PERSONNEL_TYPES_OF_EVENTS = 'SOME_PERSONNEL_TYPES_OF_EVENTS', // 部分人员
  ACCORDING_DEPARTMENT_TYPES_OF_EVENTS = 'ACCORDING_DEPARTMENT_TYPES_OF_EVENTS', // 按照部门
  ACCORDING_POSITION_TYPES_OF_EVENTS = 'ACCORDING_POSITION_TYPES_OF_EVENTS', // 按照岗位
}

export const PROMOTER_ENUM_OPTIONS = enumToOptions(PROMOTER_ENUM, {
  ALL_TYPES_OF_EVENTS: '全部人员',
  ACCORDING_ROLES_TYPES_OF_EVENTS: '按照角色',
  SOME_PERSONNEL_TYPES_OF_EVENTS: '部分人员',
  ACCORDING_POSITION_TYPES_OF_EVENTS: '按照岗位',
  ACCORDING_DEPARTMENT_TYPES_OF_EVENTS: '按照部门',
});

export enum LaunchEnum {
  SOME_PERSONNEL_TYPES_OF_EVENTS = 'SOME_PERSONNEL_TYPES_OF_EVENTS', // 部分人员
  ACCORDING_DEPARTMENT_TYPES_OF_EVENTS = 'ACCORDING_DEPARTMENT_TYPES_OF_EVENTS', // 按照部门
  ACCORDING_POSITION_TYPES_OF_EVENTS = 'ACCORDING_POSITION_TYPES_OF_EVENTS', // 按照岗位
}

export const LaunchEnumOptions = enumToOptions(LaunchEnum, {
  SOME_PERSONNEL_TYPES_OF_EVENTS: '按人员',
  ACCORDING_DEPARTMENT_TYPES_OF_EVENTS: '按部门',
  ACCORDING_POSITION_TYPES_OF_EVENTS: '按岗位',
});

export enum CONDITION_ENUM_TYPE {
  EQUAL_TO = 'EQUAL_TO',
  NOT_EQUAL_TO = 'NOT_EQUAL_TO',
}

export const CONDITION_ENUM_TYPE_OPTIONS = enumToOptions(CONDITION_ENUM_TYPE, {
  EQUAL_TO: '等于',
  NOT_EQUAL_TO: '不等于',
});

export enum CONDITION_ENUM_TWO {
  DANGEROUS_PROJECT = 'DANGEROUS_PROJECT',
  NOT_MAJOR_PROJECT = 'NOT_MAJOR_PROJECT',
}

export const CONDITION_ENUM_TWO_OPTIONS = enumToOptions(CONDITION_ENUM_TWO, {
  DANGEROUS_PROJECT: '危大工程',
  NOT_MAJOR_PROJECT: '非危大工程',
});

export enum GeneralEnum {
  INTERNAL = 'INTERNAL',
  SUPERVISION_APPROVAL = 'SUPERVISION_APPROVAL',
  CONSTRUCTION_APPROVAL = 'CONSTRUCTION_APPROVAL',
}

export const GeneralEnumOptions = enumToOptions(GeneralEnum, {
  INTERNAL: '内部审批',
  SUPERVISION_APPROVAL: '监理审批',
  CONSTRUCTION_APPROVAL: '建设审批',
});

export enum DETAIL_MODAL_ENUM {
  WAITING_FO_RMY_REVIEW = 'WAITING_FO_RMY_REVIEW',
  INITIATED = 'INITIATED',
  AUDITED = 'AUDITED',
  MAKE = 'MAKE',
}

export const DETAIL_MODAL_ENUM_OPTIONS = enumToOptions(DETAIL_MODAL_ENUM, {
  WAITING_FO_RMY_REVIEW: '待我审核',
  INITIATED: '我发起的',
  AUDITED: '已审批',
  MAKE: '抄送给我',
});

export enum approvalResult {
  BY_STATUS = 'BY_STATUS', // 通过
  NOT_PASS = 'NOT_PASS', // 不通过
}

export const approvalResultOptions = enumToOptions(approvalResult, {
  BY_STATUS: '通过',
  NOT_PASS: '不通过',
});

export enum APPROVAL_NODE_TYPE {
  APPROVAL_PROCESS = 'APPROVAL_PROCESS',
  CC_PROC_ESS = 'CC_PROC_ESS',
  PASS_ON = 'PASS_ON',
}

export const APPROVAL_NODE_TYPE_OPTIONS = enumToOptions(APPROVAL_NODE_TYPE, {
  APPROVAL_PROCESS: '审批节点',
  CC_PROC_ESS: '抄送节点',
  PASS_ON: '转交',
});

export enum approvalConfirm {
  IS_STATUS_TWO = 'IS_STATUS_TWO', // 通过
  IS_RETURN_TREE = 'IS_RETURN_TREE', // 退回
  IS_PASS_ON = 'IS_PASS_ON', // 转交
}

// 审核节点人员审核状态
export enum approvalPeopleStatus {
  APPROVED_STATUS = 'APPROVED_STATUS', // 已审批
  NOT_COMPILED = 'NOT_COMPILED', // 未编
  RETURNED = 'RETURNED', // 已退回
  FAIL = 'FAIL', // 不通过
}
