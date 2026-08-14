import { UploadItem } from '@/components/biz/FileUpload/composable';
import { UserInfo } from '@/data/selectionAudit/selectionAudit';

// 奖励对象接口
export interface PdAwardGrantVo {
  id?: string; // 主键id
  transactionNumber?: string; // 交易编号
  reportId?: string; // 关联问题编号
  reportNum?: string; // 问题编号
  receivingAccount?: number; // 收款账户
  paymentAccount?: number; // 付款账户
  paymentAccountName?: string; // 付款账户名称
  receivingAccountNum?: string; // 收款账户号
  paymentAccountNum?: string; // 付款账户号
  shouldAward?: number; // 应发奖励蓝盾币数
  receivingAccountName?: string; // 收款账户名称
  actualAward?: number; // 实发奖励蓝盾币数
  execute?: '0' | '1'; // 已执行 0否 1是
  distributionPersonnelName?: string; // 发放人员名称
  distributionPersonnelTime?: string; // 发放时间
  remark?: string; // 说明
  fileId?: string[]; // 文件集合
  distributionPersonnelId?: string; // 发放人员编号
  projectId?: string; // 项目id
  orgId?: string; // 标段id
  userId?: string; // 账户id
  identityId?: string; // 身份id
}

export interface PeopleGroup {
  bidSectionId: string;
  deptId: string;
  bidSectionName: string;
  bitSectionType: string;
}

// 隐患报告的数据结构
export interface HiddenReport {
  id?: string; // 主键id
  projectId?: string; // 项目id
  projectName?: string; // 项目名称
  orgId?: string; // 机构/标段id
  orgName?: string; // 标段名称
  orgCode?: string; // 标段号
  createBy?: UserInfo; // 创建人信息
  updateBy?: UserInfo; // 更新人信息
  number?: string; // 序号
  num?: string; // 问题编号
  open?: string; // 报告方式
  pdAuditConfigId?: string; // 审核配置id
  name?: string; // 姓名
  phoneNumber?: string; // 手机号
  type?: 'HIDDEN_PROBLEM' | 'SUGGESTION' | 'PROBLEM_COMPLAINT'; // 问题类型
  typeCopy?: string; // 问题类型副本
  pdCategoryId?: string; // 类别id
  pdCategoryName?: string; // 类别名称
  pdTypeId?: string; // 类型id
  pdTypeName?: string; // 类型名称
  pdInventoryId?: string; // 隐患清单id
  pdInventoryName?: string; // 隐患清单名称
  pileRegion?: string; // 网格
  createTime?: number; // 创建时间
  description?: string; // 描述
  basis?: string; // 依据
  identityId?: string; // 身份id
  userId?: string; // 账号id
  fileData?: FileInfo[]; // 举报文件附件
  auditedStatus?: 'UNDER_REVIEW' | 'ALREADY_PASSED' | 'NOT_PASS'; // 审核状态
  auditedStatusCopy?: string; // 审核状态副本
  auditedTime?: string; // 审核时间
  award?: string; // 是否发放 0否 1是
  awardTime?: string; // 奖励发放时间
  updateTime?: number; // 更新时间
  currentLevel?: number; // 当前审核阶段
  permission?: boolean; // 当前节点是否包含当前用户
  isAudit?: boolean; // 当前节点是否审核过
  way?: string; // 多人审核方式，1会签 2或签
  pdAuditVos?: Array<object>; // 审批数据
  pdAuditFlowVos?: Array<object>; // 审批流程
  pdAwardGrantVo?: PdAwardGrantVo; // 奖励对象
  recordNo?: string; // 档案编号
}

export interface FundStatistics {
  allCount?: string; // 池内当前总资金
  project?: string; // 项目当前总资金/项目累计充值
  section?: string; // 标段当前总资金/标段累计充值
  person?: string; // 用户当前总资金
  putIn?: string; // 累计充值
  used?: string; // 累计使用/累计提现
  rest?: string; // 剩余
  charge?: string; // 累计手续费
}

export interface OrgAccountOverview extends FundStatistics {
  onlineStudy?: string | number; // 在线学习支出
  rewardHiddenDanger?: string | number; // 隐患内部报告支出
  expendPercent?: {
    rewardHiddenDangerPercent?: string | number; // 隐患内部报告支出占比
    onlineStudyPercent?: string | number; // 在线学习支出占比
  };
}

