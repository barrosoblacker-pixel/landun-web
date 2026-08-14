import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 档案管理----路由文件配置信息
 * @author renYangLong
 * @date 2025-7-14
 * @update 2025-7-14
 */
const ITArchivesLayout = () => import('@/layouts/ArchivesLayout.vue');
const personnelDatabase = () => import('@/views/Archives/personnelDatabasePage.vue'); //人员库
const DeviceLibraryPage = () => import('@/views/Archives/DeviceLibrary/DeviceLibraryPage.vue'); //设备库

export const operationRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  ITARCHIVES: { component: ITArchivesLayout, path: '/archives' },
  PERSONNELDATABASE: { component: personnelDatabase },
  DEVICE_LIBRARY_PAGE: { component: DeviceLibraryPage },
};

export default operationRouteMap;
