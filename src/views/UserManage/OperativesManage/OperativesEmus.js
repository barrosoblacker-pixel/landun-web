export const AccountNumber = {
  ACTIVE: '正常',
  DISABLED: '冻结',
  CANCELLED: '注销',
  // 3:'黑名单'
};
export const STATUS_COLOR = {
  ACTIVE: '#13caac',
  DISABLED: '#fd5375',
  CANCELLED: '#fd5375',
};

export const USER_NUMBER_ENUM = {
  ACTIVE: { label: '正常', type: 'success' },
  DISABLED: { label: '冻结', type: 'warning' },
  CANCELLED: { label: '注销', type: 'danger' },
  // 3: { label: '黑名单', type: 'primary' },
};
export const IDENTITY_TYPE = [
  {
    label: '行业监管',
    value: 'INDUSTRY_SUPERVISION',
  },
  {
    label: '企业监管',
    value: 'ENTERPRISE_SUPERVISION',
  },
  {
    label: '项目监管',
    value: 'PROJECT_SUPERVISION',
  },
  {
    label: '行业专家',
    value: 'INDUSTRY_EXPERT',
  },
  {
    label: '项目管理',
    value: 'PROJECT_MANAGER',
  },
  {
    label: '系统管理',
    value: 'ADMIN',
  },
];
export const ACTIVE_STATUS = [
  {
    label: '活跃用户',
    value: 'ACTIVE_USER',
  },
  {
    label: '今日活跃用户',
    value: 'TODAY_ACTIVE_USER',
  },
  {
    label: '近七日未登陆',
    value: 'NO_LOGIN_7D',
  },
];
export const ACCOUNT_STATUS = [
  {
    label: '正常',
    value: '0',
    elTagType: 'success',
    elTagClass: 'success',
  },
  {
    label: '冻结',
    value: '1',
    elTagType: 'warning',
    elTagClass: 'warning',
  },
  {
    label: '黑名单',
    value: '2',
    elTagType: 'danger',
    elTagClass: 'danger',
  },
  {
    label: '注销',
    value: '3',
    elTagType: 'primary',
    elTagClass: 'primary',
  },
];

export const ACCOUNT_STATUS2 = [
  {
    label: '正常',
    value: 'ACTIVE',
    elTagType: 'success',
    elTagClass: 'success',
  },
  {
    label: '冻结',
    value: 'DISABLED',
    elTagType: 'warning',
    elTagClass: 'warning',
  },
  {
    label: '注销',
    value: 'CANCELLED',
    elTagType: 'primary',
    elTagClass: 'primary',
  },
];
export const FREEZE_TYPE_OPTS = [
  {
    label: '限期',
    value: 'DEADLINE',
  },
  {
    label: '永久',
    value: 'PERPETUAL',
  },
];
//   操作类型
export const ACTION_TYPE = [
  {
    label: '登录',
    value: 'LOGIN',
  },
  {
    label: '退出',
    value: 'LOGIN_OUT',
  },
];
