import { enumToOptions } from '@/utils/enum';

export enum LoginType {
  /** 登录 */
  LOGIN = 'LOGIN',
  /** 注册 */
  REGISTER = 'REGISTER',
  /** 重置 */
  RESET = 'RESET',
  /** 换绑 */
  CHANGE = 'CHANGE',
}

export enum ClientType {
  APP = 'APP',
  PC = 'PC',
}

export enum SupervisionType {
  /** 行业监管 */
  INDUSTRY_SUPERVISION = 'INDUSTRY_SUPERVISION',
  /** 企业监管 */
  ENTERPRISE_SUPERVISION = 'ENTERPRISE_SUPERVISION',
  /** 项目监管 */
  PROJECT_SUPERVISION = 'PROJECT_SUPERVISION',
}

export enum AccountStatus {
  /** 正常 */
  ACTIVE = 'ACTIVE',
  /** 停用 */
  DISABLED = 'DISABLED',
  /** 注销 */
  CANCELLED = 'CANCELLED',
}

export const accountStatusOptions = enumToOptions(AccountStatus, {
  ACTIVE: '正常',
  DISABLED: '已停用',
  CANCELLED: '已注销',
});

export const AccountStatusOptions: Record<
  string,
  {
    type: ElTagType;
    label: string;
    class?: string;
  }
> = {
  ACTIVE: { type: 'success', label: '正常', class: 'customClass' },
  DISABLED: { type: 'danger', label: '已停用', class: 'customClass' },
  CANCELLED: { type: 'danger', label: '已注销', class: 'customClass' },
};

export enum MenuTypeEnum {
  /** 应用 */
  APP = 'APP',
  /** 目录 */
  DIR = 'DIR',
  /** 菜单 */
  MENU = 'MENU',
  /** 按钮 */
  BTN = 'BTN',
}

export const accountMenuTypeOptions = enumToOptions(MenuTypeEnum, {
  APP: '应用',
  DIR: '目录',
  MENU: '菜单',
  BTN: '按钮',
});
