export const personalMenuEnum: Record<string, string> = {
  basicInfo: '基础信息',
  identityInfo: '身份信息',
  shieldCoin: '我的蓝盾币',
  // transaction: '交易申诉',
  feedback: '意见反馈',
  // thirdParty: '第三方登录绑定',
  // account: '收款账户管理',
  // mineUpload: '我的上传',
  // customBg: '自定义背景',
};

export enum MenuType {
  /** 应用 */
  APP = 'APP',
  /** 目录 */
  DIR = 'DIR',
  /** 菜单 */
  MENU = 'MENU',
  /** 按钮 */
  BTN = 'BTN',
}
