import type { Answer } from './questionTypes';
import { QuestionBankTypeEnum } from '@/enums/global';
import type { answerQuestionListItem, QuestionListAnswerItem } from './eventManagementType';
import { request } from '@/utils/request';
// 活动状态枚举
export enum ActivityStatus {
  TO_BEGIN = '待开始',
  IN_PROGRESS = '进行中',
  DRAFT = '草稿',
  ENDED = '已结束',
  EVENT_CANCELLATION = '已取消',
  RELEASE = '发布',
}

export const ActivityStatusSelect = {
  DRAFT: '草稿',
  TO_BEGIN: '待开始',
  IN_PROGRESS: '进行中',
  ENDED: '已结束',
  EVENT_CANCELLATION: '已取消',
};
// 与 ActivityStatusSelect 基本相同 只是少了 TO_BEGIN
export const PerAssActivityStatusSelect = {
  DRAFT: '草稿',
  IN_PROGRESS: '进行中',
  ENDED: '已结束',
  EVENT_CANCELLATION: '已取消',
};

export const ActivityStatusEnum: Record<string, toTagsType> = {
  DRAFT: { type: 'waiting', label: '草稿' },
  TO_BEGIN: { type: 'warning', label: '待开始' },
  IN_PROGRESS: { type: 'primary', label: '进行中' },
  ENDED: { type: 'success', label: '已结束' },
  EVENT_CANCELLATION: { type: 'danger', label: '已取消' },
  RELEASE: { type: 'success', label: '发布' },
};

// 答题记录实例
export interface AnswerRecord {
  accuracy: number;
  avatar: string;
  correctNum: number;
  createBy: string;
  createByName: string;
  createTime: string;
  deptId: string;
  duration: string;
  endTime: string;
  errorRate: number;
  errorsNumber: number;
  id: string;
  groupId?: string;
  identityId: string;
  judgeNum: number;
  judgeSorce: string;
  maxDuration: string;
  maxTimeout: string;
  multipleNum: string;
  multipleSorce: string;
  nickName: string;
  practiceType: string;
  projectId: string;
  projectName: string;
  projectSection: string;
  quantityAnswers: string;
  questionNum: number;
  questions: string;
  rankingAnswerQuantity: string;
  repeat: string;
  resourceNum: string;
  resourceSorce: string;
  result: number;
  sectionId: string;
  singleNum: number;
  singleSorce: number;
  solve: string;
  sorce: number;
  startTime: string;
  updateTime: string;
  userId: string;
  userName: string;
}

// 获取活动列表接口params
export interface SearchFormVo {
  type?: string;
  activeState?: string;
  eventInterval?: string;
  registrationInterval?: string;
  pageQuery?: { pageNumber?: number; pageSize?: number };
  sortName?: string; // 排序字段
  direction?: string; // 排序方式
  orgIds?: string[]; // 组织id数组
}

export interface ActivityListVo {
  id?: string; // 主键id
  remark?: string; // 活动介绍
  deptId?: string; // 标段id
  activityName?: string; // 活动名称
  activities?: string; // 活动介绍
  activeState?: keyof typeof ActivityStatus; // 活动状态
  eventStartTime?: string; // 活动开始时间
  eventEndTime?: string; // 活动结束时间
  orgId?: string; // 标段id
  projectId?: string; // 项目id
  createBy?: string; // 创建人id
  createByName?: string; // 创建人姓名
  createTime?: string; // 创建时间
  updateTime?: string; // 更新时间
  activityChanges?: string; // 活动变更记录
  activityFlow?: string; // 活动流程记录
  registrationTime?: string; // 报名开始时间
  registrationDeadline?: string; //报名截止时间

  competitionType?: string; // 竞赛类型 0项目竞赛/1行业监管竞赛
  organizer?: string; // 承办单位
  coOrganizer?: string; // 协办单位
}
// 获取活动列表接口
export const getActivityListApi = async (params: SearchFormVo) => {
  const { data } = await request<ApiResult<ActivityListVo, 'rows'>>({
    url: `/system/ActivityEventManagement/queryTypList`,
    method: 'post',
    data: params,
  });
  return data;
};

