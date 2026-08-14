/**
 * @description 流程管理----路由文件配置信息
 * @author renYangLong
 * @date 2025-4-27
 * @update 2025-4-27
 */
import type { RouteRecordRaw } from 'vue-router';
const ProcessLayout = () => import('@/layouts/ProcessLayout.vue');
const ProcessTabs = () => import('@/views/ProcessManagement/ProcessTabs.vue');
export const productionRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  PROCESS_MANAGEMENT: { component: ProcessLayout, path: '/processManagement' },
  PROCESS_PAGE: { component: ProcessTabs },
};

export default productionRouteMap;
