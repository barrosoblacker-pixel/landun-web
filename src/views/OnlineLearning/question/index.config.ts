// 题库类型枚举
export const STORE_TYPE = {
  COMMON: '公共题库',
  PERSONAL: '个人题库',
};

// 数据类型枚举
export const DATA_TYPE = {
  FILE: '文件夹',
  QUESTION: '问题',
};

// 问题类型枚举
export const QUESTION_TYPE = {
  SINGLE: '单选题',
  MULTIPLE: '多选题',
  JUDGE: '判断题',
  RESOURCE: '看图/视频答题',
};

// 问题状态枚举
export const QUESTION_STATE = {
  '0': '启用',
  '1': '停用',
};

// 问题状态枚举
export const QUESTION_TYPE_ENUM = {
  keywords: '关键字',
  project: '项目',
  bidSection: '标段',
};
export const BANK_CONFIG = [
  {
    label: '公共题库',
    value: 'COMMON',
    showAction: false,
    id: 1,
  },
  {
    label: '项目题库',
    value: 'PROJECT',
    showAction: true,
    id: 3,
  },
  {
    label: '标段题库',
    value: 'SECTION',
    showAction: true,
    id: 4,
  },
  {
    label: '单位题库',
    value: 'UNIT',
    showAction: true,
    id: 5,
  },
  // {
  //   label:'组织题库',
  //   value:'ORGANIZATION'
  // },
  {
    label: '个人题库',
    value: 'PERSONAL',
    showAction: true,
    show: true,
    id: 2,
  },
];