export interface ActivityCardFormVo {
  id?: string; // 主键id
  remark?: string; // 活动介绍
  deptId?: string; // 标段id
  activityName?: string; // 活动名称
  activities?: string; // 活动介绍
  orgId?: string; // 标段id
  projectId?: string; // 项目id
  activeState?: keyof typeof ActivityStatus; // 活动状态
  ids?: string[]; // 选择的标段id数组
  unitName?: string; // 单位名称
  registrationData?: string[]; //报名时间
  eventTime?: string[]; // 考试时间
  registrationTime?: string; // 报名开始时间
  registrationDeadline?: string; //报名截止时间
  activityFlow?: string; // 活动流程记录
  activityChanges?: string;
  createBy?: string;
  createByName?: string;
  createTime?: string;

  updateTime?: string;
  canRegister?: boolean; // 是否可以报名
  answeringQuestions?: boolean; // 是否答题
  numberAnswers?: string; // 答题数量
  answerRecord?: number; // 答题记录
  exceed?: boolean; // 是否未到活动期间内
  answerTime?: boolean; // 是否超出答题时间

  competitionType?: string; // 竞赛类型 0项目竞赛/1行业监管竞赛
  organizer?: string; // 承办单位
  coOrganizer?: string; // 协办单位

  eventStartTime?: string; // 知识竞赛-活动开始时间 定期考核-考核开始时间
  eventEndTime?: string; // 知识竞赛活动结束时间 定期考核-考核结束时间

  eventStartTimeDay?: string; // 考核开始时间-日
  eventStartTimes?: string; // 考核开始时间-时分
  eventEndTimeDay?: string; // 考核结束时间-日
  eventEndTimes?: string; // 考核结束时间-时分
  timing?: boolean; // 自动创建定期考核
  state?: string;
}

// 培训考核
export interface TrainingActivityItem {
  id?: string;
  name?: string;
  dateStart?: string;
  dateEnd?: string;
  state?: string;
  createBy?: {
    name?: string;
    orgId?: string;
    [key: string]: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  };
  [key: string]: any; // eslint-disable-line @typescript-eslint/no-explicit-any
}

// 添加/修改/变更活动接口params
export interface ActivityVo {
  id?: string; // 主键id
  remark?: string; // 活动介绍
  deptId?: string; // 标段id
  activityName?: string; // 活动名称
  activities?: string; // 活动介绍
  eventStartTime?: string; // 活动开始时间
  eventEndTime?: string; // 活动结束时间
  activityFlow?: string; // 活动流程记录
  orgId?: string; // 标段id
  projectId?: string; // 项目id
  activeState?: keyof typeof ActivityStatus; // 活动状态
  ids?: string[]; // 选择的标段id数组
  unitName?: string; // 主办单位 原-单位名称
  registrationTime?: string; //报名时间
  registrationDeadline?: string; //报名截止时间

  competitionType?: string; // 竞赛类型 0项目竞赛/1行业监管竞赛
  organizer?: string; // 承办单位
  coOrganizer?: string; // 协办单位

  timing?: boolean; // 自动创建定期考核
}

// 添加活动接口
export const addActivityApi = (params: ActivityVo) => {
  return request<null>({
    url: `/system/ActivityEventManagement/addActivityManagement`,
    method: 'post',
    data: params,
  });
};

// 修改活动接口
export const updateActivityApi = (params: ActivityVo) => {
  return request({
    url: `/system/ActivityEventManagement/putActivityManagement`,
    method: 'put',
    data: params,
  });
};

// 删除活动接口params
export interface DeleteFormVo {
  ids?: string[];
}
// 删除活动接口
export const deleteActivityApi = (params: DeleteFormVo) => {
  return request({
    url: `/system/ActivityEventManagement/deleteActivityManagement/${params.ids}`,
    method: 'delete',
  });
};

// 获取活动详情接口
export const getActivityDetailApi = async (id: string) => {
  const { data } = await request<ApiResult<ActivityVo>>({
    url: `/system/ActivityEventManagement/detailsActivityManagement/${id}`,
    method: 'get',
  });
  return data;
};

// 获取活动配置接口
export const getActivityConfigDetailApi = async (id: string) => {
  const { data } = await request<ApiResult<ActivityConfigVo>>({
    url: `/system/ActivityEventManagement/managementActivityQu/${id}`,
    method: 'get',
  });
  return data;
};

// 添加活动配置接口
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const addActivityApiConfig = async (params: any) => {
  const { data } = await request<ApiResult<ActivityConfigVo>>({
    url: `/system/ActivityEventManagement/activity-config/publish`,
    method: 'post',
    data: params,
  });

  return data;
};

