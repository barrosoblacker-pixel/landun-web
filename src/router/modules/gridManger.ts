import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 网格管理----路由文件配置信息
 * @author renYangLong
 * @date 2025-7-1
 * @update 2025-7-1
 */
const GridMangerLayout = () => import('@/layouts/GridMangerLayout.vue');
const GridDividePage = () => import('@/views/GridManger/GridDivide/GridDividePage.vue'); // 网格划分
const GridViewPage = () => import('@/views/GridManger/GridView/GridViewPage.vue'); // 网格查看
export const gridMangerRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  GRIDMANAGEMENT: { component: GridMangerLayout, path: '/gridManagement', redirect: { name: 'GRIDMANAGEMENT' } },
  GRIDDIVIDE: { component: GridDividePage }, // 网格划分
  GRIDVIEW: { component: GridViewPage },
};

export default gridMangerRouteMap;