export interface OrgAccountInfo extends UserAccountRecharge {
  accountOverview?: OrgAccountOverview;
  orgName?: string;
  orgCode?: string;
  projectName?: string;
  personName?: string;
  userId?: string;
  usefulBalance?: string | number;
}

export type TransactionRecord = {
  createTime: string;
  amount: string;
  type: string;
  id: string;
  income: string;
};

export interface ReportReviewListVo {
  /**
   * 主键id
   */
  id?: string;

  /**
   * 项目id
   */
  projectId?: string;

  /**
   * 单位（标段）id
   */
  orgId?: string;

  /**
   * 审核配置id
   */
  pdAuditConfigId?: string;

  /**
   * 问题编号
   */
  num?: string;

  /**
   * 问题类型 1隐患问题 2合理化建议 3投诉
   */
  type?: string;

  /**
   * 实名 0否 1是
   */
  open?: string;

  /**
   * 类别id
   */
  pdCategoryId?: string;

  /**
   * 类型id
   */
  pdTypeId?: string;

  /**
   *  隐患清单id
   */
  pdInventoryId?: string;

  /**
   * 网格
   */
  pileRegion?: string;

  /**
   * 描述
   */
  description?: string;

  /**
   * 依据
   */
  basis?: string;

  name?: string;

  orgCode?: string; // 标段号

  identityId?: string;

  userId?: string;

  phoneNumber?: string;

  /**
   * 举报文件附件
   */
  fileId?: string;

  fileData?: string[];

  /**
   * 审核状态
   */
  auditedStatus?: string;

  /**
   * 是否发放 0否 1是
   */
  award?: string;

  /**
   * 奖励发放时间
   */
  awardTime?: string;

  /**
   * deptId
   */
  deptId?: string;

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
  createTime?: string;

  /**
   * 更新时间
   */
  updateTime?: string;
  /**
   * 当前审核阶段
   */
  currentLevel?: number;

  /**
   * 当前节点是否包含当前用户
   */
  permission?: boolean;

  /**
   *  当前节点----当前身份是否审核过
   */
  isAudit?: boolean;

  /**
   * 多人审核方式，1会签 2或签
   */
  way?: string;
}

export interface ReportReviewFormVo {
  /**
   * 主键id
   */
  id?: string;

  /**
   * 项目id
   */
  projectId?: string;

  /**
   * 单位（标段）id
   */
  orgId?: string;

  /**
   * 单位编码
   */
  orgCode?: string;
  /**
   * 审核配置id
   */
  pdAuditConfigId?: string;

  /**
   * 问题编号
   */
  num?: string;

  /**
   * 问题类型 1隐患问题 2合理化建议 3投诉
   */
  type?: string;

  /**
   * 实名 0否 1是
   */
  open?: string;

  /**
   * 类别id
   */
  pdCategoryId?: string;

  /**
   * 类别name
   */
  pdCategoryName?: string;
  /**
   * 类型id
   */
  pdTypeId?: string;

  /**
   * 类型Name
   */
  pdTypeName?: string;
  /**
   *  隐患清单id
   */
  pdInventoryId?: string;

  /**
   * 网格
   */
  pileRegion?: string;

  /**
   * 描述
   */
  description?: string;

  /**
   * 照片
   */
  fileDate?: string[];

  /**
   * 依据
   */
  basis?: string;

  /**
   * 整改建议
   */
  rectificationSuggestions?: string;

  name?: string;

  identityId?: string;

  userId?: string;

  phoneNumber?: string;

  /**
   * 举报文件附件
   */
  fileId?: string;

  fileData?: UploadList[];

  /**
   * 审核状态
   */
  auditedStatus?: string;

  /**
   * 是否发放 0否 1是
   */
  award?: string;

  /**
   * 奖励发放时间
   */
  awardTime?: string;

  /**
   * deptId
   */
  deptId?: string;

  /**
   * 标段名称
   */
  orgName?: string;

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
  createTime?: string;

  /**
   * 更新时间
   */
  updateTime?: string;

  /**
   * 审核节点详情
   */
  pdAuditVos?: Record<number, ConfigUserInfo[]>;

