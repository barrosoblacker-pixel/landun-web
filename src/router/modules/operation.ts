import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 运维管理----路由文件配置信息
 * @author renYangLong
 * @date 2025-4-27
 * @update 2025-4-27
 */
const ITOperationLayout = () => import('@/layouts/ITOperationLayout.vue');
const MenuManagement = () => import('@/views/ITOperationManagement/MenuManagement.vue'); //菜单管理
const TypeManagementPage = () => import('@/views/ITOperationManagement/typeManagement/typeManagementPage.vue'); //类型管理
const listOfHiddenDangersPage = () => import('@/views/ITOperationManagement/ListOfHiddenDangers/listOfHiddenDangersPage.vue'); //隐患清单
const safetyFundManagement = () => import('@/views/ITOperationManagement/SafetyFundManagement/SafetyFundManagement.vue'); // 安全经费管理
const CommonProblems = () => import('@/views/ITOperationManagement/CommonProblems/commonProblems.vue'); //常见问题库
const AppServiceIcon = () => import('@/views/ITOperationManagement/AppService/appServiceIcon/appService.vue'); //APP维护 - 菜单图标
const AppServiceVersion = () => import('@/views/ITOperationManagement/AppService/appServiceVersion/appService.vue'); //APP维护 - 菜单图标

export const operationRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  ITOperation: { component: ITOperationLayout, path: '/operation', redirect: { name: 'OPERATION' } },
  OPERATION: { component: MenuManagement },
  TYPEMANAGEMENTPAGE: { component: TypeManagementPage },
  LISTOFHIDDENDANGERSPAGE: { component: listOfHiddenDangersPage },
  SAFETYFUNDMANAGEMENT: { component: safetyFundManagement },
  COMMONPROBLEMS: { component: CommonProblems },
  APPSERVICE_ICON: { component: AppServiceIcon },
  APPSERVICE_VERSION: { component: AppServiceVersion },
};

export default operationRouteMap;