export interface ActivityApplicationScopeVo {
  json?: { name: string; orgId: string }[];
  scopeOrgId?: string[];
  activityManagementId?: string;
}

// 活动配置实例
export interface ActivityConfigVo {
  sysActivityApplicationScope: ActivityApplicationScopeVo;
  sysActivityManagementVo: ActivityVo;
  sysActivityRuleConfigurationVo: ActivityRuleConfigVo;
  sysActivityTopicManVoList: ActivityQuestionVo[];
  sysActivitySignUpVoList: ActivityPeopleVo[];
  projectAverageScoreList: projectAverageScoreVo[];
  regionNameAverageScoreList: regionNameAverageScoreVo[];
  soActivityScoreAllocations: ScoreAllocationSortItem[];
  maxSort: number;
  soCompetitionConfigurations: { type: string; bankId: string; projectId: string; orgId: string }[]; // 题库配置 (原 TODO: ScoreAllocationSortItem[])
}

export interface regionNameAverageScoreVo {
  regionName: string; // 省市区名称
  unitName: string; // 单位名称
  name: string; // 姓名
  avgScore: number; // 平均分
}

export interface projectAverageScoreVo {
  proName: string; // 项目名称
  unitName: string; // 单位名称
  name: string; // 姓名
  avgScore: number; // 平均分
}

export interface ActivityPeopleVo {
  activityManagementId: string;
  activityName: string;
  answeringQuestionStatus: boolean;
  createBy: string;
  createByName: string;
  createTime: string;
  departmentName: string;
  deptId: string;
  deptName: string;
  duration: string;
  endTime: string;
  id: string;
  identityId: string;
  ip: null;
  ipName: string;
  nickName: string;
  orgId: string;
  phonenumber: string;
  postName: string;
  proId: string;
  proName: string;
  registrationTime: string;
  remark: string;
  score: number;
  startTime: string;
  supervisionId: string;
  updateTime: string;
}

// 活动配置试题实例
export interface ActivityQuestionVo {
  activityManagementId?: string;
  createBy?: string;
  createByName?: string;
  createTime?: string;
  id?: string;
  questionsName?: string;
  updateTime?: string;
}

// 活动配置基础数据
export interface ActivityFormVo {
  activeState?: keyof typeof ActivityStatus; // 活动状态
  activities?: string;
  activityChanges?: string;
  activityFlow?: string;
  activityName?: string;
  createBy?: string;
  createByName?: string;
  createTime?: string;
  deptId?: string;
  eventEndTime?: string;
  eventStartTime?: string;
  id?: string;
  orgId?: string;
  projectId?: string;
  remark?: string;
  unitName?: string;
  updateTime?: string;
  canRegister?: boolean; // 是否可以报名
  answeringQuestions?: boolean; // 是否答题
  numberAnswers?: string; // 答题数量
  answerRecord?: number; // 答题记录
  exceed?: boolean; // 是否未到活动期间内
  answerTime?: boolean; // 是否超出答题时间
}

// 规则配置form实例
export interface ActivityRuleConfigVo {
  answeringTime?: string; // 答题时间
  multipleChoiceQuestionsMissed?: string | number; // 多选题漏选
  multipleChoiceQuestionIncorrect?: string; // 多选题错选
  setDuration?: string; // 超出设置时长
  maxOutTime?: string; // 最大答题时间
  numberAnswers?: string; // 答题数量
  scoreValue?: string; // 分值
  moneyNum?: Number; //奖励蓝盾币
  moneyType?: true | false; //奖励是否开启
  indeterminate?: string; // 不定项选择题
}

// 应用列表
export interface ApplicationVo {
  proName: keyof typeof ActivityTypeEnum;
  sysOrgVOList: ApplicationBidVo[];
  sysProjectVOList: ApplicationBidVo[];
  sysSupervisionVOList: ApplicationBidVo[];
}

// 应用列表项目
export interface ApplicationProjectVo {
  deptId?: string;
  parentId?: string;
  projectId?: string;
  projectName?: string;
  projectTypeId?: string;
  projectTypeName?: string;
  nodeType?: string;
  children?: ApplicationBidVo[];
}

