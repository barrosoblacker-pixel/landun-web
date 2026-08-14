export const TABLE_MODE_CODES = [
  /**
   * 生产中心
   */
  'RESP_DEPT_TABLE', //部门职责
  'RESP_POST_TABLE', //岗位职责
  'RESP_WORK_TABLE', //工种责任制
  'RESP_MANAGER_TABLE', //管理人员花名册
  'RESP_CERT_TABLE', //持证管理
  'RESP_CHANGE_TABLE', //人员变更
  'RESP_CHECK_TABLE', //责任考核
  'JL_FINE_TABLE', //监理罚款
  'MGT_SYSTEM_TABLE', //管理制度
  'MGT_PROC_TABLE', //操规程
  'SUP_PLAN_TABLE', //监理规划
  'SUP_BRIEF_TABLE', //监理规划交底
  'SUP_RULE_TABLE', //监理细则
  'RULE_BRIEF_TABLE', //监理细则交底
  'STAKEHOLDER_TABLE', //相关方
  'TARGET_TABLE', //目标管理
  'PERSONNEL_TABLE', //作业人员
  'EQUIPMENT_TABLE', //船机设备
  'LPA_STAT_TABLE', //劳保用品统计
  'EDU_PLAN_CHECK_TABLE', //教育培训计划
  'TRAINING_RECORD_CHECK_TABLE', //培训记录
  'SAFE_MEET_TABLE', //安全会议
  'SAFETY_BRIEF_TABLE', //安全技术交底
  'CONST_DESIGN_TABLE', //施工组织
  'BSC_PLAN_TABLE', //危大工程清单
  'SPEC_CONST_TABLE', //专项施工方案
  'BSC_ACCEPT_TABLE', //检测/验收记录
  'SUBDIV_BRIEF_TABLE', //分部分项工程交底
  'TMP_PWR_PLAN_TABLE', //临时用电组织设计
  'LIGHT_TEST_TABLE', //防雷检测报告
  'TMP_PWR_CHK_TABLE', //临时用电验收
  'GROUND_TEST_TABLE', //接地电阻检测
  'INSUL_TEST_TABLE', //绝缘电阻检测
  'ELEC_PATROL_TABLE', //电工巡查记录
  'TOTALRISK_TABLE', //总体风险评估
  'SPECIAL_RISK_TABLE', //专项风险评估
  'RODTUBE_TABLE', //杆管线交底
  'RISK_LIB_TABLE', //风险辨识库
  'RISK_DYNAMIC_TABLE', //动态辨识
  'RISK_MAJOR_TABLE', //较大以上风险上报
  'HAZARD_FILE_TABLE', //危化品管理-附件
  'FIREPREVTECH_TABLE', //防火技术方案
  'FIRE_FAC_TABLE', //消防设施-消防设施管理
  'EMG_COMP_TABLE', //综合应急预案
  'EMG_SPEC_TABLE', //专项应急预案
  'EMG_DISP_TABLE', //现场处置方案
  'EMG_CARD_TABLE', //应急处置卡
  'EMG_RES_RPT_TABLE', //应急资源调查报告
  'DRILL_PLAN_TABLE', //应急演练-演练计划
  'DRILL_SCHEME_TABLE', //应急演练-演练方案
  'DRILL_RECORD_TABLE', //应急演练-演练记录
  'EMG_CREW_TABLE', //应急资源-应急人员
  'EMG_EQUIP_TABLE', //应急资源-应急装备
  'USAGE_PLAN_TABLE', //使用计划
  'FUND_SIGN_TABLE', //使用记录-现场签认
  'FUND_RECORD_TABLE', //使用记录-使用记录
  'CHECK_NOTICE_TABLE', //通知通报-检查通知
  'CHECK_RECORD_TABLE', //通知通报-检查记录
  'CHECK_CIRC_TABLE', //通知通报-检查通报
  'SGTRANSFER_ASSESSMENT_TABLE', //施工考核
  'JLTRANSFER_ASSESSMENT_TABLE', //监理考核
  'JSTRANSFER_ASSESSMENT_TABLE', //建设考核
  'SAFETY_LOG_TABLE', //安全日志
  'QUES_BANK_TABLE', //问题库
  'QUES_RECTIFY_TABLE', //整改中的问题
  'QUES_REVIEW_TABLE', //待复查问题
  'QUES_DONE_TABLE', //已整改问题
  'SUP_LOG_TABLE', //监理日志
  /**
   *危险作业
   */
  'DANGEROUS_JOB_TABLE', //危险作业
  /**
   *分包管理
   */
  'SUBCONTRACTING_TABLE', //分包管理
  /**
   * 在线论证
   */
  'EXAMINATION_BY_LETTER_TABLE', //在线论证
  /**
   *班前自检
   */
  'EQUIPMENT_INSPECTION_TABLE', //班前自检
  /**
   *汽车吊计算
   */
  'CAR_TYPE_MODEL_TABLE', //汽车吊计算-设备型号库 待对接
  'CALCULATION_TABLE', //汽车吊计算-计算书 待对接
  /**
   * 系统中心
   */
  'IDENTITYCHECKS_TABLE', //身份审核
  'DANGEROUSJOBCONFIG_TABLE', //危险作业配置
  'BEFOREUSERMANAGEMENT_TABLE', //用户管理
  'WORKLOG_TABLE', //工作日志
  'PROJECTDYNAMICS_TABLE', //项目动态
  'BIDSECTIONGROUP_TABLE', //施工队伍/班组
  'HOMEWORKTYPE_TABLE', //作业工种
  'EQUIPMENTYPE_TABLE', //设备类型
  'SAFETYFUNDLIST_FATHER_TABLE', //安全经费清单父级
  'SAFETYFUNDLIST_SUBSET_TABLE', //安全经费清单子级
  /**
   * 统计报表
   */
  'STAT_FIELD_LIBRARY_TABLE', // 字段库
  'STAT_REPORT_CONFIG_TABLE', // 填报配置
  'STAT_COLLECTION_TABLE', // 统计收集
  /**
   * 会议系统
   */
  'MEETING_NOTICE_TABLE', // 会议通知
  'MEETING_RECORD_TABLE', // 会议记录
  /**
   * 档案管理
   */
  'PERSONNELDATABASE_TABLE', //人员库
  'DEVICE_LIBRARY_PAGE_TABLE', //设备库
  /**
   * 在线学习
   */
  'DATA_CONFIG_TABLE', //自主学习-资料配置
  'STUDY_STATISTICS_TABLE', //自主学习-学习统计
  'ONLINE_QUIZ_TABLE', //在线练习
  'TRAININGASSESSMENT_TABLE', //培训考核
  'PER_ASS_TABLE', //定期考核
  'EVENT_MANAGEMENT_TABLE', //知识竞赛
  /**
   * 隐患内部报告
   */
  'REPORT_REVIEW_TABLE', //奖励审核
  'REWARDS_TABLE', //奖励发放
  'PROBLEM_TABLE', //问题下发
  'HAZARD_LIST_TABLE', //隐患清单
  /**
   * 蓝盾币管理
   */
  'CURRENCYPRIZEPOOL_TABLE', //资金池
  'CURRENCYREWARDDETAILS_TABLE', //奖励明细
  'NEWTRANSACTIONRECORD_TABLE', //交易记录
  /**
   * 视频监控
   */
  'VIDEODEVICE_MANAGEMENT_TABLE', //设备管理
];
