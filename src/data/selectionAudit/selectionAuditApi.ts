import { request } from '@/utils/request';

import type { RequestParams, StatusEnum, UserInfo } from '@/data/selectionAudit/selectionAudit';
import type { ApiResults } from '@/data/IdentityApplication/IdentityApplication';

export interface SysOrgLogVO extends PageQuery {
  id?: string; // 主键id
  projectId?: string; // 项目id
  projectName?: string; // 项目名称
  type?: string; // 类型
  code?: string; // 标段号
  name?: string; // 单位名称
  childOrgList?: string[]; // 监理下属施工单位id集合
  logoFileId?: string; // logo图片id
  status?: StatusEnum; // 审核状态
  remark?: string; // 说明
  createBy?: UserInfo; // 创建人信息
  createTime?: string; // 创建时间
  updateBy?: UserInfo; // 更新人信息
  updateTime?: string; // 更新时间
  position?: string; // 地区
  industrySupervise?: string; // 行业监管单位id
  projectType?: string; // 项目类型
  projectSupervise?: string; // 项目监管单位id
}

// 获取标段单位审核记录列表
export async function getSelectionAuditList(params?: RequestParams) {
  const { data } = await request<ApiResults<RequestParams[]>>({
    url: '/orgLog/page',
    method: 'post',
    data: params,
  });
  return data;
}

// 标段单位审核
export async function getSelectionAuditInfo(params?: RequestParams) {
  const { data } = await request<ApiResults<RequestParams>>({
    url: '/orgLog/audit',
    method: 'post',
    data: params,
  });
  return data;
}

// 标段单位批量审核
export async function getSelectionAuditBatch(ids?: string[] | number[]) {
  const { data } = await request<ApiResult<RequestParams>>({
    url: '/orgLog/auditBatch',
    method: 'post',
    data: ids,
  });
  return data;
}

// 获取标段单位审核记录详情
export async function getSelectionAuditDetails(id: string | number) {
  const { data } = await request<ApiResult<RequestParams>>({
    url: `/orgLog/info?id=${id}`,
    method: 'get',
  });
  return data.data;
}

// 删除标段单位审核记录
export async function deleteProjectAudit(id: string | number) {
  const { data } = await request<ApiResult>({
    url: `/orgLog/delete?id=${id}`,
    method: 'DELETE',
  });
  return data.data;
}

// 工作台-标段接入审核展示
export async function getOrgLogWorkbench(params?: SysOrgLogVO) {
  const { data } = await request<ApiResults<SysOrgLogVO[]>>({
    url: `/orgLog/workbench`,
    method: 'post',
    data: params,
  });
  return data;
}

// 公共首页-申请历史
export async function getProjectLogHistory(params?: SysOrgLogVO) {
  const { data } = await request<ApiResult<SysOrgLogVO>>({
    url: `/projectLog/allHistory`,
    method: 'get',
    data: params,
  });
  return data;
}