export interface ApplicationBidVo {
  attachments?: string;
  audited?: boolean;
  certification?: string;
  childOrgIds?: string;
  climate?: string;
  code?: string;
  cost?: string;
  endDate?: string;
  hydrological?: string;
  id?: string;
  intro?: string;
  lat?: number;
  lng?: number;
  location?: string;
  logoFileId?: string;
  mileage?: string;
  mileageSegment?: string;
  name?: string;
  orgApplication?: string;
  price?: string;
  projectGeneralize?: string;
  projectId?: string;
  remark?: string;
  safetyManage?: string;
  signDate?: string;
  startDate?: string;
  topography?: string;
  type?: string;
  children?: ApplicationBidVo[];
}

export interface ApplicationBackVo {
  proName: 'ALL_PROJECTS';
  sysOrgVOList: ApplicationBidVo[];
  sysProjectVOList: ApplicationBidVo[];
  sysSupervisionVOList: ApplicationBidVo[];
}

export const getApplicationList = async (params: Record<string, unknown>) => {
  const { data } = await request<ApiResult<ApplicationVo[]>>({
    url: `/system/ActivityEventManagement/activity/orgVoList`,
    method: 'post',
    data: params,
  });
  return data;
};

// 题目配置实例
export interface QuestionVo {
  id?: string;
  storeType?: string;
  dataType?: string;
  fileName?: string;
  parentFileId?: string;
  questionType?: string;
  questionState?: string;
  describetion?: string;
  questionFile?: { fileName: string; fileUrl: string; ossId: string }[];
  sysActivityStudyQuestionBos: answerQuestionListItem[];
  score?: number;
  // answer?: Answer[] | QuestionListVo[];
  answer?: QuestionListAnswerItem[];
  activityAnswerDetailsId?: string;
  projectId?: string;
  sectionId?: string;
  userId?: string;
  identityId?: string;
  deptId?: string;
  recordNo?: string;
  url?: string;
  parse?: string;
  activityTopicId?: string;
  fileFlag?: boolean;
  activeState?: keyof typeof ActivityStatus; // 活动状态
  fileList?: string[]; // 默认头像id
  sysFiles?: FileInfo[]; // 附件信息
  parseFileIds?: string[]; // 答案解析图片id
  parseFiles?: FileInfo[]; // 答案解析图片信息
}

// 获取题目列表实例
export interface QuestionListVo {
  /**
   * 主键
   */
  id?: string;

  /**
   * 题干主键
   */
  activityTopicId?: string;

  /**
   * 单选 /多选 /判断 /图/视频
   */
  questionType?: string;

  /**
   * 题干(问题描述)
   */
  describetion?: string;

  /**
   * 资源路径
   */
  url?: string;

  /**
   * 分值
   */
  score?: number;

  /**
   * 题选和正确答案
   */
  answer?: Answer[] | QuestionListVo[];

  /**
   * 试题解析
   */
  parse?: string;

  /**
   * 附件ID
   */
  urlId?: string;

  /**
   * 创建人id
   */
  createBy?: string;

  /**
   * 创建人
   */
  createByName?: string;

  /**
   * 创建时间
   */
  createTime?: Date;

  /**
   * 更新时间
   */
  updateTime?: Date;
  key?: string;
}

// 获取题目列表
export const getQuestionApi = async ({ activityTopicId, ...other }: { activityTopicId?: string; pageNumber: number; pageSize: number }) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await request<ApiResult<any>>({
    url: `/system/ActivityEventManagement/activity/activityQuestionList`,
    method: 'post',
    data: { activityTopicId: activityTopicId ?? '', pageQuery: { ...other } },
  });
  return data;
};
// 新增题目接口
export const addQuestionApi = async (params: QuestionVo) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/ActivityEventManagement/activity/addActivityQuestion`,
    method: 'post',
    data: params,
  });
  return data;
};
// 更新题目接口
export const updateQuestionApi = async (params: QuestionVo) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/ActivityEventManagement/activity/editActivityQuestion`,
    method: 'put',
    data: params,
  });
  return data;
};
// 删除题目接口
export const deleteQuestionApi = async (ids: string[]) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/ActivityEventManagement/activity/removeActivityQuestion/${ids}`,
    method: 'delete',
  });
  return data;
};

// 获取案例题目详情接口
export const delQuestionCaseDetailApi = async (ids: string[]) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/ActivityEventManagement/activity/deleteStudyQuestionByIds/${ids}`,
    method: 'delete',
  });
  return data;
};
// 获取题目详情接口
export const getQuestionDetailApi = async (ids: string) => {
  const { data } = await request<ApiResult<QuestionVo>>({
    url: `/system/ActivityEventManagement/activity/activityQuestion/${ids}`,
    method: 'get',
  });
  return data;
};

