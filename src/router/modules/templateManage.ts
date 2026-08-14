/**
 * @description 模板管理----路由文件配置信息
 * @author CLY
 * @date 2025-4-27
 * @update 2025-4-27
 */
import type { RouteRecordRaw } from 'vue-router';
const TemplateManageLayout = () => import('@/layouts/TemplateManageLayout.vue');
const TemplateConfig = () => import('@/views/TemplateManage/TemplateConfig.vue'); //模板配置

export const templateManageRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  TEMPLATE_MANAGE: { component: TemplateManageLayout, path: '/templateManage', redirect: { name: 'TEMPLATE_CONFIG' } },
  TEMPLATE_CONFIG: { component: TemplateConfig },
};

export default templateManageRouteMap;