  pdAuditFlowVos?: Record<number, ConfigUserInfo[]>;
}

export interface ReportReviewSearchVo {
  /**
   * 主键id
   */
  id?: string;

  /**
   * 项目id
   */
  projectId?: string;

  /**
   * 单位（标段）id
   */
  orgId?: string;

  /**
   * 审核配置id
   */
  pdAuditConfigId?: string;

  /**
   * 问题编号
   */
  num?: string;

  /**
   * 问题类型 1隐患问题 2合理化建议 3投诉
   */
  type?: string;

  /**
   * 实名 0否 1是
   */
  open?: string;

  /**
   * 类别id
   */
  pdCategoryId?: string;

  /**
   * 类型id
   */
  pdTypeId?: string;

  /**
   *  隐患清单id
   */
  pdInventoryId?: string;

  /**
   * 网格
   */
  pileRegion?: string;

  /**
   * 描述
   */
  description?: string;

  /**
   * 依据
   */
  basis?: string;

  name?: string;

  identityId?: string;

  userId?: string;

  phoneNumber?: string;

  /**
   * 举报文件附件
   */
  fileId?: string;

  fileData?: string[];

  /**
   * 审核状态
   */
  auditedStatus?: string;

  /**
   * 是否发放 0否 1是
   */
  award?: string;

  /**
   * 奖励发放时间
   */
  awardTime?: string;

  /**
   * deptId
   */
  deptId?: string;

  /**
   * 标段名称
   */
  deptName?: string;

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
  createTime?: string;

  /**
   * 更新时间
   */
  updateTime?: string;
}

export interface auditForm {
  /**
   * 项目id
   */
  projectId?: string;

  /**
   * 单位（标段）id
   */
  orgId?: string;

  /**
   * 举报id
   */
  reportId?: string;

  /**
   * 用户身份id
   */
  identityId?: string;

  /**
   * 层级
   */
  level?: number;

  /**
   * 通过 0否 1是
   */
  pass?: string;

  /**
   * 不通过原因
   */
  reason?: string;

  /**
   * 审核文件附件
   */
  fileId?: UploadItem[];

  /**
   * deptId
   */
  deptId?: string;

  pdAuditStatusEnum?: string;

  /**
   *  审核配置id
   */
  auditConfigId?: string;

  /**
   *  签署方式1会签 2或签
   */
  way?: string;
}

export interface auditFormParams {
  /**
   * 项目id
   */
  projectId?: string;

  /**
   * 单位（标段）id
   */
  orgId?: string;

  /**
   * 举报id
   */
  reportId?: string;

  /**
   * 用户身份id
   */
  identityId?: string;

  /**
   * 层级
   */
  level?: number;

  /**
   * 通过 0否 1是
   */
  pass?: string;

  /**
   * 不通过原因
   */
  reason?: string;

  /**
   * 审核文件附件
   */
  fileId?: string[];

  /**
   * deptId
   */
  deptId?: string;

  pdAuditStatusEnum?: string;

  /**
   *  审核配置id
   */
  auditConfigId?: string;

  /**
   *  签署方式1会签 2或签
   */
  way?: string;
}

export interface AuditConfig {
  id?: string; //主键id
  projectId?: string; //项目id
  orgId?: string; //单位id
  deptId?: string; //单位id
  tenantId?: string; //租户编号
  delFlag?: string; //删除状态（0未删除，2已删除）
  createBy?: string; //创建者
  createTime?: string; //创建时间
  updateBy?: string; //更新者
  updateTime?: string; //修改时间
  name?: string; //名称
  categoryId?: string; //类别id
  typeId?: string; //类型id
  way?: string; //多人审核方式，1会签 2或签
  type?: string; //类型，1一般隐患审核 2投诉审核 3合理化建议审核
  useTime?: string; //启用时间
  used?: string; //已启用 0否 1是
  creator?: string; //创建人
  categoryName?: string; //类别名称
  typeName?: string; //类别名称
  currentLevel: string; // 当前进程
  steps: Record<string, ConfigUserInfo[]>;
}

