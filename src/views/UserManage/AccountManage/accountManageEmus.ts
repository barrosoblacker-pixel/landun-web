import { ref, type Ref } from 'vue';
import { IdentityTypeOptions } from '@/data/IdentityApplication/IdentityApplication';
export const AccountNumber: Record<string, string> = {
  ACTIVE: '正常',
  DISABLED: '冻结',
  CANCELLED: '注销',
  BLACKLIST: '黑名单',
  // 3:'黑名单'
};
export const STATUS_COLOR: Record<string, string> = {
  ACTIVE: '#13caac',
  DISABLED: '#fd5375',
  CANCELLED: '#fd5375',
  BLACKLIST: '#fd5375',
};

export const USER_NUMBER_ENUM: Record<string, { type: 'success' | 'warning' | 'info' | 'primary' | 'danger'; label: string; class?: string }> = {
  ACTIVE: { label: '正常', type: 'success' },
  DISABLED: { label: '冻结', type: 'warning' },
  CANCELLED: { label: '注销', type: 'danger' },
  BLACKLIST: { label: '黑名单', type: 'danger' },
};
export const IDENTITY_TYPE = IdentityTypeOptions.options;
export const identityName = (values: string[]) => {
  const arr = values.map((type) => {
    return createLabel(type);
  });
  return [...new Set(arr)];
};
function createLabel(type: string) {
  const matchedOption = IdentityTypeOptions?.options.find((option) => option.value === type);
  if (['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(type)) {
    return '项目管理';
  }
  return matchedOption?.label || '-';
}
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
    label: '黑名单',
    value: 'BLACKLIST',
    elTagType: 'danger',
    elTagClass: 'danger',
  },
  {
    label: '注销',
    value: 'CANCELLED',
    elTagType: 'primary',
    elTagClass: 'primary',
  },
];
declare interface DictDataOption {
  label: string;
  value: string;
  elTagType?: CustomTagType;
  elTagClass?: CustomTagType;
}
export const ACCOUNT_STATUS2: DictDataOption[] = [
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
// 构建组件实例类型
export function createRef<T>(type: new (...args: unknown[]) => T): { type: T; ref: Ref<T | undefined> } {
  return {
    type: type as T,
    ref: ref<InstanceType<typeof type>>(),
  };
}
