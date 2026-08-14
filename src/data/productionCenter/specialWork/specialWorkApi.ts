import { request } from '@/utils/request';
import {
  ApiResults,
  GetPlanParams,
  IActiveConfigVo,
  IActiveItem,
  IActiveTypeParams,
  IActivityAddConfig,
  IAddParams,
  IPlanItem,
  IPlanListVo,
  IQueryParams,
  ISpecActivityConfigVo,
  IStatAddConfig,
  IStatConfigVo,
} from './specialWorkType';

//
// 获取专项工作活动类型配置
export async function getActiveType(params?: IQueryParams) {
  const { data } = await request<ApiResults<ISpecActivityConfigVo[]>>({
    url: '/spec/activity/config/list',
    method: 'post',
    data: params,
  });
  return data;
}

// 新增专项工作活动类型配置
export async function addActiveType(params?: IAddParams) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/activity/config/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 删除专项工作活动类型配置
export async function delActiveType(params: string[]) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/activity/config/delete',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新专项工作活动类型配置
export async function updateActiveType(params: ISpecActivityConfigVo) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/activity/config/update',
    method: 'put',
    data: params,
  });
  return data;
}

// 专项工作获取活动配置
export async function getActiveConfig(params: IActiveTypeParams) {
  const { data } = await request<ApiResults<IActiveConfigVo>>({
    url: '/spec/activity/config/activity/maint',
    method: 'post',
    data: params,
  });
  return data;
}

// --------------------------------------------------
// 获取专项工作统计配置
export async function getStatConfig(params?: IQueryParams) {
  const { data } = await request<ApiResults<IStatConfigVo[]>>({
    url: '/spec/stat/config/list',
    method: 'post',
    data: params,
  });
  return data;
}

// 新增专项工作统计配置
export async function addStatConfig(params?: IAddParams) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/stat/config/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 删除专项工作统计配置
export async function delStatConfig(params: string[]) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/stat/config/delete',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新专项工作统计配置
export async function updateStatConfig(params: IStatConfigVo) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/stat/config/update',
    method: 'put',
    data: params,
  });
  return data;
}

// --------------------------------------------------
// 获取专项工作维护配置
export async function getMaintenanceConfigService(params?: IQueryParams) {
  const { data } = await request<ApiResults<IStatConfigVo[]>>({
    url: '/spec/maint/config/list',
    method: 'post',
    data: params,
  });
  return data;
}

// 新增专项工作维护配置
export async function addMaintenanceConfigService(params?: IAddParams) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/maint/config/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 删除专项工作维护配置
export async function delMaintenanceConfigService(params: string[]) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/maint/config/delete',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新专项工作维护配置
export async function updateMaintenanceConfigService(params: IStatConfigVo) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/maint/config/update',
    method: 'put',
    data: params,
  });
  return data;
}

// --------------------------------------------------
// 获取方案维护
export async function getPlan(params?: GetPlanParams) {
  const { data } = await request<ApiResults<IPlanListVo[]>>({
    url: '/spec/stat/plan/list',
    method: 'post',
    data: params,
  });
  return data;
}

// 新增方案维护
export async function addPlan(params?: IAddParams) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/stat/plan/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 获取方案详情
export async function getPlanDetail(id: string) {
  const { data } = await request<ApiResults<IPlanListVo>>({
    url: `/spec/stat/plan/detail/${id}`,
    method: 'get',
  });
  return data;
}

// 删除方案维护
export async function delPlan(params: string[]) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/stat/plan/delete',
    method: 'post',
    data: params,
  });
  return data;
}

// 更新方案维护
export async function updatePlan(params: IPlanItem) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/stat/plan/update',
    method: 'put',
    data: params,
  });
  return data;
}

// --------------------------------------------------
// 获取通知印发维护
export async function getNotice(params: IQueryParams) {
  const { data } = await request<ApiResults<IStatConfigVo[]>>({
    url: '/spec/notice/list',
    method: 'post',
    data: params,
  });
  return data;
}

// 新增通知印发维护
export async function addNotice(params?: IAddParams) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/notice/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 删除通知印发维护
export async function delNotice(params: string[]) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/notice/delete',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新通知印发维护
export async function updateNoticeService(params: IAddParams) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/notice/update',
    method: 'put',
    data: params,
  });
  return data;
}
// 通知印发维护-详情
export async function detailNoticeService(noticeId: string) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/notice/detail/' + noticeId,
    method: 'get',
  });
  return data;
}
// --------------------------------------------------
// 新增统计配置
export async function addStatContent(params?: IStatAddConfig[]) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/stat/config/content/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 删除统计配置
export async function delStatContent(params: string[]) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/stat/config/content/delete',
    method: 'post',
    data: params,
  });
  return data;
}

// 更新统计配置
export async function updateStatContent(params: IStatAddConfig[]) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/stat/config/content/update',
    method: 'put',
    data: params,
  });
  return data;
}

// --------------------------------------------------
// 新增活动类型配置
export async function addActivityContent(params: IActivityAddConfig) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/activity/config/content/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 删除活动类型配置
export async function delActivityContent(params: string[]) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/activity/config/content/delete',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新活动类型配置
export async function updateActivityContent(params: IActiveItem) {
  const { data } = await request<ApiResults<null>>({
    url: '/spec/activity/config/content/update',
    method: 'put',
    data: params,
  });
  return data;
}