// 获取案例题目详情接口
export const getQuestionCaseDetailApi = async (ids: string) => {
  const { data } = await request<ApiResult<QuestionVo>>({
    url: `/system/ActivityEventManagement/activity/activityStudyQuestion/${ids}`,
    method: 'get',
  });
  return data;
};

export interface addQuestionTemplateParams {
  activityManagementId: string;
  questionsName: string;
}
// 新增试题模板
export const addQuestionTemplateApi = (params: addQuestionTemplateParams) => {
  return request<null>({
    url: `/system/ActivityEventManagement/activity/insertByStudyTopic`,
    method: 'post',
    data: params,
  });
};

// 修改试题模板
export const updateQuestionTemplateApi = (params: { id: string; questionsName: string }) => {
  return request<null>({
    url: `/system/ActivityEventManagement/activity/updateTop`,
    method: 'put',
    data: params,
  });
};

export interface delQuestionTemplateParams {
  activityManagementId: string;
  ids: string[];
}
// 删除试题模板
export const delQuestionTemplateApi = (params: delQuestionTemplateParams) => {
  return request<null>({
    url: `/system/ActivityEventManagement/activity/deleteStudyTopicByIds/${params.ids}`,
    method: 'Delete',
    data: params,
  });
};

export interface QuestionBankVo {
  children: QuestionBankVo[];
  fileName: string;
  id: string;
  identityId: string;
  projectId: string;
  questionState: string;
  parentFileId: number;
  parse: string;
  questionType: string;
  remarkFlag: true;
  score: string;
  scoreCopy: string;
  sectionId: string;
  storeType: keyof typeof QuestionBankTypeEnum;
  trueName: string;
  updateTime: string;
  url: string;
  urlId: string;
  userId: string;
  disabled: boolean;
}

// 查询题库数据
export const getQuestionBankApi = async (params: { queryType: '2'; orgId?: string | number; projectId?: string | number }) => {
  const { data } = await request<ApiResult<QuestionBankVo[]>>({
    url: `/system/soQuestion/directory`,
    method: 'post',
    data: params,
  });
  return data;
};

// 活动题库文件夹集合 替代 getQuestionBankApi
export const questionBankQueryActivityList = async (params: {
  type?: boolean | null;
  fileName?: string | null;
  projectId?: string | number;
  orgId?: string | number;
  accountId?: string;
  supervisionId?: string | null;
}) => {
  const { data } = await request<ApiResult<QuestionBankVo[]>>({
    url: `/study/online/questionBank/queryActivityList`,
    method: 'post',
    data: params,
  });
  return data;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getListQuestionApi = async (query?: any) => {
  const { data } = await request<ApiResult<QuestionListVo, 'rows'>>({
    url: '/system/soQuestion/page',
    method: 'post',
    data: query,
  });
  return data;
};

// 查询题库文件夹下的题目 替代 getListQuestionApi
export const questionsQueryPages = async (params: {
  bankId?: string;
  description?: string | null;
  types?: string[] | null;
  pageNumber?: number;
  pageSize?: number;
}) => {
  const { data } = await request<ApiResult<QuestionListVo, 'rows'>>({
    url: `/study/online/questions/queryPages`,
    method: 'post',
    data: params,
  });
  return data;
};

// 获取题库题目详情接口 改为调用 src/data/onlineLearningApi/questionMangerApi.js 中的 detailQuestionApi 接口地址
export const getQuestionBankDetailApi = async (params: { id: string }) => {
  const { data } = await request<ApiResult<QuestionVo>>({
    // url: `/system/soQuestion/info`,
    url: `/study/online/questions/getDetail`,
    method: 'get',
    params,
  });
  return data;
};

// 获取题库题目详情接口
export const getQuestionByBankApi = (params: { ids: string[]; activityTopicId: string }) => {
  return request({
    url: `/system/ActivityEventManagement/activity/addMultipleChoiceQuestion`,
    method: 'post',
    data: params,
  });
};

// 导入试题模板接口
export const importQuestionTemplateApi = (data: FormData) => {
  return request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: `/system/ActivityEventManagement/activity/importData`,
    method: 'post',
    data,
  });
};

