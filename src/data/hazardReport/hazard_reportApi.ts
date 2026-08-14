import { request } from '@/utils/request';
import {
  ReportReviewListVo,
  HiddenDangersEnum,
  DangerListItem,
  ReportConfigItem,
  AwardConfigItem,
  ReportTypeConfigPayload,
  AuditConfigPayload,
  HandoverPayload,
  AuditConfigItem,
  HazardListVo,
  StepItem,
  AwardDistributionRecord,
  FundStatistics,
  TransactionRecordVO,
  TransactionRecord,
  PeopleGroup,
  ReportReviewFormVo,
  AuditConfig,
  auditFormParams,
  UserAccountRecharge,
  OrgAccountInfo,
} from './hazard_reportType';

// 获取报告列表
export const getReportList = async (params: object) => {
  const { data } = await request<ApiResult<{ rows: ReportReviewListVo[]; total: number }>>({
    url: `/system/report/list`,
    method: 'post',
    data: params,
  });
  return data;
};

export const getAuditConfig = async (params: { id: string }) => {
  const { data } = await request<ApiResult<AuditConfig>>({
    url: `/pd/audit/config/getDetail`,
    method: 'get',
    params: params,
  });
  return data;
};

// 审核
export const auditReportReview = async (params: auditFormParams) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/audit`,
    method: 'post',
    data: params,
  });
  return data;
};

// 获取举报审核详情信息
export const getReportReviewDetailInfo = async (id: string | number) => {
  const { data } = await request<ApiResult<ReportReviewFormVo>>({
    url: `/system/report/${id}`,
    method: 'get',
  });
  return data;
};

// 新增报告
export const addReportList = async (params: object) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/report`,
    method: 'post',
    data: params,
  });
  return data;
};

// 修改报告
export const updateReportList = async (params: object) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/report`,
    method: 'put',
    data: params,
  });
  return data;
};

// 删除报告
export const delReportList = async (ids: string[]) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/report/${ids}`,
    method: 'delete',
  });
  return data;
};

//

// 获取前台执行任务列表
export const getFrontDeskExecutionList = async (sectionId?: string) => {
  const { data } = await request<ApiResult<AwardDistributionRecord[]>>({
    url: `/system/transactionRecord/getTaskList`,
    method: 'get',
    params: sectionId,
  });
  return data;
};

// 获取前台个人账户交易记录
export const queryReceptionDeskList = async (params: object) => {
  const { data } = await request<ApiResult<TransactionRecord[]>>({
    url: `/system/transactionRecord/getPersonList`,
    method: 'post',
    data: params,
  });
  return data;
};

/**
 * @description 资金池蓝盾币2.0
 * @param params 项目ID、组织ID
 * @returns
 */
export const getOrgAccounts = async (info: { projectId?: string; orgId?: string }) => {
  const { data } = await request<ApiResult<OrgAccountInfo>>({
    url: `/system/userAccount/getOrgAccounts`,
    method: 'get',
    params: info,
  });
  return data;
};

/**
 * @description 奖励支持统计柱状图
 * @param params
 * @returns
 */
export const getOrgAccountExpendTrend = async (info: { projectId?: string; orgId?: string; startTime?: string; endTime?: string }) => {
  const { data } = await request<ApiResult<FundStatistics>>({
    url: `/system/userAccount/getOrgAccountExpendTrend`,
    method: 'post',
    data: info,
  });
  return data;
};

// projectId,sectionId
// 获取前台当前个人、项目、标段账户信息
export async function getUserSingleInfo(params?: { projectId?: string; orgId?: string }) {
  const { data } = await request<ApiResult<UserAccountRecharge[]>>({
    url: `/system/userAccount/getAccounts`,
    method: 'get',
    params: params,
  });
  return data;
}

// 获取前台资金发放趋势图
export function getFrontDeskChart(params: {
  projectId: string | number;
  orgId: string | number;
  type: string | number;
  // month?: number | string;
  // quarter?: number | string;
}) {
  return request({
    url: `/system/transactionRecord/getRewardTrend`,
    method: 'get',
    params: params,
  });
}

// 获取交易记录详细信息
export const getDetailedInfo = async (info: { id: string; type?: number }) => {
  const { data } = await request<ApiResult<TransactionRecordVO>>({
    url: `/system/transactionRecord/info`,
    method: 'get',
    params: info,
  });
  return data;
};

// 获取交易记录详情
export const getReceptionDeskDetails = async (id: string) => {
  const { data } = await request<ApiResult<Array<TransactionRecord>>>({
    url: `/system/transactionRecord/getAccountList/${id}`,
    method: 'get',
  });
  return data;
};

// 获取前台资金池数据概览
export const getFrontDeskData = async (info: { projectId?: string; orgId?: string }) => {
  const { data } = await request<ApiResult<FundStatistics>>({
    url: `/system/userAccount/getOverview`,
    method: 'get',
    params: info,
  });
  return data;
};

