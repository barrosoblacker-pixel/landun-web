import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 分包管理----路由文件配置信息
 *
 */
const subcontractingLayout = () => import('@/layouts/SubcontractingLayout.vue');
const subcontractingManagementPage = () => import('@/views/subcontractingManagement/subcontractingPage.vue'); //分包管理

export const operationRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  SUBCONTRACTING: { component: subcontractingLayout, path: '/subcontracting' },
  SUBCONTRACTINGMANAGEMENTPAGE: { component: subcontractingManagementPage },
};

export default operationRouteMap;
