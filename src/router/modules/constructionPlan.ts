import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 施工计划----路由文件配置信息
 *
 */
const constructionPlanLayout = () => import('@/layouts/ConstructionPlanLayout.vue');
const constructionPlanPage = () => import('@/views/constructionPlan/constructionPlanPage.vue'); //施工计划

export const operationRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  CONSTRUCTIONPLAN: { component: constructionPlanLayout, path: '/constructionPlan' },
  CONSTRUCTIONPLANPAGE: { component: constructionPlanPage },
};

export default operationRouteMap;