// 获取参加活动人员
export const getActivityPeopleApi = async (params: {
  orgIds: string[] | undefined;
  activityManagementId: string;
  pageNumber: number;
  pageSize: number;
  isMyself?: boolean;
  identityName?: string | null;
}) => {
  const { data } = await request<ApiResult<ActivityPeopleVo, 'rows'>>({
    url: `/system/ActivityEventManagement/queryPageActivitySignUpList`,
    method: 'post',
    data: params,
  });
  return data;
};

// 新增答题用户报名
export const insertActivitySignUp = (params: { orgId: string; identityId: string; identityName: string; activityManagementId: string }) => {
  return request({
    url: `/system/ActivityEventManagement/insertActivitySignUp`,
    method: 'post',
    data: params,
  });
};

// 取消用户报名
export const cancelActivitySignUp = (params: { ids: string[] }) => {
  return request({
    url: `/system/ActivityEventManagement/cancelActivitySignUp`,
    method: 'post',
    data: params,
  });
};

// 禁止人员答题 / 成绩是否有效
export const putActivityPeopleStateApi = (params: { answeringQuestionStatus?: boolean; scoreValid?: string; ids: string[] }) => {
  return request({
    url: `/system/ActivityEventManagement/updateActivitySignUp`,
    method: 'post',
    data: params,
  });
};

// 获取人员答题详情
export const getActivityPeopleStateApi = (id: string) => {
  return request({
    url: `/system/activitySignUp/${id}`,
    method: 'get',
  });
};

// 我的活动列表接口
export const getMyActivityListApi = async (type?: string) => {
  const { data } = await request<ApiResult<ActivityCardFormVo[]>>({
    url: `/system/ActivityEventManagement/activity/myActivity/${type}`,
    method: 'get',
  });
  return data;
};

// 活动报名接口
export const signUpActivityApi = (params: { activityManagementId: string }) => {
  return request({
    url: `/system/ActivityEventManagement/insertActivitySignUp`,
    method: 'post',
    data: params,
  });
};

// 活动答题---获取题目结果实例
export interface QuestionTopVo {
  endTime?: string;
  maxDuration?: number;
  maxTimeout?: number;
  startTime?: string;
  sysActivityQuestionVosList?: QuestionTopItemVo[];
  regularlyActivityQuestionVosList?: QuestionTopItemVo[];
  sysActivityRuleConfigurationVo?: {
    activityManagementId?: string;
    answeringTime?: number;
    createBy?: string;
    createByName?: string;
    createTime?: string;
    id: string;
    maxOutTime?: number;
    multipleChoiceQuestionIncorrect?: string;
    multipleChoiceQuestionsMissed?: string;
    numberAnswers?: string;
    scoreValue?: string;
    sectionId?: string;
    setDuration?: string;
    updateTime?: string;
    userId?: string;
  };
  sysActivityTopicManVo?: {
    activityManagementId?: string;
    createBy?: string;
    createByName?: string;
    createTime?: string;
    id?: string;
    questionsName?: string;
    updateTime?: string;
  };
}

// 活动答题---题目实例
export interface QuestionTopItemVo {
  activityTopicId?: string;
  answer?: AnswerVo[];
  createBy?: string;
  createByName?: string;
  isRight?: boolean;
  createTime?: string;
  describetion?: string;
  id?: string;
  parse?: string;
  questionType?: string;
  questions?: string;
  score?: number;
  updateTime?: string;
  url?: string;
  urlId?: string;
}

// 活动答题---选项及答案实例
export interface AnswerVo {
  content?: string;
  correct?: boolean;
  number?: string;
  selected?: boolean;
}

// 活动答题---开始答题
export const questionTopAnswer = async (activityManagementId: string) => {
  const { data } = await request<ApiResult<QuestionTopVo>>({
    url: `/system/ActivityEventManagement/activity/questionTop/${activityManagementId}`,
    method: 'get',
  });
  return data;
};

// 活动答题---提交答案
export const questionTopSubmit = (params: unknown) => {
  return request<ApiResult<unknown>>({
    url: `/system/ActivityEventManagement/activity/answerSubmission`,
    method: 'post',
    data: params,
  });
};

