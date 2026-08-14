import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 统计报表----路由文件配置信息
 *
 */
const statisticalReportLayout = () => import('@/layouts/StatisticalReportLayout.vue');
const statisticalCollectionPage = () => import('@/views/statisticalReport/Statistics/statisticalCollectionPage.vue'); //统计收集
const theConfigurationPage = () => import('@/views/statisticalReport/theConfiguration/theConfigurationPage.vue'); //填报配置
const fieldLibraryPage = () => import('@/views/statisticalReport/fieldLibrary/fieldLibraryPage.vue'); //字段库
export const statisticalRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  STATISTICAL_REPORT: { component: statisticalReportLayout, path: '/statisticalReport' },
  STATISTICAL_COLLECTION: { component: statisticalCollectionPage }, //统计收集
  THE_CONFIGURATION: { component: theConfigurationPage }, //填报配置
  FIELD_LIBRARY: { component: fieldLibraryPage }, //字段库
};

export default statisticalRouteMap;
