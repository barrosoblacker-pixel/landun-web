// 存在 tab 获取 permission 的页面
export let routeNameWhiteList = [
  'RESPONSIBILITY_SYSTEM', // 管理体系-责任体系
  'MANAGEMENT_SYSTEM', // 管理体系-管理制度
  'SAFETY_EDUCATION_PAGE', // 安全活动-安全教育
  'EMERGENCYPLAN', // 应急管理-应急预案
  'EMERGENCYDRILL', // 应急管理-应急演练
  'EMRES', // 应急管理-应急资源
  'SYSTEMRULECONFIG', // 系统中心-规则配置
  'QUESTION_CONFIG', // 在线学习-规则配置
  // 'RULE_CONFIG', // 隐患内部报告-规则配置
  'CURRENCYRULESSETTINGS', // 蓝盾币管理-规则配置
];
/**
 * tab 取值
 *    优先权限配置字符（getCurTabs 方法获取的 permission）
 *      参考：src/views/ProductionCenter/ResponsibilitySystem/ResponsibilitySystemPage.vue
 *    其次所在组件定义的tab key值
 *      参考：src/views/SystemByCenter/systemRuleConfig/systemRuleConfigPage.vue
 * 路由 取值
 *    route.name
 *
 * type 值说明：
 * CONSTRAINT("CONSTRAINT", "施工")
 * SUPERVISOR("SUPERVISOR", "监理")
 * CONSTRUCT("CONSTRUCT", "建设")
 * REFERTOTHETHIRDPARTY("REFERTOTHETHIRDPARTY", "参见三方")
 * DECONSTRUCTIONISM("DECONSTRUCTIONISM", "建设、施工")
 *
 */

