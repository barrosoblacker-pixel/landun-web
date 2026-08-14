/**
 * @description 生产中心----路由文件配置信息
 * @author renYangLong
 * @date 2025-4-27
 * @update 2025-4-27
 */
import type { RouteRecordRaw } from 'vue-router';
const PersonalInfo = () => import('@/views/Home/PersonalInfo.vue');
const ProductionLayout = () => import('@/layouts/ProductionLayout.vue');
const IdentityChecks = () => import('@/views/SystemByCenter/IdentityChecks.vue'); //身份审核
const UserManage = () => import('@/views/SystemByCenter/UserManage.vue'); //用户管理
const HazardousManagement = () => import('@/views/SystemByCenter/Hazardous/HazardousManage/HazardousManage.vue'); //危化品管理
// const BidSectionGroup = () => import('@/views/SystemByCenter/BidSectionGroup/BidSectionGroup.vue'); //施工/班组
// const GridManger = () => import('@/views/SystemByCenter/GridManger/GridManger.vue'); //网格管理
const ProjectDynamics = () => import('@/views/SystemByCenter/ProjectDynamics/ProjectDynamics.vue'); //项目动态
const PreventionTechnology = () => import('@/views/SystemByCenter/Hazardous/PreventionTechnology.vue'); //防火技术方案
const TotalRiskPage = () => import('@/views/ProductionCenter/RiskManagementAndControl/totalRiskPage.vue'); //总体风险评估
const SpeciallyRiskPage = () => import('@/views/ProductionCenter/RiskManagementAndControl/speciallyRiskPage.vue'); //专项风险评估
const RodTubePage = () => import('@/views/ProductionCenter/RiskManagementAndControl/rodTubePage.vue'); //杆管线交底
const CasualKwh = () => import('@/views/SystemByCenter/SafetyTechnology/CasualKwh.vue'); //临时用电
const MajorHazardousProjects = () => import('@/views/SystemByCenter/SafetyTechnology/MajorHazardousProjects.vue'); //危大工程

const LabourProtectionAppliance = () => import('@/views/SystemByCenter/ManMachineManage/LabourProtectionAppliance.vue'); //劳保用品验收
const PersonnelManagementPage = () => import('@/views/SystemByCenter/ManMachineManage/PersonnelManagementPage.vue'); //人员管理
const ShipMachineryEquipmentPage = () => import('@/views/SystemByCenter/ManMachineManage/ShipMachineryEquipment/ShipMachineryEquipmentPage.vue'); //船机设备
const FireFacilities = () => import('@/views/SystemByCenter/Hazardous/FireFacilities/FireFacilities.vue'); //消防设施
const SupervisionPlanningPage = () => import('@/views/ProductionCenter/supervisionPlanningPage.vue'); //监理规划
const supervisionDetailsPage = () => import('@/views/ProductionCenter/supervisionDetailsPage.vue'); //监理细则
const StakeholderManagementPage = () => import('@/views/ProductionCenter/StakeholderManagementPage.vue'); //相关方管理
const targetmanagementPage = () => import('@/views/ProductionCenter/TargetManagement/TargetmanagementIndex.vue'); //目标管理
// const frontDeskTypeManagementPage = () => import('@/views/SystemByCenter/TypeManagement/frontDeskTypeManagementPage.vue'); //类型管理
const ManagementSystem = () => import('@/views/ProductionCenter/ManagementSystem/ManagementTabs.vue'); //管理体系
const ResponsibilitySystem = () => import('@/views/ProductionCenter/ResponsibilitySystem/ResponsibilitySystemPage.vue'); //责任体系
const RoutineInspectionMenu = () => import('@/views/ProductionCenter/CheckAndEvaluate/routineInspection/routineInspectionPage.vue'); //安全日志
const SupervisionLogCode = () => import('@/views/ProductionCenter/CheckAndEvaluate/SupervisionLog/SupervisionLogPage.vue'); //监理日志
const checkQuestionPage = () => import('@/views/ProductionCenter/CheckAndEvaluate/checkQuestion/checkQuestionPage.vue'); //检查问题
const EmergencyPlan = () => import('@/views/ProductionCenter/emergencyManagement/emergencyPlan/emergencyPlan.vue'); //应急预案
const EmergencyResources = () => import('@/views/ProductionCenter/emergencyManagement/EmergencyResources/EmergencyResources.vue'); //应急资源
const EmergencyDrill = () => import('@/views/ProductionCenter/emergencyManagement/emergencyDrill/emergencyDrillPage.vue'); //应急演练