export interface ConfigUserInfo {
  level: number;
  sort: number;
  createBy?: UserInfo;
  identityId?: string;
  userName?: string;
  orgName?: string;
  deptName?: string;
  postName?: string;
  auditTime?: string;
  pass?: string;
  fileId?: string[];
  fileData?: FileInfo[];
  id?: string;
  orgId?: string;
  projectId?: string;
  reason?: string;
  reportId?: string;
  createTime?: string;
  way?: string;
  img?: FileInfo[];
  departmentName?: string;
}

export interface ReportVO {
  projectName: string;
  sectionName: string;
  id: string | number; // 报告ID
  projectId: string | number | null;
  orgId: string | number | null;
  orgName: string | null;
  pdAuditConfigId: number;
  pdCategoryId: number;
  pdCategoryName: string | null;
  pdInventoryId: string;
  pdInventoryName: string | null;
  pdTypeId: string;
  pdTypeName: string | null;
  phoneNumber: string;
  pileRegion: string;
  type: string;
  updateTime: string | null;
  userId: number;
  auditedStatus: string;
  award: string;
  awardTime: string | null;
  basis: string;
  createBy: string | null;
  createByName: string | null;
  createTime: string | null;
  deptId: number;
  description: string;
  fileData: string[];
  fileId: number[];
  name: string;
  num: string;
  open: string;
}

export interface TransactionRecordVO {
  projectName?: string;
  sectionName?: string;
  award?: string;
  awardTime?: string;
  expendAccountName?: string;
  incomeAccountName?: string;
  createByName?: string;
  createDept?: string | number;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  id?: string | number;
  projectId?: string | number;
  orgId?: string | number;
  num?: number; //交易编号
  questionNum?: string; //问题编号
  amount?: string;
  income?: string;
  charge?: string;
  expendAccount?: string | number;
  incomeAccount?: string | number;
  expendBalance?: string;
  incomeBalance?: string;
  type?: string;
  way?: string;
  deptId?: string | number;
  status?: string;
  remark?: string;
  orderByColumn?: string;
  isAsc?: string;
  report?: ReportVO | null;
  resultCoin?: string;
  expendAccountNum?: string; //付款账户
  incomeAccountNum?: string; //收款账户
  shouldAward?: string; //应发蓝盾币
  actualAward?: string; // 实发蓝盾币
  distributionPersonnelTime?: string; // 奖励发放时间
}

export interface AwardDistributionRecord {
  actualAward: string | number | null; // 实际奖励金额或数量
  createBy: string | null; // 创建者ID
  createByName: string | null; // 创建者名称
  createTime: string | Date | null; // 创建时间
  deptId: string | number | null; // 部门ID
  distributionPersonnelId: string | number | null; // 分配人员ID
  distributionPersonnelName: string | null; // 分配人员名称
  distributionPersonnelTime: string | Date | null; // 分配人员时间
  execute: boolean | null; // 奖励发放状态
  fileId: string | number | null; // 文件ID
  files: never[] | null; // 文件数组
  id: number; // 唯一标识符
  identityId: string | number | null; // 身份ID
  orgId: string | number | null; // 组织ID
  paymentAccount: string | null; // 支付账户
  pdReportVo: never | null; // 可能是一个对象或者具体的某种报告值对象
  projectId: string | number | null; // 项目ID
  receivingAccount: string | null; // 接收账户
  remark: string | null; // 备注
  reportId: string | number | null; // 报告ID
  shouldAward: string | number | null; // 应奖励金额或数量
  transactionNumber: string; // 交易编号
  updateTime: string | Date | null; // 更新时间
  userId: string | number | null; // 用户ID
}

export interface UserAccountRecharge extends BaseEntity {
  id?: string; // 主键id
  projectId?: number; // 项目id
  orgId?: number; // 单位（标段）id
  num?: string | number; // 交易编号
  questionNum?: string; // 问题编号
  amount?: string; // 支付金额
  income?: string; // 到账金额
  charge?: string; // 服务费用
  expendAccount?: number; // 支出账号
  incomeAccount?: string; // 收入账户
  expendBalance?: string; // 支出账号余额
  incomeBalance?: string; // 收入账户余额
  type?: string; // 类型 1充值 2划转 3提现 4奖励发放
  way?: string; // 方式 1微信 2支付宝 3银行卡
  deptId?: number; // 部门id
  status?: string; // 0-等待中 1-交易成功 2-交易失败
  remark?: string; // 说明
  balance: string | number; //账户余额
}

