/**
 * @description 系统管理后台-用户管理----路由文件配置信息
 */

import type { RouteRecordRaw } from 'vue-router';

const UserManageLayout = () => import('@/layouts/UserManageLayout.vue');
const AccountManage = () => import('@/views/UserManage/AccountManage/AccountManagePage.vue'); //账号管理
const OperativesManage = () => import('@/views/UserManage/OperativesManage/OperativesManagePage.vue'); //作业人员/工人
const LogManage = () => import('@/views/UserManage/LogManage/LogManage.vue'); //日志管理
const AbnormalLoginPage = () => import('@/views/UserManage/AbnormalLoginPage/AbnormalLoginPage.vue'); //异常登录
const IdentityAudit = () => import('@/views/UserManage/IdentityAudit/IdentityAudit.vue'); //身份审核

export const userManageRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  USER_MANAGNENT: { component: UserManageLayout, path: '/userManage', redirect: { name: 'USERMANAGEPAGE' } },
  USERMANAGEPAGE: { component: AccountManage },
  LOGMANAGE: { component: LogManage },
  ABNORMALLOGINPAGE: { component: AbnormalLoginPage },
  OPERATIVESMANAGE: { component: OperativesManage },
  IDENTITYAUDIT: { component: IdentityAudit },
};

export default userManageRouteMap;