export let permissionTypeMap = {
  projectWorkStandaloneView: 'ALLSECTIONS', // 路由 - 项目平台
  PROJECTWORKVIEW: 'ALLSECTIONS', // 动态路由 - 项目平台
  projectWorkView: 'ALLSECTIONS', // 动态路由 - 项目平台
  PROJECT_WORK_VIEW: 'ALLSECTIONS', // 动态路由 - 项目平台
  managerUserTab_Show: 'REFERTOTHETHIRDPARTY', // tab - 管理体系-责任体系-管理人员花名册
  dutyCheckTab_Show: 'REFERTOTHETHIRDPARTY', // tab - 管理体系-责任体系-责任考核
  CertificateManage_show: 'REFERTOTHETHIRDPARTY', // tab - 管理体系-责任体系-持证管理
  PersonnelChanges_Show: 'REFERTOTHETHIRDPARTY', // tab - 管理体系-责任体系-人员变更
  DepartmentResponsibility_show: 'REFERTOTHETHIRDPARTY', // tab - 管理体系-责任体系-部门责任制
  postResponsibilityShow: 'REFERTOTHETHIRDPARTY', // tab - 管理体系-责任体系-岗位责任制
  workResponsibility_Show: 'CONSTRAINT', // tab - 管理体系-责任体系-工种责任制

  'system:managementSystem:tab': 'ALLSECTIONS', // tab - 管理体系-管理制度-管理制度
  'system:OperatingProcedures:tab': 'CONSTRAINT', // tab - 管理体系-管理制度-操作规程

  SUPERVISIONPLANNINGPAGE: 'SUPERVISOR', // 路由 - 管理体系-监理规划
  SUPERVISIONDETAILSPAGE: 'SUPERVISOR', // 路由 - 管理体系-监理细则
  STAKEHOLDERMANAGEMENTPAGE: 'CONSTRAINT', // 路由 - 管理体系-相关方
  TARGETMANAGEMENTPAGE: 'DECONSTRUCTIONISM', // 路由 - 管理体系-目标管理

  PERSONNELMANAGEMENTPAGE: 'CONSTRAINT', // 路由 - 人机管理-作业人员
  SHIPMAHINERYEQUIPMENTPAGE: 'CONSTRAINT', // 路由 - 人机管理-船机设备
  MMMGMT_LPA: 'CONSTRAINT', // 路由 - 人机管理-劳保用品验收

  SPECIAL_WORK: 'REFERTOTHETHIRDPARTY', // 路由 - 安全活动-专项工作
  eduPlanCheck: 'REFERTOTHETHIRDPARTY', // tab - 安全活动-安全教育-教育培训计划
  trainingRecordCheck: 'REFERTOTHETHIRDPARTY', // tab - 安全活动-安全教育-培训记录
  PreEducationCheck: 'CONSTRAINT', // tab - 安全活动-安全教育-班前教育
  SAFETY_MEETING: 'REFERTOTHETHIRDPARTY', // 路由 - 安全活动-安全会议
  SAFETY_TECHNICAL: 'CONSTRAINT', // 路由 - 安全活动-安全技术交底

  PREPARATIONPLAN: 'CONSTRAINT', // 路由 - 安全技术-危大工程
  CASUALKWH: 'CONSTRAINT', // 路由 - 安全技术-临时用电

  TOTALRISKPAGE: 'CONSTRUCT', // 路由 - 风险管控-总体风险评估
  SPECIALLYRISKPAGE: 'CONSTRAINT', // 路由 - 风险管控-专项风险评估
  RODTUBEPAGE: 'CONSTRUCT', // 路由 - 风险管控-杆管线交底

  HAZARDOU_MANAGEMENT: 'CONSTRAINT', // 路由 - 危化消防-危化品管理
  FIREPREVTECH: 'CONSTRAINT', // 路由 - 危化消防-防火技术方案
  FIREFACILITIES: 'CONSTRAINT', // 路由 - 危化消防-消防设施

  'TabEmergencyPlan:compre': 'CONSTRUCT', // tab - 应急管理-应急预案-综合应急预案
  'TabEmergencyPlan:special': 'CONSTRAINT', // tab - 应急管理-应急预案-专项应急预案
  'TabEmergencyPlan:disposal': 'CONSTRAINT', // tab - 应急管理-应急预案-现场处置方案
  'TabEmergencyPlan:responseCard': 'CONSTRAINT', // tab - 应急管理-应急预案-应急处置卡
  'TabEmergencyPlan:resourceReport': 'CONSTRAINT', // tab - 应急管理-应急预案-应急资源调查报告
  'system:drillPlanTab_Show': 'DECONSTRUCTIONISM', // tab - 应急管理-应急演练-演练计划
  'system:drillPartyTab_Show': 'DECONSTRUCTIONISM', // tab - 应急管理-应急演练-演练方案
  'system:drillRecordTab_Show': 'DECONSTRUCTIONISM', // tab - 应急管理-应急演练-演练记录
  'system:emergencyCrew': 'DECONSTRUCTIONISM', // tab - 应急管理-应急资源-应急人员
  'system:emergencyEquipment': 'DECONSTRUCTIONISM', // tab - 应急管理-应急资源-应急装备
  RISK_SOURCE: 'CONSTRAINT', //  路由 - 风险源动态辨识

  MEASUREMENT_LIST: 'CONSTRUCT', // 路由 - 安全经费-计量清单
  USAGE_PLAN: 'CONSTRAINT', // 路由 - 安全经费-使用计划
  USAGE_RECORD: 'CONSTRAINT', // 路由 - 安全经费-使用记录
  COST_SUMMARY: 'CONSTRAINT', // 路由 - 安全经费-费用汇总

  ROUTINEINSPECTION_MENU: 'CONSTRAINT', // 路由 - 检查评价-安全日志
  CHECKQUESTION: 'REFERTOTHETHIRDPARTY', // 路由 - 检查评价-检查问题
  SUPERVISION_LOG_CODE: 'SUPERVISOR', // 路由 - 检查评价-监理日志

  BIDSECTIONGROUP: 'CONSTRAINT', // 路由 - 系统中心-施工队伍/班组
  GRIDMANGER: 'CONSTRAINT', // 路由 - 系统中心-网格管理
  // GRIDMANAGEMENT: 'GRIDMANAGEMENT', // 路由 - 网格管理
  SAFETYFUNDLIST: 'CONSTRUCT', // 路由 - 系统中心-安全经费清单
  fundingTabs: 'CONSTRAINT', // tab - 系统中心-规则配置-经费审核配置
  UNITDIVISION: 'CONSTRAINT', // 路由 -  系统中心-单元划分

  SAFETY_INSPECT_PAGE: 'CONSTRAINT', // 路由 - 安全检测

  MEETING_NOTICE: 'REFERTOTHETHIRDPARTY', // 路由 - 会议系统-会议通知
  MEETING_RECORD: 'REFERTOTHETHIRDPARTY', // 路由 - 会议系统-会议记录

  EXAMINATION_BY_LETTER: 'DECONSTRUCTIONISM', // 路由 - 在线论证

  EVENT_MANAGEMENT: 'REFERTOTHETHIRDPARTY', // 路由 - 在线学习-活动管理
  questionConfigShow: 'REFERTOTHETHIRDPARTY', // tab - 在线学习-规则配置-答题规则设置
  questionBankMaintenance: 'REFERTOTHETHIRDPARTY', // tab - 在线学习-规则配置-题库维护人员

  CAPITAL_POOL: 'REFERTOTHETHIRDPARTY', // 路由 - 隐患内部报告-资金池
  REPORT_REVIEW: 'REFERTOTHETHIRDPARTY', // 路由 - 隐患内部报告-举报审核
  REWARDS: 'REFERTOTHETHIRDPARTY', // 路由 - 隐患内部报告-奖励发放
  PROBLEM: 'REFERTOTHETHIRDPARTY', // 路由 - 隐患内部报告-问题下发
  ReportSuggestion: 'REFERTOTHETHIRDPARTY', // tab - 隐患内部报告-规则配置-举报/建议设置
  RewardIndex: 'REFERTOTHETHIRDPARTY', // tab - 隐患内部报告-规则配置-奖励设置
  HazardAudit: 'REFERTOTHETHIRDPARTY', // tab - 隐患内部报告-规则配置-审核规则
  CONSTRUCTIONPLANPAGE: 'CONSTRAINT', // 路由 - 施工计划
  EQUIPMENTINSPECTIONPAGE: 'CONSTRAINT', // 路由 - 班前自检 //只要施工标段
  DANGEROUSOPERATIONS_PAGE: 'CONSTRAINT', // 路由 - 危险作业 //只要施工标段
  DANGEROUSJOBCONFIG: 'CONSTRUCT', // 路由 - 危险作业 //只要建设
  TRANSFER_ASSESSMENT: 'REFERTOTHETHIRDPARTY', // 路由 - 平安工地考核 //只要参见三方
  JL_FINE: 'SUPERVISOR', // 路由 - 监理罚款 //只要监理机构
};