export interface DataDetails {
  recordTime?: string[]; // 时间记录数组，可选
  reward?: string[]; // 奖励数组，可选
  payIn?: string[]; // 支付收入数组，可选
  payOut?: string[]; // 支出数组，可选
  trans?: string[]; // 交易数组，可选
}

export interface HazardListVo {
  // 主键id
  id?: string;
  // 项目id
  projectId?: string;
  //单位（标段）id
  orgId?: string;
  //隐患类别id
  pdCategoryId?: string;
  //隐患类别name
  pdCategoryName?: string;
  // 隐患类型id,逗号拼接
  pdTypeId?: string;
  // 隐患类型name,逗号拼接
  pdTypeName?: string;
  //问题类别
  problemCategory?: string;
  //描述
  description?: string;
  //依据
  basis?: string;
  //deptId
  deptId?: string;
  //删除标志（0代表存在 2代表删除）
  delFlag?: string;
  createBy?: UserInfo; // 创建人
  updateBy?: UserInfo; // 更新人
  createTime?: string; // 创建时间
  updateTime?: string; // 更新时间
}

export interface HazardParamsVo {
  /**
   * 主键id
   */
  id?: string;

  /**
   * 项目id
   */
  projectId: string | number;

  /**
   * 单位（标段）id
   */
  orgId: string | number;

  /**
   * 类别id
   */
  pdCategoryId?: string;

  /**
   * 类型id,逗号拼接
   */
  pdTypeId?: string;

  /**
   * 问题类别
   */
  problemCategory?: string;

  /**
   * 描述
   */
  description?: string;

  /**
   * 依据
   */
  basis?: string;

  /**
   * deptId
   */
  deptId: string | number;

  /**
   * createByName
   */
  createByName?: string;

  /**
   * createTime
   */
  createTime?: string;
}

export interface HazardSearchFormVo {
  /**
   *隐患类型id
   */
  category?: string;

  /**
   * 隐患类别id,逗号拼接
   */
  // pdTypeId?: string[];
  type?: string;

  /**
   * 隐患类别
   */
  problemCategory?: string;

  /**
   * 依据
   */
  basis?: string;

  /**
   * deptId
   */
  deptId?: string;

  /**
   * createTime
   */
  createTime?: string;
}

export interface ReportTypeConfigPayload {
  id?: string | number;
  projectId?: string | number;
  orgId?: string | number;
  deptId?: string | number;
  categoryId?: string | number;
  name?: string;
  code?: string;
  selected?: string;
}

export interface ConfigItem {
  id?: string;
  projectId?: string;
  orgId?: string;
  typeId?: string;
  categoryId?: string;
  categoryName?: string;
}

export interface ReportConfigItem {
  id?: string;
  projectId?: string | number;
  orgId?: string | number;
  name?: string;
  code?: string;
  value?: string;
  open?: string;
  type?: string;
  awardType?: string;
  category?: string;
  createBy?: UserInfo;
  createTime?: string;
  updateBy?: number;
  updateTime?: string;
  pdTypeList?: ReportTypeConfigPayload[];
  general?: string;
  businessType?: string;
  categoryType?: string;
  selected?: string;
}
export interface AwardConfigItem extends ConfigItem {
  key?: number;
  val?: number;
  type?: string;
  awardType?: string;
  categoryType?: string;
}

export interface AuditConfigItem extends ConfigItem {
  id?: string;
  projectId?: string;
  orgId?: string;
  name?: string;
  way?: string;
  type?: string;
  useTime?: string;
  used?: number;
  creator?: string;
  typeName?: string;
  createBy?: UserInfo;
  steps?: Record<number, StepItem[]>;
  createTime?: string;
}

// 隐患清单
export interface DangerListItem {
  id?: string; //主键id
  type: string; // 类型 1隐患问题 2合理化建议
  category: string; //  隐患类型
  description: string; // 描述
  grounds: string; // 依据
  delFlag?: boolean; // 删除标志（0代表存在 2代表删除）
  createTime?: string; // 创建时间
  updateTime?: string; // 更新时间
  createBy?: UserInfo; // 创建人
  updateBy?: UserInfo; // 更新人
}