// 活动答题---提交答案（定期考核）
export const regularlySubmission = (params: unknown) => {
  return request<ApiResult<unknown>>({
    url: `/system/ActivityEventManagement/activity/regularlySubmission`,
    method: 'post',
    data: params,
  });
};

// 活动答题---答题详情列表实例
export interface QuestionTopDetailVo {
  solve: number; // 答题数量
  totalScore: number; // 总分
  duration: number; // 耗时：秒数
  correctNum: number; //  正确数
  answerIncorrectly: number; //  答错
  result: number; // 得分
  id: string;
  startTime?: string; // 开始时间
  endTime?: string; // 结束时间
  money?: number; //奖励蓝盾币
  configuration?: true | false; //当前考核是否开启蓝盾币
}
// 活动答题---查看答题详情list
export const questionTopDetailList = async ({
  pageNumber,
  pageSize,
  ...other
}: {
  activityManagementId: string;
  identityId: string;
  pageNumber: number;
  pageSize: number;
}) => {
  const { data } = await request<ApiResult<QuestionTopDetailVo, 'rows'>>({
    url: `/system/ActivityEventManagement/queryActivityAnswerDetailsPageList/list`,
    method: 'post',
    data: { soActivityAnswerDetailsBo: { ...other }, pageQuery: { pageNumber, pageSize } },
  });
  return data;
};

export interface ActivityAnswerDetailVo {
  activityManagementId?: string;
  answerIncorrectly?: number;
  correctNum?: number;
  createBy?: string;
  createByName?: string;
  createTime?: string;
  describetion?: string;
  duration?: string;
  id?: string;
  identityId?: string;
  parse?: string;
  questionState?: string;
  questionType?: string;
  result?: number;
  solve?: number;
  sysActivityQuestionVos?: QuestionTopItemVo[];
  soQuestionVos?: QuestionTopItemVo[];
  totalScore?: number;
  updateTime?: string;
  url?: string;
  startTime?: string;
  endTime?: string;
  distributionStatus?: number; // 0未发 1已发
  money?: number; // 奖励蓝盾币
  errorNum?: number; // 错误数
  transactionNumber?: string; // 交易编号
  assessmentNumber?: string; // 考核编号/练习编号
  configuration?: boolean; // 蓝盾币配置是否开启
}

// 获取答题详情
export const questionTopDetail = async (id: string) => {
  const { data } = await request<ApiResult<ActivityAnswerDetailVo>>({
    url: `/system/ActivityEventManagement/activityAnswerDetails/${id}`,
    method: 'get',
  });
  return data;
};
// 获取答题详情 - 定期考核
export const regularlyDetailsInfo = async (id: string) => {
  const { data } = await request<ApiResult<ActivityAnswerDetailVo>>({
    url: `/system/ActivityEventManagement/regularlyDetailsInfo/${id}`,
    method: 'get',
  });
  return data;
};
//查询自由学习答题详情
export const getStudyPersonalAnswerDetailApi = async (id: string) => {
  const { data } = await request<ApiResult<ActivityAnswerDetailVo>>({
    url: `/learning/config/getLearningCourseDetailsInfo/${id}`,
    method: 'get',
  });
  return data;
};

export enum RankType {
  CONSTRUCT = 'CONSTRUCT', // 建设
  SUPERVISOR = 'SUPERVISOR', // 监理
  CONSTRUCTION = 'CONSTRUCTION', // 施工
  SELF = 'SELF', // 自个儿
}

// 获取成绩排名
export const getRankingListApi = async ({
  pageNumber,
  pageSize,
  ...other
}: {
  pageNumber: number;
  pageSize: number;
  activityManagement: keyof typeof RankType;
  id: string;
}) => {
  const { data } = await request<ApiResult<ActivityPeopleVo, 'rows'>>({
    url: `/system/ActivityEventManagement/activity/projectAverageScoreRanking`,
    method: 'post',
    data: { pageQuery: { pageNumber, pageSize }, ...other },
  });
  return data;
};

export enum SwitchRecordType {
  CUT_OUT = '切出后台',
  CUT_IN = '切入后台',
}

export interface ActivitySwitchBackendLogVo {
  activityManagementId: string;
  createBy: string;
  createByName: string;
  createTime: string;
  cutIn: keyof typeof SwitchRecordType;
  deptId: string;
  id: string;
  identyId: string;
  orgId: string;
  proId: string;
  remark: string;
  updateTime: string;
}

