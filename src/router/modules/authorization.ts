import type { RouteRecordRaw } from 'vue-router';
// 授权管理路由
const AuthorizationLayout = () => import('@/layouts/AuthorizationLayout.vue');
const AuthorizationPage = () => import('@/views/Authorization/AuthorizationPage.vue'); //权限管理
const IdentityVerification = () => import('@/views/UserManagement/IdentityVerification.vue'); //身份审核
const BackendUserManagement = () => import('@/views/UserManagement/BackendUserManagementPage.vue'); //数据权限
const ProjectManagementPage = () => import('@/views/Authorization/ProjectManagement/ProjectManagementPage.vue'); //项目管理
const ProjectAudit = () => import('@/views/Authorization/ProjectAudit.vue'); // 项目审核
const SelectionAudit = () => import('@/views/Authorization/LotAudit.vue'); // 标段审核

export const authorizationRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  AUTHORIZATIONMANAMENT: { component: AuthorizationLayout, path: '/authorization', redirect: { name: 'AUTHORIZATION' } },
  AUTHORIZATION: { component: AuthorizationPage },
  PROJECTMANAGEMENT: { component: ProjectManagementPage },
  identityVerification: { component: IdentityVerification },
  DATAPERMISSION: { component: BackendUserManagement },
  PROJECTAUDIT: { component: ProjectAudit },
  SELECTIONAUDIT: { component: SelectionAudit },
};

export default authorizationRouteMap;
