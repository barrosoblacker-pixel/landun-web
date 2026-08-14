/**
 * @description 数据大屏----路由文件配置信息
 * @author CLY
 * @date 2025-4-27
 * @update 2025-4-27
 */
import type { RouteRecordRaw } from 'vue-router';
const productionScreenLayout = () => import('@/layouts/productionScreenLayout.vue');
const productionScreenPage = () => import('@/views/productionScreen/productionScreenPage.vue'); //数据大屏

export const productionScreenRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  PRODUCTION_SCREEN_LAYOUT: { component: productionScreenLayout, path: '/productionScreenLayout', redirect: { name: 'PRODUCTION_SCREEN' } },
  PRODUCTION_SCREEN: { component: productionScreenPage },
};

export default productionScreenRouteMap;
