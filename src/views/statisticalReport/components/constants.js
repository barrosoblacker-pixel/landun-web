// 字段类型枚举
export const fieldTypeListDisplay = {
  TEXT: '单行文本',
  TEXTAREA: '多行文本',
  NUMBER: '数字',
  AMOUNT: '金额（元）',
  DATE: '日期',
  SELECT: '下拉选择(多选)',
  SELECT_CHOICE: '下拉选择(单选)',
  UPLOAD_IMAGE: '上传图片（多）',
  UPLOAD_ATTACHMENTS: '上传附件（多）'
};
// 字段类型枚举 筛选数据
export const fieldTypeList = [
  {
    label: '单行文本',
    value: 'TEXT',
  },
  {
    label: '多行文本',
    value: 'TEXTAREA',
  },
  {
    label: '数字',
    value: 'NUMBER',
  },
  {
    label: '金额（元）',
    value: 'AMOUNT',
  },
  {
    label: '日期',
    value: 'DATE',
  },
  {
    label: '下拉选择(多选)',
    value: 'SELECT',
  },
  {
    label: '下拉选择(单选)',
    value: 'SELECT_CHOICE',
  },
  {
    label: '上传图片（多）',
    value: 'UPLOAD_IMAGE',
  },
  {
    label: '上传附件（多）',
    value: 'UPLOAD_ATTACHMENTS',
  },
];
// 内置字段枚举
export const fixedFieldMap = {
  MANAGEMENT_PERSONNEL: '管理人员',
  OPERATOR: '作业人员',
  ENGINEERING_PROJECT: '危大工程名称',
  ACCIDENT_TYPE: '事故类型',
  RISK_LEVEL: '风险等级',
};
// 字段名转换 主要针对内置字段
export const transformFieldName = (fieldName) => {
  let newFieldName = fixedFieldMap[fieldName] || '';
  return newFieldName ? newFieldName : fieldName || '-';
}
// 风险等级
// 基于：src/views/ProductionCenter/RiskManagementAndControl/riskSource/constants.js 的 RISK_LEVEL
export let RISK_LEVEL = [
  {
    // label: '重大安全风险',
    // value: 'IMPORTANT',
    name: '重大安全风险',
    selectsId: 'IMPORTANT',
    value: 'IMPORTANT',
  },
  {
    // label: '较大安全风险',
    // value: 'MORE',
    name: '较大安全风险',
    selectsId: 'MORE',
    value: 'MORE',
  },
  {
    // label: '一般安全风险',
    // value: 'COMMON',
    name: '一般安全风险',
    selectsId: 'COMMON',
    value: 'COMMON',
  },
  {
    // label: '低安全风险',
    // value: 'LOW',
    name: '低安全风险',
    selectsId: 'LOW',
    value: 'LOW',
  },
]