// 获取我的蓝盾币头部数据
export const getMyBlueShieldCoinDetails = async (params: { identityId?: string }) => {
  const { data } = await request<ApiResult<FundStatistics>>({
    url: `/system/report/rewardStatistics/detail`,
    method: 'post',
    data: params,
  });
  return data;
};

// ------------------------------隐患清单---------------------

// 获取隐患清单列表
export const getDangerList = async (params: object) => {
  const { data } = await request<ApiResult<{ rows: HazardListVo[]; total: number }>>({
    url: `/system/inventory/list`,
    method: 'post',
    data: params,
  });
  return data;
};

// 删除隐患清单
export const delDangerList = async (ids: string[]) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/inventory/${ids}`,
    method: 'delete',
  });
  return data;
};

// 新增隐患清单
export const addDangerList = async (param: HazardListVo) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/inventory`,
    method: 'post',
    data: param,
  });
  return data;
};

// 更新隐患清单
export const updateDangerList = async (param: HazardListVo) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/inventory`,
    method: 'put',
    data: param,
  });
  return data;
};

// 获取隐患清单详情
export const getDangerListDetail = async (id: string) => {
  const { data } = await request<ApiResult<HazardListVo>>({
    url: `/system/inventory/${id}`,
    method: 'get',
    // params: { id },
  });
  return data;
};
// ----------------------------------end--------------------------

// 查询隐患类别配置集合（包含隐患类型）
export const queryCategoryContainType = async (params: object) => {
  const { data } = await request<ApiResult<HiddenDangersEnum[]>>({
    url: `/pd/category/config/queryContainType`,
    method: 'post',
    data: params,
  });
  return data;
};

export const getTypeConfigList = async (params: ReportTypeConfigPayload) => {
  const { data } = await request<ApiResult<ReportConfigItem[]>>({
    url: `/pd/type/config/queryList`,
    method: 'post',
    data: params,
  });
  return data;
};

export const getReportConfigList = async (params: ReportConfigItem) => {
  const { data } = await request<ApiResult<ReportConfigItem[]>>({
    url: `/pd/report/config/queryList`,
    method: 'post',
    data: params,
  });
  return data;
};

export const addReportConfig = async (param: ReportConfigItem) => {
  const { data } = await request<ApiResult<null>>({
    url: '/pd/report/config/addOrUpdate',
    method: 'post',
    data: param,
  });
  return data;
};

export const getAwardConfigList = async (params: AwardConfigItem) => {
  const { data } = await request<ApiResult<AwardConfigItem[]>>({
    url: `/pd/award/config/queryList`,
    method: 'post',
    data: params,
  });
  return data;
};

export const getCategoryTypeConfigRemoveList = async (param: ReportConfigItem) => {
  const { data } = await request<ApiResult<ReportConfigItem[]>>({
    url: '/pd/category/config/queryContainTypeRemove',
    method: 'post',
    data: param,
  });
  return data;
};

export const addAwardConfig = async (param: AwardConfigItem) => {
  const { data } = await request<ApiResult<AwardConfigItem[]>>({
    url: '/pd/award/config/addOrUpdate',
    method: 'post',
    data: param,
  });
  return data;
};

export const deleteAwardConfig = async (id: string) => {
  const searchParams = new URLSearchParams({ id: id.toString() });
  const { data } = await request<ApiResult<DangerListItem>>({
    url: `/pd/award/config/delete?${searchParams}`,
    method: 'get',
  });
  return data;
};

export const addAuditConfig = async (param: AuditConfigPayload) => {
  const { data } = await request<ApiResult<AuditConfigPayload[]>>({
    url: '/pd/audit/config/add',
    method: 'post',
    data: param,
  });
  return data;
};

export const getAuditConfigList = async (param: AuditConfigPayload) => {
  const { data } = await request<ApiResult<AwardConfigItem[]>>({
    url: '/pd/audit/config/queryList',
    method: 'post',
    data: param,
  });
  return data;
};

export const addTypeConfig = async (param: ReportTypeConfigPayload) => {
  const { data } = await request<ApiResult<ReportTypeConfigPayload[]>>({
    url: '/pd/type/config/addOrUpdate',
    method: 'post',
    data: param,
  });
  return data;
};

// 删除
export const deleteTypeConfig = async (id: string) => {
  const searchParams = new URLSearchParams({ id: id.toString() });
  const { data } = await request<ApiResult<DangerListItem>>({
    url: `/pd/type/config/delete?${searchParams}`,
    method: 'get',
  });
  return data;
};

export const deleteAuditConfig = async (id: string) => {
  const searchParams = new URLSearchParams({ id: id.toString() });
  const { data } = await request<ApiResult<DangerListItem>>({
    url: `/pd/audit/config/delete?${searchParams}`,
    method: 'get',
  });
  return data;
};

export const updateAuditConfig = async (param: AuditConfigPayload) => {
  const { data } = await request<ApiResult<AuditConfigPayload[]>>({
    url: '/pd/audit/config/update',
    method: 'post',
    data: param,
  });
  return data;
};

export const addHandover = async (param: HandoverPayload) => {
  const { data } = await request<ApiResult<null>>({
    url: '/pd/auditUser/config/user/handover',
    method: 'post',
    data: param,
  });
  return data;
};

// 查询施工人员列表
export const queryConstructionPeople = async (params: object) => {
  const data = await request<ApiResult<null>>({
    url: '/system/approvalManagement/getsysUserAuditsg',
    method: 'get',
    params: params,
  });
  return data;
};

// 查询施工作业人员列表
export const queryConstructionWorkPeople = async (params: object) => {
  const data = await request<ApiResult<null>>({
    url: '/system/approvalManagement/getsysUserAuditzy',
    method: 'get',
    params: params,
  });
  return data;
};

// 查询监理人员列表
export const querySupervisorPeople = async (params: object) => {
  const data = await request<ApiResult<null>>({
    url: '/system/approvalManagement/getsysUserAuditjl',
    method: 'get',
    params: params,
  });

  return data;
};

export const getAuditConfigDetail = async (id: string) => {
  const searchParams = new URLSearchParams({ id: id.toString() });
  const { data } = await request<ApiResult<AuditConfigItem>>({
    url: `/pd/audit/config/getDetail?${searchParams}`,
    method: 'get',
  });
  return data;
};

// 查询建设人员列表
export const queryBuildPeople = async (params: object) => {
  const { data } = await request<ApiResult<null>>({
    url: `/approvalManagement/getsysUserAuditjs`,
    method: 'get',
    params: params,
  });
  return data;
};

// 建设单位
export const getSysPeopleList = async (deptId: string, query: object) => {
  const { data } = await request<ApiResult<null>>({
    url: `/approvalManagement/getSysPeopleVo/${deptId}`,
    method: 'get',
    params: query,
  });
  return data;
};

// 监理审批
export const getsysBidSection = async (deptId: string, query: object) => {
  const { data } = await request<ApiResult<null>>({
    url: `/approvalManagement/getsysBidSection/${deptId}`,
    method: 'get',
    params: query,
  });
  return data;
};

// 监理审批
export const getlistPreparationPlanVo = async (query: object) => {
  const { data } = await request<ApiResult<null>>({
    url: `/approvalManagement/listPreparationPlanVo`,
    method: 'get',
    params: query,
  });
  return data;
};

// 保存审核流程
export const examineSave = async (param: object) => {
  const { data } = await request<ApiResult<AuditConfigPayload[]>>({
    url: '/approvalManagement/examine',
    method: 'post',
    data: param,
  });
  return data;
};

// 新增/更新隐患类别配置
export const addCategoryConfig = async (param: ReportConfigItem) => {
  const { data } = await request<ApiResult<ReportConfigItem[]>>({
    url: '/pd/category/config/addOrUpdate',
    method: 'post',
    data: param,
  });
  return data;
};

// 删除
export const deleteCategoryConfig = async (id: string) => {
  const searchParams = new URLSearchParams({ id: id.toString() });
  const { data } = await request<ApiResult<AuditConfigItem>>({
    url: `/pd/category/config/delete?${searchParams}`,
    method: 'get',
  });
  return data;
};

export const getCategoryConfigList = async (param: ReportConfigItem) => {
  const { data } = await request<ApiResult<ReportConfigItem[]>>({
    url: '/pd/category/config/queryList',
    method: 'post',
    data: param,
  });
  return data;
};

export const getAuditUserList = async (param: AuditConfigPayload) => {
  const { data } = await request<ApiResult<StepItem[]>>({
    url: '/pd/auditUser/config/queryConfigUsers',
    method: 'post',
    data: param,
  });
  return data;
};

export const getAuditHistory = async (param: AuditConfigItem) => {
  const { data } = await request<ApiResult<AuditConfigItem[]>>({
    url: '/pd/audit/config/history',
    method: 'post',
    data: param,
  });
  return data;
};

export const reuseAuditHistory = async (id: string) => {
  const searchParams = new URLSearchParams({ id: id.toString() });
  const { data } = await request<ApiResult<AuditConfigItem[]>>({
    url: `/pd/audit/config/useAgain?${searchParams}`,
    method: 'get',
  });
  return data;
};

export const queryPeopleGroup = async (projectId: string) => {
  const searchParams = new URLSearchParams({ projectId: projectId.toString() });
  const { data } = await request<ApiResult<PeopleGroup[]>>({
    url: `/system/projectSection/queryAllSection?${searchParams}`,
    method: 'get',
  });
  return data;
};

// 隐患的导入
export async function handoverImportData(params: FormData) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/system/inventory/importData',
    method: 'post',
    data: params,
  });
  return data;
}
