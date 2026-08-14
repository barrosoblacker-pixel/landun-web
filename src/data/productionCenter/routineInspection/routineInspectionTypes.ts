export interface RoutineInspectionVO {
  /**
   * 日常巡查id
   */
  id: string;

  /**
   * 标段id
   */
  orgId: string;

  /**
   * 巡查名称
   */
  routineName: string;

  /**
   * 巡查日期
   */
  routineDate: string;

  /**
   * 检查区域
   */
  inspectionArea: string;

  /**
   * 检查区域名称
   */
  inspectionAreaName: string;

  /**
   * 区域管控责任人
   */
  regionalController: string;

  /**
   * 检查人
   */
  inspector: string;

  /**
   * 巡查内容
   */
  routineContent: string;

  /**
   * 巡查内容勾选项
   */
  inspectionContentCodes?: string[] | string;

  /**
   * 检查待整改问题
   */
  problemNumber: string;

  /**
   * 备注
   */
  remark: string;

  /**
   * 工作内容
   */
  workContent: string;
}

export interface RoutineInspectionForm {
  createBy?: string;
  createByName?: string;
  createTime?: string;
  deptId?: string;
  id?: string;
  inspector?: Array<string>;
  problemNumber?: null;
  routineContent?: string;
  inspectionContentCodes?: string[] | string;
  routineDate?: string;
  routineName?: string;
  updateTime?: string;
  weatherCondition?: string;
  inspectionArea?: Array<string>;
  checkContent?: string;
  regionalController?: Array<string>;
  inspectionAreaName?: Array<string>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sysDangerousCheckVos?: Array<any>;
  workContent?: string;
}

export interface RoutineInspectionQuery {
  /**
   * 巡查日期
   */
  routineDate?: string;

  /**
   * 检查人
   */
  inspector?: string;
}
export interface UserList {
  userId?: string;
  nickName?: string;
}

export interface QueryParams {
  pageNumber: number;
  pageSize: number;
  deptId?: string;
  routineDate?: string;
  inspector?: Array<string>;
}

export interface InitDataForm {
  /**
   * 危大工程
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sysDangerousCheckVos?: Array<any>;

  /**
   * 在场数量 * 总数
   */
  totalnumberAttendees?: string;

  /**
   * 在场数量 * 进出数量
   */
  onSiteEntryExit?: string;

  /**
   * 在场数量 * 出场输了
   */
  onSiteAppearance?: string;

  /**
   * 在场数量 * 设备总数
   */
  totalNumberDevices?: string;

  /**
   * 在场数量 * 设备总数进出数量
   */
  numberDevicesOut?: string;

  /**
   * 在场数量 * 出场设备
   */
  equipmentAppearance?: string;

  /**
   * 教育培训 * 今日组织
   */
  todayOrganization?: string;

  /**
   * 在场数量 * 共计参加
   */
  totalParticipation?: string;

  /**
   * 分部分项工程分级交底 * 今日组织
   */
  discloseTodayOrganization?: string;

  /**
   * 分部分项工程分级交底 * 一级交底
   */
  firstlevelDisclosure?: string;

  /**
   * 分部分项工程分级交底 * 二级交底
   */
  secondaryDisclosure?: string;

  /**
   * 分部分项工程分级交底 * 三级交底
   */
  thirdleveldisclosure?: string;

  /**
   * 分部分项工程分级交底 * 分别包含
   */
  eachincludes?: string;

  /**
   * 工种交底 * 今日组织
   */
  typeWorkTodayOrganization?: string;

  /**
   * 工种交底 * 涉及
   */
  involve?: string;

  /**
   * 在线评审 * 今日组织
   */
  reviewTodayOrganization?: string;

  /**
   * 在线评审 * 评审
   */
  onlineReview?: string;

  /**
   * 风险源动态辨识 * 风险源条数
   */
  numberRiskSources?: string;
  /**
   * 风险源动态辨识 * 重大安全风险条数
   */
  majorSecurityRisks?: string;
  /**
   * 风险源动态辨识 * 涉及网格区域
   */
  gridArea?: string;
  /**
   * 风险源动态辨识 * 较大安全风险条数
   */
  significantRisk?: string;

  /**
   * 风险源动态辨识 * 一般安全风险条数
   */
  significantAverageRisk?: string;
  /**
   * 风险源动态辨识 * 低安全风险条数
   */
  significantLowRisk?: string;
  /**
   * 风险源动态辨识 * 网格区域条数
   */
  numberGridAreas?: string;
  /**
   * 网格作业内容
   */
  sysRoutineHomeworks?: Array<GridWorkInfo>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sysGeneralQueries1?: Array<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sysGeneralQueries2?: Array<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sysGeneralQueries3?: Array<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sysGeneralQueries4?: Array<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sysGeneralQueries5?: Array<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sysGeneralQueries6?: Array<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sysGeneralQueries7?: Array<any>;
  constructionPlan?: string;
  constructionPlanName?: string;
  constructionPlanLe?: string;
}

export interface GridWorkInfo {
  inspectionArea?: Array<string>;
  homeworkContent?: string;
}

export interface DangerousPrijectItem {
  constructionSchemeName?: string;
  category?: string;
  status?: string | boolean;
}

export interface bidEnum {
  value?: string;
  label?: string;
  bidSectionId?: string;
}

export interface userListEnum {
  value?: string;
  label?: string;
  userId?: string;
}

export interface DailyPatrolDetail {
  deptId?: string;
  inspectionDate?: string;
  inspectionArea?: string;
  problemType?: string;
  dangerBasis?: string;
  inspector?: string;
  problemDescription?: string;
  isHiddenDanger?: string;
  problemCategory?: string;
  correctiveType?: string;
  correctiveDeadline?: string;
  correctiveDept?: string;
  correctivePerson?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  correctivePhoto?: any;
  correctiveDeptName?: string;
  correctivePersonName?: string;
  deptName?: string;
  moduleFileId?: string;
  inspectionAreaName?: string;
}
