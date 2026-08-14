import type { RouteRecordRaw } from 'vue-router';

export const operationRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  AI_PLATFORM: { component: () => import('@/views/ApiPlatform/aiHomePage.vue'), path: '/aiPlatform' },
  AI_HOME_PAGE: { component: () => import('@/views/ApiPlatform/aiHomePage.vue'), path: '/aiHomePage' },
};

export default operationRouteMap;
