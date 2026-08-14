import { UserInfo } from '@/data/projectAudit/projectAudit';

export interface ApiResults<T = null> {
  code: number;
  msg: string;
  data: T; // 列表数据
}

export interface IAddParams {
  projectId?: string; // 项目ID
  orgId?: string; // 标段ID
  activityName?: string; // 活动名称
  activityId?: string; //活动ID
}

export interface IQueryParams {
  projectId?: string; // 项目ID
  orgIds?: string[]; // 标段ID
  orgId?: string; // 标段ID
}

export interface GetPlanParams extends IQueryParams {
  activityId: string; //活动ID
}

export interface IActiveTypeParams extends IQueryParams {
  status?: string; // 状态
  init: false; // 是否初始化
}

export type IdInfo = {
  id: string; //id
  projectId: string; //项目id
  projectName: string; //项目名称
  orgId: string; //机构 / 标段id
  orgName: string; //标段名称
  orgCode: string; //标段号
  createTime: number; //创建时间
  updateTime: number; //更新时间
  createBy: UserInfo; //创建人信息
  updateBy: UserInfo; //更新人信息
  latest: string; //是否最新配置0否1是
};

export interface IActiveConfigVo extends IdInfo {
  maintConfigVo: IMaintConfigVo[]; //活动名称
  activityVo: ISpecActivityConfigVo[]; //状态
}

// 专项工作维护配置
export interface IMaintConfigVo extends IdInfo {
  maintType: string; //维护类型0部门,1岗位,2人员
  maintPeople: string; //维护人员
}

// 专项工作活动配置
export interface ISpecActivityConfigVo extends IdInfo {
  activityName: string; //活动名称
  status: string; //开关 / 0关1开
  activityCode: string; //类型配置编号
  parentId: string; //父级id
  children: ISpecActivityConfigVo[]; //子配置
}

export enum MustEnum {
  NON_MUST = '0',
  MUST = '1',
}

export enum ActivityTypeEnum {
  SCHEME_REVIEW = 'SCHEME_REVIEW', //方案审核
  STAGE_CONFIG = 'STAGE_CONFIG', //阶段配置
  STAGE_SUMMARY = 'STAGE_SUMMARY', //阶段小结
  ACTIVITY_SUMMARY = 'ACTIVITY_SUMMARY', //活动总结
}

// 专项工作统计字段配置
export interface IStatConfigVo extends IdInfo {
  children: IStatConfigVo[]; //子配置
  activityConfigName: string; //活动配置名称
  activityConfigId: string; //活动配置id
  statName: string; //统计字段名称
  status: string; //开关 / 0关1开
  type: string; //0单行,1多行,2日期
  must: MustEnum; //0非必填,1必填
  statCode: string; //系统字段编号
  instruction: string; //提示文字
  parentId: string; //父级id
}

export interface IPlanItem extends IQueryParams {
  id: string; //id
  planName: string; //方案名称
  activityId: string; //活动类型配置Id
}

export interface IActiveItem extends IQueryParams {
  id: string; //id
  planId: string; //方案Id
  contentName?: string; //内容名称
  activityCode: string; //类型配置编号
  attachmentNo?: string; //附件编号
  wordNo?: string; //编制文件编号
  startDate?: string; //开始日期
  endDate?: string; //结束日期
  parentId?: string; //父级id
  wordFile?: FileInfo[]; //方案文件信息
  attachmentFile?: FileInfo[]; //附件方案文件信息
}

// 专项工作 方案列表
export interface IPlanListVo extends IdInfo {
  planName: string; //方案名称
  wordNo: string; //方案编号
  attachmentNo: string; //附件编号
  approvalStatus: string; //审批状态
  activityId: string; //活动类型配置Id
  wordFile: FileInfo[]; //方案文件信息
  attachmentFile: FileInfo[]; //附件方案文件信息
  statId: string; //活动类型配置Id
  statConfigVo: IStatConfigVo; //配置信息
  stages: string[]; //阶段名称
  planConfigContentVos: PlanConfigVOS[]; //活动类型配置对应数据
  specPlanStatContentVos: SpecPlanStatContentVo[]; //活动类型配置对应数据
}

export interface PlanConfigVOS extends IdInfo {
  planId: string; //方案id
  contentName: string; //内容名称
  activityCode: string; //类型配置编号
  attachmentNo: string; //附件编号
  wordNo: string; //编制文件编号
  startDate: string; //开始日期
  endDate: string; //结束日期
  parentId: string; //父级id
  wordFile: FileInfo[]; //方案文件信息
  attachmentFile: FileInfo[]; //附件方案文件信息
}

export interface SpecPlanStatContentVo extends IdInfo {
  planId: string; //方案id
  contentName: string; //内容名称
  content: string; //字段内容
  children: SpecPlanStatContentVo[]; //子配置
}

export interface IStatAddConfig extends IQueryParams {
  planId: string; //方案id
  contentName?: string; //字段名称
  content?: string; //字段内容
  parentId?: string; //父级id
}

export interface IActivityAddConfig extends IStatAddConfig {
  activityCode: string; //类型配置编号
  startDate?: string; //开始日期
  endDate?: string; //结束日期
}
