/**
 * @description 安全检测----路由文件配置信息
 * @author CLY
 * @date 2025-4-27
 * @update 2025-4-27
 */
import type { RouteRecordRaw } from 'vue-router';
const SafetyInspectLayout = () => import('@/layouts/safetyInspectLayout.vue');
const SafetyInspect = () => import('@/views/safetyInspect/safetyInspectPage.vue');

export const templateManageRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  SAFETY_INSPECT: { component: SafetyInspectLayout, path: '/safetyInspect', redirect: { name: 'SAFETY_INSPECT' } },
  SAFETY_INSPECT_PAGE: { component: SafetyInspect },
};

export default templateManageRouteMap;
