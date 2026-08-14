import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 设备自检----路由文件配置信息
 *
 */
const equipmentInspectionLayout = () => import('@/layouts/EquipmentInspection.vue');
const equipmentInspectionPage = () => import('@/views/equipmentinspection/equipmentinspectionPage.vue'); //设备自检

export const operationRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  EQUIPMENTINSPECTION: { component: equipmentInspectionLayout, path: '/equipmentInspection' },
  EQUIPMENTINSPECTIONPAGE: { component: equipmentInspectionPage },
};

export default operationRouteMap;
