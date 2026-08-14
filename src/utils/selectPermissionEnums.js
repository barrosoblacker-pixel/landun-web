//显示搜索框的路由
// export const selectRouter = ['TOTALRISKPAGE', 'SPECIALLYRISKPAGE', 'RODTUBEPAGE', 'CASUALKWH', 'PERSONNELMANAGEMENTPAGE'];
// //市区的权限
// export const urbanAreaPermission = [
//   'system:total:UrbanArea',
//   'system:specially:UrbanArea',
//   'system:rodTube:UrbanArea',
//   'system:safetyTechnology:UrbanArea',
//   'system:personnel:UrbanArea',
// ];
// //机构的权限
// export const supervisionPermission = [
//   'system:total:Supervision',
//   'system:specially:Supervision',
//   'system:rodTube:Supervision',
//   'system:personnel:Supervision',
// ];
// //项目的权限
// export const projectPermission = [
//   'system:total:Project',
//   'system:specially:Project',
//   'system:rodTube:Project',
//   'system:safetyTechnology:Project',
//   'system:personnel:Project',
// ];
//标段的权限
// export const sectionPermission = ['system:total:Section', 'system:specially:Section', 'system:rodTube:Section', 'system:personnel:Section'];
import { fromPairs } from 'lodash';

// 隐患举报的权限
const hazardReportList = [
  // 'CAPITAL_POOL', // 资金池
  'REPORT_REVIEW', // 举报审核
  'REWARDS', // 奖励发放
  'PROBLEM', //问题下发
  'HAZARD_LIST', //隐患清单
  // 'RULE_CONFIG', //规则配置
  // 'REWARDDETAILS', // 奖励明细
  // 'SPECIAL_WORK', //专项工作
];
const hazardReportPermission = hazardReportList.map((item) => {
  let data = {
    routeName: item,
    urbanAreaPermission: `system:${item}_BUTTON:UrbanArea`,
    supervisionPermission: `system:${item}_BUTTON:Supervision`,
    projectPermission: `system:${item}_BUTTON:Project`,
    sectionPermission: `system:${item}_BUTTON:Section`,
  };
  return [item, data];
});

/***
 * routeName ==> 路由的name属性
 * urbanAreaPermission ==> 市区
 * supervisionPermission ==> 机构
 * projectPermission ==> 项目
 * sectionPermission ==> 标段
 */