export interface HiddenDangersEnum {
  /**
   * name
   */
  name: string;

  /**
   * 编码
   */
  code: string;

  /**
   * 类型 1隐患问题 2合理化建议 3投诉
   */
  type: string;

  /**
   * id
   */
  id: string;

  /**
   * 项目id
   */
  projectId: string;

  /**
   * 单位（标段）id
   */
  orgId: string;

  /**
   * deptId
   */
  deptId: string;

  /**
   * tenantId
   */
  tenantId: string;

  /**
   * 删除标记
   */
  delFlag: string;

  /**
   * 创建时间
   */
  createBy: string;

  /**
   * createTime
   */
  createTime: string;

  /**
   * 修改人
   */
  updateBy: string;

  /**
   * 修改时间
   */
  updateTime: string;

  /**
   * categoryId
   */
  categoryId: string;

  /**
   * 隐患类型集合
   */
  pdTypeList?: HiddenDangersEnum[];
}

export interface AuditConfigPayload {
  id?: string | number;
  projectId?: string | number;
  orgId?: string | number;
  deptId?: string | number;
  name?: string;
  categoryId?: string | number;
  typeId?: string | number;
  way?: string;
  type?: string;
  auditUsers?: {
    identityId?: string;
    level?: number;
    sort?: number;
  }[];
  auditConfigId?: string;
  used?: string;
}
export interface HandoverPayload {
  projectId?: string | number;
  orgId?: string | number;
  deptId?: string | number;
  oldUser?: string;
  newUser?: string;
  remark?: string;
}

export interface StepItem {
  level?: number;
  sort?: number;
  identityId?: string;
  userName?: string;
  orgName?: string;
  deptName?: string;
  postName?: string;
  orgCode?: string;
}

export interface BidSectionGroupType {
  bidSectionId?: string | number;
  deptId?: string | number;
  bidSectionName?: string;
  bidSectionType?: string;
  initData?: Array<{
    id?: string | number;
    nickName?: string;
  }>;
}

// 交易状态
export const TRANSACTION_STATUS: Array<DictDataOption> = [
  { label: '等待中', value: 'WAIT', elTagType: 'warning' },
  { label: '交易成功', value: 'SUCCESS', elTagType: 'success' },
  { label: '交易失败', value: 'FAIL', elTagType: 'danger' },
];

// 交易类型
export const TRANSACTION_TYPE: Array<DictDataOption> = [
  { label: '充值', value: 'PAYIN', elTagType: 'warning' },
  { label: '划转', value: 'TRANS', elTagType: 'success' },
  { label: '提现', value: 'PAYOUT', elTagType: 'danger' },
  { label: '奖励发放', value: 'REWARD', elTagType: 'danger' },
];

// 奖励发放
export const TRANSACTION_AWARD: Array<DictDataOption> = [
  { label: '充值', value: 'PAYIN', elTagType: 'warning' },
  { label: '划转', value: 'TRANS', elTagType: 'success' },
  { label: '提现', value: 'PAYOUT', elTagType: 'danger' },
  { label: '奖励发放', value: 'REWARD', elTagType: 'danger' },
];

export const TRANSACTION_QUESTIONTYPE: Array<DictDataOption> = [
  { label: '隐患问题', value: 'HIDDEN_PROBLEM', elTagType: 'warning' },
  { label: '建议', value: 'SUGGESTION', elTagType: 'success' },
  { label: '问题投诉', value: 'PROBLEM_COMPLAINT', elTagType: 'danger' },
];

export const TRANSACTION_WAY: Array<DictDataOption> = [
  { label: '微信', value: 'WECHAT', elTagType: 'warning' },
  { label: '支付宝', value: 'ALIPAY', elTagType: 'warning' },
  { label: '银行卡', value: 'BANKCARD', elTagType: 'warning' },
];

export enum ScopedPeopleOption {
  '所有人员' = 1,
  '仅管理人员',
  '仅工人',
}

export enum ReportAnonymousOption {
  '支持匿名与实名' = 1,
  '仅支持实名',
  '仅支持匿名',
}

export enum AuditWayOption {
  '会签' = 1,
  '或签',
}

export enum CategoryTypeLabel {
  '隐患' = 1,
  '投诉',
  '建议',
}
