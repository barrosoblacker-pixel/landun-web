import { request } from '@/utils/request';

import type { RequestParams, StatusEnum, UserInfo } from '@/data/projectAudit/projectAudit';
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
  orgIds?: string[] | number[];
}

interface CascaderNode {
  value: string | number; // 唯一标识，对应数据里的 id
  label: string; // 显示的文本，对应数据里的 name
  children?: CascaderNode[]; // 子节点，递归结构
}

// 获取项目审核记录列表
export async function getProjectAudiList(params?: SysOrgLogVO) {
  const { data } = await request<ApiResults<RequestParams[]>>({
    url: '/projectLog/page',
    method: 'post',
    data: params,
  });
  return data;
}

// 项目审核
export async function getProjectAuditInfo(params?: RequestParams) {
  const { data } = await request<ApiResults<RequestParams>>({
    url: '/projectLog/audit',
    method: 'post',
    data: params,
  });
  return data;
}

// 项目批量审核
export async function projectAuditBatch(ids?: string[] | number[]) {
  const { data } = await request<ApiResult>({
    url: '/projectLog/auditBatch',
    method: 'post',
    data: ids,
  });
  return data;
}

// 获取项目审核记录详情
export async function getProjectAuditDetails(id: string | number) {
  const { data } = await request<ApiResult<RequestParams>>({
    url: `/projectLog/info?id=${id}`,
    method: 'get',
  });
  return data.data;
}

// 删除项目审核记录
export async function deleteProjectAudit(id: string | number) {
  const { data } = await request<ApiResult>({
    url: `/projectLog/delete?id=${id}`,
    method: 'DELETE',
  });
  return data.data;
}

// 工作台-项目审核展示
export async function getProjectLogWorkbench(params?: SysOrgLogVO) {
  const { data } = await request<ApiResults<SysOrgLogVO[]>>({
    url: `/projectLog/workbench`,
    method: 'post',
    data: params,
  });
  return data;
}

// 查询行政区域信息管理树结构
export async function getDistrictTree() {
  const { data } = await request<ApiResult<CascaderNode[]>>({
    url: '/administrativeRegion/queryRegionTree',
    method: 'get',
  });
  return data;
}