//新根据路由来判断权限的方法
export const selectRouterList = {
  TOTALRISKPAGE: {
    routeName: 'TOTALRISKPAGE',
    urbanAreaPermission: 'system:total:UrbanArea',
    supervisionPermission: 'system:total:Supervision',
    projectPermission: 'system:total:Project',
    sectionPermission: 'system:total:Section',
  },
  SPECIALLYRISKPAGE: {
    routeName: 'SPECIALLYRISKPAGE',
    urbanAreaPermission: 'system:specially:UrbanArea',
    supervisionPermission: 'system:specially:Supervision',
    projectPermission: 'system:specially:Project',
    sectionPermission: 'system:specially:Section',
  },
  RODTUBEPAGE: {
    routeName: 'RODTUBEPAGE',
    urbanAreaPermission: 'system:rodTube:UrbanArea',
    supervisionPermission: 'system:rodTube:Supervision',
    projectPermission: 'system:rodTube:Project',
    sectionPermission: 'system:rodTube:Section',
  },
  // 人机管理-人员管理
  PERSONNELMANAGEMENTPAGE: {
    routeName: 'PERSONNELMANAGEMENTPAGE',
    urbanAreaPermission: 'system:personnel:UrbanArea',
    supervisionPermission: 'system:personnel:Supervision',
    projectPermission: 'system:personnel:Project',
    sectionPermission: 'system:personnel:Section',
  },
  // 人机管理-船机设备
  SHIPMAHINERYEQUIPMENTPAGE: {
    routeName: 'SHIPMAHINERYEQUIPMENTPAGE',
    urbanAreaPermission: 'system:device:UrbanArea',
    supervisionPermission: 'system:device:Supervision',
    projectPermission: 'system:device:Project',
    sectionPermission: 'system:device:Section',
  },
  EXAMINATION_BY_LETTER: {
    routeName: 'PERSONNELMANAGEMENTPAGE',
    urbanAreaPermission: 'system:examination.UrbanArea',
    supervisionPermission: 'system:examination:Supervision',
    projectPermission: 'system:examination:Project',
    sectionPermission: 'system:examination:Section',
  },
  // 临时用电
  CASUALKWH: {
    routeName: 'CASUALKWH',
    urbanAreaPermission: 'system:safetyTechnology:UrbanArea',
    supervisionPermission: 'system:safetyTechnology:Supervision',
    projectPermission: 'system:safetyTechnology:Project',
    sectionPermission: 'system:safetyTechnology:Section',
  },
  // 危大工程
  PREPARATIONPLAN: {
    routeName: 'PREPARATIONPLAN',
    urbanAreaPermission: 'system:constructionDesign:UrbanArea',
    supervisionPermission: 'system:constructionDesign:Supervision',
    projectPermission: 'system:constructionDesign:Project',
    sectionPermission: 'system:constructionDesign:Section',
  },
  // 劳保用品验收
  MMMGMT_LPA: {
    routeName: 'MMMGMT_LPA',
    urbanAreaPermission: 'systemCenter:manMachineManage:UrbanArea',
    supervisionPermission: 'systemCenter:manMachineManage:Supervision',
    projectPermission: 'systemCenter:manMachineManage:Project',
    sectionPermission: 'systemCenter:manMachineManage:Section',
  },
  //危化品管理
  HAZARDOU_MANAGEMENT: {
    routeName: 'HAZARDOU_MANAGEMENT',
    urbanAreaPermission: 'systemCenter:hazardou:UrbanArea',
    supervisionPermission: 'systemCenter:hazardou:Supervision',
    projectPermission: 'systemCenter:hazardou:Project',
    sectionPermission: 'systemCenter:hazardou:Section',
  },
  //消防设施
  FIREFACILITIES: {
    routeName: 'FIREFACILITIES',
    urbanAreaPermission: 'systemCenter:fireFacilities:UrbanArea',
    supervisionPermission: 'systemCenter:fireFacilities:Supervision',
    projectPermission: 'systemCenter:fireFacilities:Project',
    sectionPermission: 'systemCenter:fireFacilities:Section',
  },
  //防火技术方案
  FIREPREVTECH: {
    routeName: 'FIREPREVTECH',
    urbanAreaPermission: 'systemCenter:firePrevTech:UrbanArea',
    supervisionPermission: 'systemCenter:firePrevTech:Supervision',
    projectPermission: 'systemCenter:firePrevTech:Project',
    sectionPermission: 'systemCenter:firePrevTech:Section',
  },
  //施工队伍/班组
  BIDSECTIONGROUP: {
    routeName: 'BIDSECTIONGROUP',
    urbanAreaPermission: 'systemCenter:bidSectionGroup:UrbanArea',
    supervisionPermission: 'systemCenter:bidSectionGroup:Supervision',
    projectPermission: 'systemCenter:bidSectionGroup:Project',
    sectionPermission: 'systemCenter:bidSectionGroup:Section',
  },
  //生产中心--网格管理
  GRIDMANGER: {
    routeName: 'GRIDMANGER',
    urbanAreaPermission: 'systemCenter:gridManger:UrbanArea',
    supervisionPermission: 'systemCenter:gridManger:Supervision',
    projectPermission: 'systemCenter:gridManger:Project',
    sectionPermission: 'systemCenter:gridManger:Section',
  },
  //生产中心--项目动态
  PROJECTDYNAMICS: {
    routeName: 'PROJECTDYNAMICS',
    urbanAreaPermission: 'systemCenter:projectDynamics:UrbanArea',
    supervisionPermission: 'systemCenter:projectDynamics:Supervision',
    projectPermission: 'systemCenter:projectDynamics:Project',
    sectionPermission: 'systemCenter:projectDynamics:Section',
  },
  //生产中心--用户管理
  BEFOREBEFOREUSERMANAGEMENT: {
    routeName: 'BEFOREBEFOREUSERMANAGEMENT',
    urbanAreaPermission: 'system:userManage:UrbanArea',
    supervisionPermission: 'system:userManage:Supervision',
    projectPermission: 'system:userManage:Project',
    sectionPermission: 'system:userManage:Section',
  },
  //项目基础信息
  PROJECTBASEINFO: {
    routeName: 'PROJECTBASEINFO',
    urbanAreaPermission: 'systemCenter:projectBaseInfo:UrbanArea',
    supervisionPermission: 'systemCenter:projectBaseInfo:Supervision',
    projectPermission: 'systemCenter:projectBaseInfo:Project',
    sectionPermission: 'systemCenter:projectBaseInfo:Section',
  },
  // 项目平台复用项目基础信息的四级筛选权限与联动逻辑
  projectWorkStandaloneView: {
    routeName: 'projectWorkStandaloneView',
    urbanAreaPermission: 'systemCenter:projectBaseInfo:UrbanArea',
    supervisionPermission: 'systemCenter:projectBaseInfo:Supervision',
    projectPermission: 'systemCenter:projectBaseInfo:Project',
    sectionPermission: 'systemCenter:projectBaseInfo:Section',
  },
  PROJECTWORKVIEW: {
    routeName: 'PROJECTWORKVIEW',
    urbanAreaPermission: 'systemCenter:projectBaseInfo:UrbanArea',
    supervisionPermission: 'systemCenter:projectBaseInfo:Supervision',
    projectPermission: 'systemCenter:projectBaseInfo:Project',
    sectionPermission: 'systemCenter:projectBaseInfo:Section',
  },
  projectWorkView: {
    routeName: 'projectWorkView',
    urbanAreaPermission: 'systemCenter:projectBaseInfo:UrbanArea',
    supervisionPermission: 'systemCenter:projectBaseInfo:Supervision',
    projectPermission: 'systemCenter:projectBaseInfo:Project',
    sectionPermission: 'systemCenter:projectBaseInfo:Section',
  },
  PROJECT_WORK_VIEW: {
    routeName: 'PROJECT_WORK_VIEW',
    urbanAreaPermission: 'systemCenter:projectBaseInfo:UrbanArea',
    supervisionPermission: 'systemCenter:projectBaseInfo:Supervision',
    projectPermission: 'systemCenter:projectBaseInfo:Project',
    sectionPermission: 'systemCenter:projectBaseInfo:Section',
  },
  //建设单位
  // CONSTRUCTION_UNIT: {
  //   routeName: 'CONSTRUCTION_UNIT',
  //   urbanAreaPermission: 'systemCenter:constructionUnit:UrbanArea',
  //   supervisionPermission: 'systemCenter:constructionUnit:Supervision',
  //   projectPermission: 'systemCenter:constructionUnit:Project',
  //   sectionPermission: 'systemCenter:constructionUnit:Section',
  // },
  //生产中心--用户管理
  SECTIONINFO: {
    routeName: 'SECTIONINFO',
    urbanAreaPermission: 'systemCenter:sectionInfo:UrbanArea',
    supervisionPermission: 'systemCenter:sectionInfo:Supervision',
    projectPermission: 'systemCenter:sectionInfo:Project',
    sectionPermission: 'systemCenter:sectionInfo:Section',
  },
  // 责任体系
  RESPONSIBILITY_SYSTEM: {
    routeName: 'RESPONSIBILITY_SYSTEM',
    urbanAreaPermission: 'system:duty:UrbanArea',
    supervisionPermission: 'system:duty:Supervision',
    projectPermission: 'system:duty:Project',
    sectionPermission: 'system:duty:Section',
  },
  // 管理制度
  MANAGEMENT_SYSTEM: {
    routeName: 'MANAGEMENT_SYSTEM',
    urbanAreaPermission: 'system:ManagementSystem:UrbanArea',
    supervisionPermission: 'system:ManagementSystem:Supervision',
    projectPermission: 'system:ManagementSystem:Project',
    sectionPermission: 'system:ManagementSystem:Section',
  },
  // 监理规划
  SUPERVISIONPLANNINGPAGE: {
    routeName: 'SUPERVISIONPLANNINGPAGE',
    urbanAreaPermission: 'system:SupervisionPlanning:UrbanArea',
    supervisionPermission: 'system:SupervisionPlanning:Supervision',
    projectPermission: 'system:SupervisionPlanning:Project',
    sectionPermission: 'system:SupervisionPlanning:Section',
  },
  // 监理细则
  SUPERVISIONDETAILSPAGE: {
    routeName: 'SUPERVISIONDETAILSPAGE',
    urbanAreaPermission: 'system:supervisionDetails:UrbanArea',
    supervisionPermission: 'system:supervisionDetails:Supervision',
    projectPermission: 'system:supervisionDetails:Project',
    sectionPermission: 'system:supervisionDetails:Section',
  },
  //相关方管理
  STAKEHOLDERMANAGEMENTPAGE: {
    routeName: 'STAKEHOLDERMANAGEMENTPAGE',
    urbanAreaPermission: 'system:stakeholderManagement:UrbanArea',
    supervisionPermission: 'system:stakeholderManagement:Supervision',
    projectPermission: 'system:stakeholderManagement:Project',
    sectionPermission: 'system:stakeholderManagement:Section',
  },
  // 目标管理
  TARGETMANAGEMENTPAGE: {
    routeName: 'TARGETMANAGEMENTPAGE',
    urbanAreaPermission: 'system:targetManagement:UrbanArea',
    supervisionPermission: 'system:targetManagement:Supervision',
    projectPermission: 'system:targetManagement:Project',
    sectionPermission: 'system:targetManagement:Section',
  },
  // 类型管理
  FRONTDESKTYPEMANAGEMENTPAGE: {
    routeName: 'FRONTDESKTYPEMANAGEMENTPAGE',
    urbanAreaPermission: 'system:frontDeskTypeManagement:UrbanArea',
    supervisionPermission: 'system:frontDeskTypeManagement:Supervision',
    projectPermission: 'system:frontDeskTypeManagement:Project',
    sectionPermission: 'system:frontDeskTypeManagement:Section',
  },
  // 在线学习-规则配置
  QUESTION_CONFIG: {
    routeName: 'QUESTION_CONFIG',
    urbanAreaPermission: 'questionConfig:UrbanArea',
    supervisionPermission: 'questionConfig:Supervision',
    projectPermission: 'questionConfig:Project',
    sectionPermission: 'questionConfig:Section',
  },
  // 在线学习-自主学习
  AUTO_STUDY: {
    routeName: 'AUTO_STUDY',
    urbanAreaPermission: 'autoStudy:UrbanArea',
    supervisionPermission: 'autoStudy:Supervision',
    projectPermission: 'autoStudy:Project',
    sectionPermission: 'autoStudy:Section',
  },
  ...fromPairs(hazardReportPermission),
  EMERGENCYPLAN: {
    routeName: 'EMERGENCYPLAN',
    urbanAreaPermission: 'emergencyPlan:UrbanArea',
    supervisionPermission: 'emergencyPlan:Supervision',
    projectPermission: 'emergencyPlan:Project',
    sectionPermission: 'emergencyPlan:Section',
  },
  // 安全活动-安全教育
  SAFETY_EDUCATION_PAGE: {
    routeName: 'SAFETY_EDUCATION_PAGE',
    urbanAreaPermission: 'system:safeEducation:UrbanArea',
    supervisionPermission: 'system:safeEducation:Supervision',
    projectPermission: 'system:safeEducation:Project',
    sectionPermission: 'system:safeEducation:Section',
  },
  // 数据中台
  ACTIVITY_RECORD: {
    routeName: 'ACTIVITY_RECORD',
    urbanAreaPermission: 'system:onlineCenter:UrbanArea',
    supervisionPermission: 'system:onlineCenter:Supervision',
    projectPermission: 'system:onlineCenter:Project',
    sectionPermission: 'system:onlineCenter:Section',
  },
  // 安全日志
  ROUTINEINSPECTION_MENU: {
    routeName: 'ROUTINEINSPECTION_MENU',
    urbanAreaPermission: 'system:routine:UrbanArea',
    supervisionPermission: 'system:routine:Supervision',
    projectPermission: 'system:routine:Project',
    sectionPermission: 'system:routine:Section',
  },
  // 单元划分
  UNITDIVISION: {
    routeName: 'UNITDIVISION',
    urbanAreaPermission: 'system:unitDivision:UrbanArea',
    supervisionPermission: 'system:unitDivision:Supervision',
    projectPermission: 'system:unitDivision:Project',
    sectionPermission: 'system:unitDivision:Section',
  },
  // 监理日志
  SUPERVISION_LOG_CODE: {
    routeName: 'SUPERVISION_LOG_CODE',
    urbanAreaPermission: 'system:SupervisionLog:UrbanArea',
    supervisionPermission: 'system:SupervisionLog:Supervision',
    projectPermission: 'system:SupervisionLog:Project',
    sectionPermission: 'system:SupervisionLog:Section',
  },
  // 会议系统-会议统计
  MEETING_STATICS: {
    routeName: 'MEETING_STATICS',
    urbanAreaPermission: 'system:meetingStatics:UrbanArea',
    supervisionPermission: 'system:meetingStatics:Supervision',
    projectPermission: 'system:meetingStatics:Project',
    sectionPermission: 'system:meetingStatics:Section',
  },
  // 会议系统-会议通知
  MEETING_NOTICE: {
    routeName: 'MEETING_NOTICE',
    urbanAreaPermission: 'system:meetingNotice:UrbanArea',
    supervisionPermission: 'system:meetingNotice:Supervision',
    projectPermission: 'system:meetingNotice:Project',
    sectionPermission: 'system:meetingNotice:Section',
  },
  // 会议系统-会议记录
  MEETING_RECORD: {
    routeName: 'MEETING_RECORD',
    urbanAreaPermission: 'system:meetingRecord:UrbanArea',
    supervisionPermission: 'system:meetingRecord:Supervision',
    projectPermission: 'system:meetingRecord:Project',
    sectionPermission: 'system:meetingRecord:Section',
  },
  CHECKQUESTION: {
    routeName: 'CHECKQUESTION',
    urbanAreaPermission: 'checkQuestion:UrbanArea',
    supervisionPermission: 'checkQuestion:Supervision',
    projectPermission: 'checkQuestion:Project',
    sectionPermission: 'checkQuestion:Section',
  },
  SYSTEMRULECONFIG: {
    routeName: 'SYSTEMRULECONFIG',
    urbanAreaPermission: 'systemCenter:systemRUleConfig:UrbanArea',
    supervisionPermission: 'systemCenter:systemRUleConfig:Supervision',
    projectPermission: 'systemCenter:systemRUleConfig:Project',
    sectionPermission: 'systemCenter:systemRUleConfig:Section',
  },
  // 安全活动-安全技术交底
  SAFETY_TECHNICAL: {
    routeName: 'SAFETY_TECHNICAL',
    urbanAreaPermission: 'system:safetyTechnical:UrbanArea',
    supervisionPermission: 'system:safetyTechnical:Supervision',
    projectPermission: 'system:safetyTechnical:Project',
    sectionPermission: 'system:safetyTechnical:Section',
  },
  // 安全活动-安全会议
  SAFETY_MEETING: {
    routeName: 'SAFETY_MEETING',
    urbanAreaPermission: 'system:safetyMeeting:UrbanArea',
    supervisionPermission: 'system:safetyMeeting:Supervision',
    projectPermission: 'system:safetyMeeting:Project',
    sectionPermission: 'system:safetyMeeting:Section',
  },
  // 应急演练
  EMERGENCYDRILL: {
    routeName: 'EMERGENCYDRILL',
    urbanAreaPermission: 'system:emergencyDrill:UrbanArea',
    supervisionPermission: 'system:emergencyDrill:Supervision',
    projectPermission: 'system:emergencyDrill:Project',
    sectionPermission: 'system:emergencyDrill:Section',
  },

  // 工作日志
  WORKLOG: {
    routeName: 'WORKLOG',
    urbanAreaPermission: 'systemCenter:workLog:UrbanArea',
    supervisionPermission: 'systemCenter:workLog:Supervision',
    projectPermission: 'systemCenter:workLog:Project',
    sectionPermission: 'systemCenter:workLog:Section',
  },
  // 模板管理-模板配置
  TEMPLATE_CONFIG: {
    routeName: 'TEMPLATE_CONFIG',
    urbanAreaPermission: 'system:templateConfig:UrbanArea',
    supervisionPermission: 'system:templateConfig:Supervision',
    projectPermission: 'system:templateConfig:Project',
    sectionPermission: 'system:templateConfig:Section',
  },

  // 安全经费清单
  SAFETYFUNDLIST: {
    routeName: 'SAFETYFUNDLIST',
    urbanAreaPermission: 'systemCenter:safetyFundList:UrbanArea',
    supervisionPermission: 'systemCenter:safetyFundList:Supervision',
    projectPermission: 'systemCenter:safetyFundList:Project',
    sectionPermission: 'systemCenter:safetyFundLists:Section',
  },
  // 计量清单
  MEASUREMENT_LIST: {
    routeName: 'MEASUREMENT_LIST',
    urbanAreaPermission: 'systemCenter:measurementList:UrbanArea',
    supervisionPermission: 'systemCenter:measurementList:Supervision',
    projectPermission: 'systemCenter:measurementList:Project',
    sectionPermission: 'systemCenter:measurementList:Section',
  },
  // 使用记录
  USAGE_RECORD: {
    routeName: 'USAGE_RECORD',
    urbanAreaPermission: 'systemCenter:usageRecord:UrbanArea',
    supervisionPermission: 'systemCenter:usageRecord:Supervision',
    projectPermission: 'systemCenter:usageRecord:Project',
    sectionPermission: 'systemCenter:usageRecord:Section',
  },
  // 使用计划
  USAGE_PLAN: {
    routeName: 'USAGE_PLAN',
    urbanAreaPermission: 'systemCenter:usagePlan:UrbanArea',
    supervisionPermission: 'systemCenter:usagePlan:Supervision',
    projectPermission: 'systemCenter:usagePlan:Project',
    sectionPermission: 'systemCenter:usagePlan:Section',
  },
  // 费用总汇
  COST_SUMMARY: {
    routeName: 'COST_SUMMARY',
    urbanAreaPermission: 'system:CostSummaryPage:UrbanArea',
    supervisionPermission: 'system:CostSummaryPage:Supervision',
    projectPermission: 'system:CostSummaryPager:Project',
    sectionPermission: 'system:CostSummaryPage:Section',
  },
  // 资料中心
  FILE_CENTER: {
    routeName: 'FILE_CENTER',
    urbanAreaPermission: 'system:fileCenter:UrbanArea',
    supervisionPermission: 'system:fileCenter:Supervision',
    projectPermission: 'system:fileCenter:Project',
    sectionPermission: 'system:fileCenter:Section',
  },
  // 应急资源
  EMRES: {
    routeName: 'EMRES',
    urbanAreaPermission: 'system:EmergencyResources:UrbanArea',
    supervisionPermission: 'system:EmergencyResources:Supervision',
    projectPermission: 'system:EmergencyResources:Project',
    sectionPermission: 'system:EmergencyResources:Section',
  },
  // 安全检测
  SAFETY_INSPECT_PAGE: {
    routeName: 'SAFETY_INSPECT_PAGE',
    urbanAreaPermission: 'system:safetyInspect:UrbanArea',
    supervisionPermission: 'system:safetyInspect:Supervision',
    projectPermission: 'system:safetyInspect:Project',
    sectionPermission: 'system:safetyInspect:Section',
  },
  // 安全检查
  SAFETY_CHECK: {
    routeName: 'SAFETY_CHECK',
    urbanAreaPermission: 'system:safetyCheck:UrbanArea',
    supervisionPermission: 'system:safetyCheck:Supervision',
    projectPermission: 'system:safetyCheck:Project',
    sectionPermission: 'system:safetyCheck:Section',
  },
  // 风险源动态辨识
  RISK_SOURCE: {
    routeName: 'RISK_SOURCE',
    urbanAreaPermission: 'system:riskSource:UrbanArea',
    supervisionPermission: 'system:riskSource:Supervision',
    projectPermission: 'system:riskSource:Project',
    sectionPermission: 'system:riskSource:Section',
  },

  // 工作流程管理
  PROCESS_PAGE: {
    routeName: 'PROCESS_PAGE',
    urbanAreaPermission: 'system:approvalManagement:UrbanArea',
    supervisionPermission: 'system:approvalManagement:Supervision',
    projectPermission: 'system:approvalManagement:Project',
    sectionPermission: 'system:approvalManagement:Section',
  },
  //字段库
  FIELD_LIBRARY: {
    routeName: 'FIELD_LIBRARY',
    urbanAreaPermission: 'system:fieldLibrary:UrbanArea',
    supervisionPermission: 'system:fieldLibrary:Supervision',
    projectPermission: 'system:fieldLibrary:Project',
    sectionPermission: 'system:fieldLibrary:Section',
  },
  //填报配置
  THE_CONFIGURATION: {
    routeName: 'THE_CONFIGURATION',
    urbanAreaPermission: 'system:theConfiguration:UrbanArea',
    supervisionPermission: 'system:theConfiguration:Supervision',
    projectPermission: 'system:theConfiguration:Project',
    sectionPermission: 'system:theConfiguration:Section',
  },
  //统计收集
  STATISTICAL_COLLECTION: {
    routeName: 'STATISTICAL_COLLECTION',
    urbanAreaPermission: 'system:statisticalCollection:UrbanArea',
    supervisionPermission: 'system:statisticalCollection:Supervision',
    projectPermission: 'system:statisticalCollection:Project',
    sectionPermission: 'system:statisticalCollection:Section',
  },
  //分包管理
  SUBCONTRACTINGMANAGEMENTPAGE: {
    routeName: 'SUBCONTRACTINGMANAGEMENTPAGE',
    urbanAreaPermission: 'system:subcontractingManagement:UrbanArea',
    supervisionPermission: 'system:subcontractingManagement:Supervision',
    projectPermission: 'system:subcontractingManagement:Project',
    sectionPermission: 'system:subcontractingManagement:Section',
  },
  //施工计划
  CONSTRUCTIONPLANPAGE: {
    routeName: 'CONSTRUCTIONPLANPAGE',
    urbanAreaPermission: 'system:constructionPlan:UrbanArea',
    supervisionPermission: 'system:constructionPlan:Supervision',
    projectPermission: 'system:constructionPlan:Project',
    sectionPermission: 'system:constructionPlan:Section',
  },
  //数据大屏
  PRODUCTION_SCREEN: {
    routeName: 'PRODUCTION_SCREEN',
    urbanAreaPermission: 'system:productionScreen:UrbanArea',
    supervisionPermission: 'system:productionScreen:Supervision',
    projectPermission: 'system:productionScreen:Project',
    sectionPermission: 'system:productionScreen:Section',
  },
  //视频监控 - 视频监控
  VIDEO_SURVEILLANCE: {
    routeName: 'VIDEO_SURVEILLANCE',
    urbanAreaPermission: 'system:videoSurveillance:UrbanArea',
    supervisionPermission: 'system:videoSurveillance:Supervision',
    projectPermission: 'system:videoSurveillance:Project',
    sectionPermission: 'system:videoSurveillance:Section',
  },
  //视频监控 - 设备管理
  VIDEODEVICE_MANAGEMENT: {
    routeName: 'VIDEODEVICE_MANAGEMENT',
    urbanAreaPermission: 'system:videoDeviceManagement:UrbanArea',
    supervisionPermission: 'system:videoDeviceManagement:Supervision',
    projectPermission: 'system:videoDeviceManagement:Project',
    sectionPermission: 'system:videoDeviceManagement:Section',
  },
  //视频监控 - 异常警报
  EXCEPTIONAL_ALARM: {
    routeName: 'EXCEPTIONAL_ALARM',
    urbanAreaPermission: 'system:exceptionalAlarm:UrbanArea',
    supervisionPermission: 'system:exceptionalAlarm:Supervision',
    projectPermission: 'system:exceptionalAlarm:Project',
    sectionPermission: 'system:exceptionalAlarm:Section',
  },
  // 班前自检
  EQUIPMENTINSPECTIONPAGE: {
    routeName: 'EQUIPMENTINSPECTIONPAGE',
    urbanAreaPermission: 'system:equipmentInspection:UrbanArea',
    supervisionPermission: 'system:equipmentInspection:Supervision',
    projectPermission: 'system:equipmentInspection:Project',
    sectionPermission: 'system:equipmentInspection:Section',
  },
  // 危险作业
  DANGEROUSOPERATIONS_PAGE: {
    routeName: 'DANGEROUSOPERATIONS_PAGE',
    urbanAreaPermission: 'system:dangerousOperations:UrbanArea',
    supervisionPermission: 'system:dangerousOperations:Supervision',
    projectPermission: 'system:dangerousOperations:Project',
    sectionPermission: 'system:dangerousOperations:Section',
  },
  //网格划分
  GRIDDIVIDE: {
    routeName: 'GRIDDIVIDE',
    urbanAreaPermission: 'system:gridDivide:UrbanArea',
    supervisionPermission: 'system:gridDivide:Supervision',
    projectPermission: 'system:gridDivide:Project',
    sectionPermission: 'system:gridDivide:Section',
  },

  //网格查看
  GRIDVIEW: {
    routeName: 'GRIDVIEW',
    urbanAreaPermission: 'system:gridView:all:UrbanArea',
    supervisionPermission: 'system:gridView:all:Supervision',
    projectPermission: 'system:gridView:all:Project',
    sectionPermission: 'system:gridView:all:Section',
  },
  //危险作业配置
  DANGEROUSJOBCONFIG: {
    routeName: 'DANGEROUSJOBCONFIG',
    urbanAreaPermission: 'system:dangerousJobConfig:UrbanArea',
    supervisionPermission: 'system:dangerousJobConfig:Supervision',
    projectPermission: 'system:dangerousJobConfig:Project',
    sectionPermission: 'system:dangerousJobConfig:Section',
  },
  // 在线学习 - 知识竞赛
  EVENT_MANAGEMENT: {
    routeName: 'EVENT_MANAGEMENT',
    urbanAreaPermission: 'system:activity:UrbanArea',
    supervisionPermission: 'system:activity:Supervision',
    projectPermission: 'system:activity:Project',
    sectionPermission: 'system:activity:Section',
  },
  // 在线学习 - 定期考核
  PER_ASS: {
    routeName: 'PER_ASS',
    urbanAreaPermission: 'system:perAss:UrbanArea',
    supervisionPermission: 'system:perAss:Supervision',
    projectPermission: 'system:perAss:Project',
    sectionPermission: 'system:perAss:Section',
  },
  //在线学习 - 培训考核
  TRAININGASSESSMENT: {
    routeName: 'TRAININGASSESSMENT',
    urbanAreaPermission: 'system:trainingAssessment:UrbanArea',
    supervisionPermission: 'system:trainingAssessment:Supervision',
    projectPermission: 'system:trainingAssessment:Project',
    sectionPermission: 'system:trainingAssessment:Section',
  },
  // 提醒事项
  REMINDER_CONFIG: {
    routeName: 'REMINDER_CONFIG',
    urbanAreaPermission: 'system:reminderConfig:UrbanArea',
    supervisionPermission: 'system:reminderConfig:Supervision',
    projectPermission: 'system:reminderConfig:Project',
    sectionPermission: 'system:reminderConfig:Section',
  },
  //平安工地考核
  TRANSFER_ASSESSMENT: {
    routeName: 'TRANSFER_ASSESSMENT',
    urbanAreaPermission: 'system:transferAssessment:UrbanArea',
    supervisionPermission: 'system:transferAssessment:Supervision',
    projectPermission: 'system:transferAssessment:Project',
    sectionPermission: 'system:transferAssessment:Section',
  },
  // 计算书
  CALCULATION: {
    routeName: 'CALCULATION',
    urbanAreaPermission: 'system:calculation:UrbanArea',
    supervisionPermission: 'system:calculation:Supervision',
    projectPermission: 'system:calculation:Project',
    sectionPermission: 'system:calculation:Section',
  },
  // 编码管理
  CODEMANAGEMENT: {
    routeName: 'CODEMANAGEMENT',
    urbanAreaPermission: 'systemCenter:codeManagement:UrbanArea',
    supervisionPermission: 'systemCenter:codeManagement:Supervision',
    projectPermission: 'systemCenter:codeManagement:Project',
    sectionPermission: 'systemCenter:codeManagement:Section',
  },
  // 监理罚款
  JL_FINE: {
    routeName: 'JL_FINE',
    urbanAreaPermission: 'system:jlFine:UrbanArea',
    supervisionPermission: 'system:jlFine:Supervision',
    projectPermission: 'system:jlFine:Project',
    sectionPermission: 'system:jlFine:Section',
  },
  // 奖励明细
  CURRENCYREWARDDETAILS: {
    routeName: 'CURRENCYREWARDDETAILS',
    urbanAreaPermission: 'system:REWARDDETAILS_BUTTON:UrbanArea',
    supervisionPermission: 'system:REWARDDETAILS_BUTTON:Supervision',
    projectPermission: 'system:REWARDDETAILS_BUTTON:Project',
    sectionPermission: 'system:REWARDDETAILS_BUTTON:Section',
  },
  //资金池
  CURRENCYPRIZEPOOL: {
    routeName: 'CURRENCYPRIZEPOOL',
    urbanAreaPermission: 'system:CAPITAL_POOL_BUTTON:UrbanArea',
    supervisionPermission: 'system:CAPITAL_POOL_BUTTON:Supervision',
    projectPermission: 'system:CAPITAL_POOL_BUTTON:Project',
    sectionPermission: 'system:CAPITAL_POOL_BUTTON:Section',
  },
  //规则配置
  CURRENCYRULESSETTINGS: {
    routeName: 'CURRENCYRULESSETTINGS',
    urbanAreaPermission: 'system:RULE_CONFIG_BUTTON:UrbanArea',
    supervisionPermission: 'system:RULE_CONFIG_BUTTON:Supervision',
    projectPermission: 'system:RULE_CONFIG_BUTTON:Project',
    sectionPermission: 'system:RULE_CONFIG_BUTTON:Section',
  },
  // 交易记录
  NEWTRANSACTIONRECORD: {
    routeName: 'NEWTRANSACTIONRECORD',
    urbanAreaPermission: 'system:NewTransactionRecord:UrbanArea',
    supervisionPermission: 'system:NewTransactionRecord:Supervision',
    projectPermission: 'system:NewTransactionRecord:Project',
    sectionPermission: 'system:NewTransactionRecord:Section',
  },
  //专项工作
  SPECIAL_WORK: {
    routeName: 'SPECIAL_WORK',
    urbanAreaPermission: 'system:SPECIAL_WORK_BUTTON:UrbanArea',
    supervisionPermission: 'system:SPECIAL_WORK_BUTTON:Supervision',
    projectPermission: 'system:SPECIAL_WORK_BUTTON:Project',
    sectionPermission: 'system:SPECIAL_WORK_BUTTON:Section',
  },
};