// 获取切换后台详情列表
export const getRecordListApi = async (id: string) => {
  const { data } = await request<ApiResult<ActivitySwitchBackendLogVo[]>>({
    url: `/system/ActivityEventManagement/getInfoApplicant/${id}`,
    method: 'get',
  });
  return data;
};
export enum ActivityTypeEnum {
  ALL_PROJECTS = '全部项目', // 全部项目
  INDUSTRY_REGULATORY_AGENCIES = '行业监管单位', // 行业监管单位
}

export enum ActivityApplicationEnum {
  ALL_PROJECTS = 'sysProjectVOList', // 全部项目
  INDUSTRY_REGULATORY_AGENCIES = 'sysSupervisionVOList', // 行业监管单位
}

export const competitionTypeEum: { [key: string]: string } = {
  '0': 'ALL_PROJECTS', // 全部项目
  '1': 'INDUSTRY_REGULATORY_AGENCIES', // 行业监管单位
};
// 获取待评审列表
export const getCaseReviewedListApi = async (id: string, identityId: string) => {
  const { data } = await request<ApiResult<QuestionVo[]>>({
    url: `/system/ActivityEventManagement/activityAnswerDetailsInfo/${id}/${identityId}`,
    method: 'get',
  });
  return data;
};

export const submitCaseReviewedListApi = async (params: {
  activityManagementId?: string;
  identityId?: string;
  questionScoreList?: { remarkScore?: string | number; id: string }[];
}) => {
  const { data } = await request<ApiResult<QuestionVo[]>>({
    url: `/system/ActivityEventManagement/updateSoActivityStudyRemark`,
    method: 'put',
    data: { ...params },
  });
  return data;
};

// 知识竞赛-分值配置 sortType 单项类型（入参与接口返回一致）
// 定期考核 增加 numberQuestions 题量-题目数量
export interface ScoreAllocationSortItem {
  activityTopicId?: string;
  activityManagementId?: string;
  questionScore?: string;
  questionType?: string;
  score?: string | number;
  quantity?: string | number;
  numberQuestions?: string | number;
}
// 知识竞赛-分值配置 通过题目筛选（根据选择的竞赛试题 获取题型配置信息）
export const scoreAllocationApi = async (params: {
  activityTopicId: string;
  sortType: ScoreAllocationSortItem[];
}): Promise<ScoreAllocationSortItem[]> => {
  const { data } = await request<ApiResult<ScoreAllocationSortItem[]>>({
    url: `/system/ActivityEventManagement/scoreAllocation`,
    method: 'post',
    data: params,
  });
  return data.data;
};

// 定期考核-添加活动配置接口
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const addCompetitionConfigApi = async (params: any) => {
  const { data } = await request<ApiResult<ActivityConfigVo>>({
    url: `/system/ActivityEventManagement/competition-config/publish`,
    method: 'post',
    data: params,
  });

  return data;
};

// 定期考核-获取答题详情
export const competitionActivityQuApi = async (id: string) => {
  const { data } = await request<ApiResult<ActivityConfigVo>>({
    url: `/system/ActivityEventManagement/competitionActivityQu/${id}`,
    method: 'get',
  });
  return data;
};

// 定期考核-根据对应身份去返回对应的岗位和作业工种
export const positionOrWorkTypeApi = async (params: { orgIds: string[]; activityManagementId?: string }) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/ActivityEventManagement/activity/positionOrWorkType`,
    method: 'post',
    data: params,
  });
  return data;
};

// 答案纠错
export const answerCorrectionApi = async (params: unknown) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/ActivityEventManagement/activity/answerCorrection`,
    method: 'PUT',
    data: params,
  });
  return data;
};

//增加用户答题次数

export const increaseAnswerCountApi = async (params: unknown) => {
  const { data } = await request({
    url: `/system/ActivityEventManagement/increaseAnswerCount`,
    method: 'POST',
    data: params,
  });
  return data;
};

//自主学习的从题库选择
export const getimportPublicQuestionApi = async (params: { questionIds: string[]; courseId: string }) => {
  const { data } = await request({
    url: `/learning/config/importPublicQuestion`,
    method: 'POST',
    data: params,
  });
  return data;
};
