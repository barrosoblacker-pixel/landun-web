/**
 * @description 待我签字----路由文件配置信息
 * @author CLY
 * @date 2025-4-27
 * @update 2025-4-27
 */
import type { RouteRecordRaw } from 'vue-router';
const toBeSignedLayout = () => import('@/layouts/ToBeSignedLayout.vue');
const ToBeSigned = () => import('@/views/toBeSigned/toBeSignedPage.vue');

export const templateManageRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  TO_BE_SIGNED: { component: toBeSignedLayout, path: '/toBeSigned', redirect: { name: 'TO_BE_SIGNED_PAGE' } },
  TO_BE_SIGNED_PAGE: { component: ToBeSigned },
};

export default templateManageRouteMap;
