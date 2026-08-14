import { request } from '@/utils/request';
import type {
  ArgumentContentVo,
  examinationFormVo,
  examinationListVo,
  InitiateFormVo,
  InitiateListVo,
  PeopleListByTypeVo,
  StartExaminationForm,
  StartExaminationVo,
} from './examinationType';
import type { ArgumentContentEnum } from '@/enums/examination';

// 新增在线函审
export async function createExamination(params?: examinationFormVo) {
  const { data } = await request<ApiResult<null>>({
    url: '/system/onlineReview',
    method: 'post',
    data: params,
  });
  return data;
}

// 修改在线函审
export async function updateExamination(params?: examinationFormVo) {
  const { data } = await request<ApiResult<null>>({
    url: '/system/onlineReview',
    method: 'put',
    data: params,
  });
  return data;
}

// 变更在线函审
export async function changeExamination(params?: examinationFormVo) {
  const { data } = await request<ApiResult<null>>({
    url: '/system/onlineReview/change',
    method: 'put',
    data: params,
  });
  return data;
}

// 删除在线函审
export async function deleteExamination(ids: string[]) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/onlineReview/${ids}`,
    method: 'delete',
  });
  return data;
}

// 撤销在线函审
export async function revokeExamination(ids: string[]) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/onlineReview/revoke`,
    method: 'put',
    data: { ids: ids },
  });
  return data;
}
// 获取在线函审列表
export async function getExaminationList(params?: unknown) {
  const { data } = await request<ApiResult<examinationListVo, 'rows'>>({
    url: '/system/onlineReview/list',
    method: 'post',
    data: params,
  });
  return data;
}

// 获取论证内容列表
export async function getArgumentContent(params?: { type: keyof typeof ArgumentContentEnum; orgIds?: string[] }) {
  const { data } = await request<ApiResult<ArgumentContentVo[]>>({
    url: '/system/onlineReview/content',
    method: 'post',
    data: params,
  });
  return data;
}

// 获取论证内容详情
export async function queryExaminationDetail(id: string) {
  const { data } = await request<ApiResult<examinationFormVo>>({
    url: `/system/onlineReview/${id}`,
    method: 'get',
  });
  return data;
}

// 获取论证内容详情
export async function getExpertWorkList(id: string) {
  const { data } = await request<ApiResult<examinationListVo[]>>({
    url: `/system/onlineReview/expert/${id}`,
    method: 'get',
  });
  return data;
}

// 获取论证专家意见列表
export async function getExpertOpinionList(params: { reviewId: string; name?: string }) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/onlineReviewOpinion/list`,
    method: 'post',
    data: params,
  });
  return data;
}

// 获取论证专家意见--专家详情数据
export async function getExpertInfo(params: { reviewId: string; planId: string }) {
  const { data } = await request<ApiResult<StartExaminationVo[]>>({
    url: `/system/onlineReviewOpinion/list`,
    method: 'post',
    data: params,
  });
  return data;
}

// 专家论证发起确认=>提交数据
export async function initiateExpertConfirm(params: InitiateFormVo) {
  const { data } = await request<ApiResult<StartExaminationVo[]>>({
    url: `/system/expertConfirm`,
    method: 'post',
    data: params,
  });
  return data;
}

// 获取专家论证确认列表
export async function getInitiateExpertConfirm(params: { planId: string; reviewId: string }) {
  const { data } = await request<ApiResult<StartExaminationVo[]>>({
    url: `/system/expertConfirm/list`,
    method: 'post',
    data: params,
  });
  return data;
}

// 获取二次确认详情列表
export async function getAgainConfirmDetail(params: { opinionId: string }) {
  const { data } = await request<ApiResult<StartExaminationVo[]>>({
    url: `/system/expertConfirm/list`,
    method: 'post',
    data: params,
  });
  return data;
}

// 工作台---开始论证=>论证条目
export async function getStartExamination(params: { reviewExpertId: string }) {
  const { data } = await request<ApiResult<StartExaminationVo[]>>({
    url: `/system/onlineReviewOpinion/list`,
    method: 'post',
    data: params,
  });
  return data;
}

export interface submitStartExaminationParams extends StartExaminationForm {
  submitFlag?: boolean;
  id?: string;
  projectId?: string;
  orgId?: string;
  planId?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  signatureId?: Promise<any>;
  type?: keyof typeof ArgumentContentEnum;
}

// 工作台---开始论证=>提交
export async function submitStartExamination(params: submitStartExaminationParams) {
  const { data } = await request<ApiResult<StartExaminationVo[]>>({
    url: `/system/onlineReviewOpinion`,
    method: 'put',
    data: params,
  });
  return data;
}

// 工作台---开始论证=>获取组员意见
export async function getTeamMembersOpinionsList(params: { planId: string; reviewId: string; leaderFlag: boolean }) {
  const { data } = await request<ApiResult<StartExaminationVo[]>>({
    url: `/system/onlineReviewOpinion/list`,
    method: 'post',
    data: params,
  });
  return data;
}

// 工作台---开始论证=>提交总意见
export async function submitAllOpinionsList(params: submitStartExaminationParams) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/onlineReviewOpinion/addTotal`,
    method: 'put',
    data: params,
  });
  return data;
}

// 工作台---开始论证=>二次确认提交/保存
export async function submitAgainConfirm(params: InitiateListVo) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/expertConfirm`,
    method: 'put',
    data: params,
  });
  return data;
}

// 获取人员列表----by身份类型
export async function getPeopleListByUserType(type?: string) {
  const { data } = await request<ApiResult<PeopleListByTypeVo[]>>({
    url: '/system/onlineReview/industryExpert',
    method: 'post',
    data: { type: type },
  });
  return data;
}

// 获取论证修改记录
export async function getBscOnlineReviewLog(id: string) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/onlineReview/bscOnlineReviewLog/${id}`,
    method: 'get',
  });
  return data;
}