const SafetyEducationPage = () => import('@/views/ProductionCenter/SafetyEducation/SafetyEducationPage.vue'); //安全教育
const SafetyTechnicalBriefingPage = () => import('@/views/ProductionCenter/SafetyTechnicalBriefing/SafetyTechnicalBriefingPage.vue'); //安全技术交底
const safeMeetingPage = () => import('@/views/ProductionCenter/safeMeeting/safeMeetingPage.vue'); //安全会议
const SpecialWorkPage = () => import('@/views/ProductionCenter/SpecialWork/SpecialWorkPage.vue'); //专项工作
const MeasurementListPage = () => import('@/views/ProductionCenter/safetyFunds/MeasurementList/MeasurementListPage.vue'); //安全经费-计量清单
const UsagePlanPage = () => import('@/views/ProductionCenter/safetyFunds/UsagePlan/UsagePlanPage.vue'); //安全经费-使用计划
const UsageRecordPage = () => import('@/views/ProductionCenter/safetyFunds/UsageRecord/UsageRecordPage.vue'); //安全经费-使用记录
const CostSummaryPage = () => import('@/views/ProductionCenter/safetyFunds/CostSummary/CostSummaryPage.vue'); //安全经费-费用汇总
const SafetyCheckPage = () => import('@/views/ProductionCenter/safetyCheck/safetyCheckPage.vue'); //安全检查
const RiskSourcePage = () => import('@/views/ProductionCenter/RiskManagementAndControl/riskSource/riskSourcePage.vue'); //风险源动态辨识
// const DataCenterPage = () => import('@/views/ProductionCenter/DataCenter/DataCenterPage.vue');
const TransferAssessmentPage = () => import('@/views/ProductionCenter/safetyAssessment/transferAssessmentPage.vue'); //平安工地考核
const jlFinePage = () => import('@/views/ProductionCenter/jlFine/jlFinePage.vue'); //监理罚款
export const productionRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  PRODUCTION: { component: ProductionLayout, path: '/production', redirect: { name: 'IDENTITYCHECKS' } },
  USER_CENTER: { component: PersonalInfo },
  IDENTITYCHECKS: { component: IdentityChecks },
  BEFOREBEFOREUSERMANAGEMENT: { component: UserManage },
  HAZARDOU_MANAGEMENT: { component: HazardousManagement },
  // BIDSECTIONGROUP: { component: BidSectionGroup },
  // GRIDMANGER: { component: GridManger },
  PROJECTDYNAMICS: { component: ProjectDynamics },
  FIREPREVTECH: { component: PreventionTechnology },
  TOTALRISKPAGE: { component: TotalRiskPage },
  SPECIALLYRISKPAGE: { component: SpeciallyRiskPage },
  MMMGMT_LPA: { component: LabourProtectionAppliance },
  PERSONNELMANAGEMENTPAGE: { component: PersonnelManagementPage },
  SHIPMAHINERYEQUIPMENTPAGE: { component: ShipMachineryEquipmentPage },
  FIREFACILITIES: { component: FireFacilities },
  RODTUBEPAGE: { component: RodTubePage },
  CASUALKWH: { component: CasualKwh },
  PREPARATIONPLAN: { component: MajorHazardousProjects },
  SUPERVISIONPLANNINGPAGE: { component: SupervisionPlanningPage },
  SUPERVISIONDETAILSPAGE: { component: supervisionDetailsPage },
  STAKEHOLDERMANAGEMENTPAGE: { component: StakeholderManagementPage },
  TARGETMANAGEMENTPAGE: { component: targetmanagementPage },
  // FRONTDESKTYPEMANAGEMENTPAGE: { component: frontDeskTypeManagementPage },
  MANAGEMENT_SYSTEM: { component: ManagementSystem },
  RESPONSIBILITY_SYSTEM: { component: ResponsibilitySystem },
  ROUTINEINSPECTION_MENU: { component: RoutineInspectionMenu },
  SUPERVISION_LOG_CODE: { component: SupervisionLogCode },
  EMERGENCYPLAN: { component: EmergencyPlan },
  SAFETY_EDUCATION_PAGE: { component: SafetyEducationPage },
  EMRES: { component: EmergencyResources },
  SPECIAL_WORK: { component: SpecialWorkPage },
  CHECKQUESTION: { component: checkQuestionPage },
  EMERGENCYDRILL: { component: EmergencyDrill },
  SAFETY_TECHNICAL: { component: SafetyTechnicalBriefingPage },
  SAFETY_MEETING: { component: safeMeetingPage },
  MEASUREMENT_LIST: { component: MeasurementListPage },
  USAGE_PLAN: { component: UsagePlanPage },
  USAGE_RECORD: { component: UsageRecordPage },
  COST_SUMMARY: { component: CostSummaryPage },
  SAFETY_CHECK: { component: SafetyCheckPage },
  RISK_SOURCE: { component: RiskSourcePage },
  // DATA_CENTER: { component: DataCenterPage },
  TRANSFER_ASSESSMENT: { component: TransferAssessmentPage },
  JL_FINE: { component: jlFinePage },
};

export default productionRouteMap;
