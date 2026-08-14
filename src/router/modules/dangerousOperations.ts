import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 危险作业----路由文件配置信息
 *
 */
const dangerousOperationsLayout = () => import('@/layouts/EquipmentInspection.vue');
const dangerousOperationsPage = () => import('@/views/DangerousOperations/DangerousOperationsPage.vue'); //危险作业

export const operationRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  DANGEROUSOPERATIONS: { component: dangerousOperationsLayout, path: '/dangerousOperations' },
  DANGEROUSOPERATIONS_PAGE: { component: dangerousOperationsPage },
};

export default operationRouteMap;
