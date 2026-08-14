import type { RouteRecordRaw } from 'vue-router';
const WorkBranchLayout = () => import('@/layouts/WorkBranch.vue');
const WorkBranchSystem = () => import('@/views/SystemManagement/WorkbenchPage.vue');
const WorkBranchExpert = () => import('@/views/SystemManagement/WorkBranchExpert.vue');
const WorkbenchProjectManage = () => import('@/views/SystemManagement/WorkbenchProjectManage.vue');
export const workBranchRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  WORKBRENCH: { component: WorkBranchLayout, path: '/workBranch' },
  WORKBRENCH_SYSTEM: { component: WorkBranchSystem, path: '/workBranch/system' },
  WORKBRANCH_EXPERT: { component: WorkBranchExpert, path: '/workBranch/export' },
  WORKBRANCH_PROJECT_MANAGE: { component: WorkbenchProjectManage, path: '/workBranch/projectManage' },
};

export default workBranchRouteMap;
