/**
 * @description 资料中心----路由文件配置信息
 * @author CLY
 */
import type { RouteRecordRaw } from 'vue-router';
const FileCenterLayout = () => import('@/layouts/FileCenterLayout.vue');
const FileCenterPage = () => import('@/views/FileCenter/FileCenterPage.vue'); //资料中心

export const fileCenterRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  FILE_CENTER_LAYOUT: { component: FileCenterLayout, path: '/fileCenterLayout', redirect: { name: 'FILE_CENTER' } },
  FILE_CENTER: { component: FileCenterPage },
};

export default fileCenterRouteMap;
