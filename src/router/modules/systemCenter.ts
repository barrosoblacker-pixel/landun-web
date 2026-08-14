/**
 * @description 生产中心右上角的设置----路由文件配置信息
 * @author renYangLong
 * @date 2025-4-27
 * @update 2025-4-27
 */
import type { RouteRecordRaw } from 'vue-router';
const PersonalInfo = () => import('@/views/Home/PersonalInfo.vue');
const SystemCenterLayout = () => import('@/layouts/SystemByCenterLayout.vue');
const IdentityChecks = () => import('@/views/SystemByCenter/IdentityChecks.vue'); //身份审核
const UserManage = () => import('@/views/SystemByCenter/UserManage.vue'); //用户管理
const BidSectionGroup = () => import('@/views/SystemByCenter/BidSectionGroup/BidSectionGroup.vue'); //施工/班组
const GridManger = () => import('@/views/SystemByCenter/GridManger/GridManger.vue'); //网格管理
const WorkLog = () => import('@/views/SystemByCenter/WorkLog/WorkLog.vue'); //工作日志
const frontDeskTypeManagementPage = () => import('@/views/SystemByCenter/TypeManagement/frontDeskTypeManagementPage.vue'); //类型管理
const systemRuleConfig = () => import('@/views/SystemByCenter/systemRuleConfig/systemRuleConfigPage.vue'); //规则配置
const SafetyFundList = () => import('@/views/SystemByCenter/SafetyFundList/SafetyFundList.vue'); //安全经费清单
const UnitDivision = () => import('@/views/SystemByCenter/UnitDivision/UnitDivision.vue'); // 单元划分
const DangerousJobConfig = () => import('@/views/SystemByCenter/DangerousJobConfig/DangerousJobConfigPage.vue'); // 危险作业配置
const CodeManagement = () => import('@/views/SystemByCenter/CodeManagement/CodeManagementPage.vue'); // 编码管理

export const productionRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  SYSTEMCENTER: { component: SystemCenterLayout, path: '/systemCenter' },
  USER_CENTER: { component: PersonalInfo },
  IDENTITYCHECKS: { component: IdentityChecks },
  BEFOREBEFOREUSERMANAGEMENT: { component: UserManage },
  BIDSECTIONGROUP: { component: BidSectionGroup },
  GRIDMANGER: { component: GridManger },
  FRONTDESKTYPEMANAGEMENTPAGE: { component: frontDeskTypeManagementPage },
  SYSTEMRULECONFIG: { component: systemRuleConfig },
  WORKLOG: { component: WorkLog },
  SAFETYFUNDLIST: { component: SafetyFundList },
  UNITDIVISION: { component: UnitDivision },
  DANGEROUSJOBCONFIG: { component: DangerousJobConfig },
  CODEMANAGEMENT: { component: CodeManagement },
};

/**
 * systemCenter:codeManagement
 * systemCenter:codeManagement:page         SYSTEMCENTER:CODEMANAGEMENT:PAGE         页面
 * systemCenter:codeManagement:UrbanArea    SYSTEMCENTER:CODEMANAGEMENT:URBANAREA    省市区下拉
 * systemCenter:codeManagement:Supervision  SYSTEMCENTER:CODEMANAGEMENT:SUPERVISION  机构下拉
 * systemCenter:codeManagement:Project      SYSTEMCENTER:CODEMANAGEMENT:PROJECT      项目下拉
 * systemCenter:codeManagement:Section      SYSTEMCENTER:CODEMANAGEMENT:SECTION      标段下拉
 */

export default productionRouteMap;
