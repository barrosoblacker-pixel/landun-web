import { request } from '@/utils/request';
import type { UserAudit, ApiResults, AuditInfo } from './IdentityApplication/IdentityApplication';
import type { UserInfoForm, ApiResponse } from '@/views/Home/components/weather.config';
interface DepartVo {
  orgId?: string | number;
  isShowAll: boolean;
  supervisionId?: string | number;
}
interface IdentityInfo {
  projectId?: string;
  orgId?: string; //
  identityType?: string; // 如果 identityType 可能为空，则可以设置为 string 或 null
}

interface Organization {
  id?: string; // 主键id
  name: string; // 名称
  provincial: string; // 省份
  city: string; // 城市
  county?: string; // 区/县
  type: OrganizationType | string; // 类型
  createTime: string; // 创建时间
  updateTime: string; // 更新时间
  delFlag: boolean; // 删除标识, true 删除，false 没有删除
  createBy?: UserInfo | null; // 创建人信息
  updateBy?: UserInfo | null; // 更新人信息
  count?: number; // 项目数量
  provincialName: string; // 省份名称
  cityName: string; // 城市名称
  countyName?: string | null; // 区/县名称
}

interface UserInfo {
  id?: string;
  name?: string;
  // 根据实际需要添加更多用户信息字段
}

enum OrganizationType {
  INDUSTRY_SUPERVISION = 'INDUSTRY_SUPERVISION',
  ENTERPRISE_SUPERVISION = 'ENTERPRISE_SUPERVISION',
  PROJECT_SUPERVISION = 'PROJECT_SUPERVISION',
}

export async function identityApplication(params: UserInfoForm) {
  const { data } = await request<ApiResult<UserAudit[]>>({
    url: '/identity/apply',
    method: 'post',
    data: params,
  });

  return data;
}

// 身份审核
export async function identityVerification(params: AuditInfo) {
  const { data } = await request<ApiResult<UserAudit[]>>({
    url: '/identity/audit',
    method: 'post',
    data: params,
  });
  return { msg: data.msg };
}

// 获取身份审核列表
export const getIdentityVerificationList = async (params?: UserAudit) => {
  const { data } = await request<ApiResults<UserAudit[]>>({
    url: '/identity/getAuthLogPage',
    method: 'post',
    data: params,
  });

  return { total: data.total, rows: data.rows };
};

// 获取身份审核记录详情
export const getAuditInfer = async (id: string | number) => {
  const { data } = await request<ApiResult<UserAudit[]>>({
    url: `/identity/logInfo?id=${id}`,
    method: 'get',
  });
  return data.data;
};

// 部门、岗位下拉框
export const getDepartList = async (params: DepartVo) => {
  const { data } = await request<ApiResult<ApiResponse>>({
    url: `/depart/list`,
    method: 'get',
    params: params,
  });
  return data.data;
};

// 查询角色集合
export const queryRoleList = async (params: IdentityInfo) => {
  const { data } = await request<ApiResult<ApiResponse>>({
    url: `/role/queryList`,
    method: 'post',
    data: params,
  });
  return data.data;
};

// 删除身份审核记录
export const deleteAuditRecord = async (id: string | number) => {
  const { data } = await request<ApiResult>({
    url: `/identity/logDelete?id=${id}`,
    method: 'DELETE',
  });
  return data.data;
};

// 查询监管单位集合
export const queryList = async (params: { type: string; likeName?: string }) => {
  const { data } = await request<ApiResult<Organization>>({
    url: `/supervision/queryList`,
    method: 'post',
    data: params,
  });
  return data.data;
};

// 查询项目信息集合
export const queryProjectList = async (params?: IdentityInfo) => {
  const { data } = await request<ApiResult<Organization>>({
    url: `/project/queryList`,
    method: 'post',
    data: params || {},
  });
  return data.data;
};

// 查询标段信息集合
export const querySelectionList = async (params: { projectId: string; type?: string }) => {
  const { data } = await request<ApiResult<Organization>>({
    url: `/org/queryList`,
    method: 'post',
    data: params,
  });
  return data.data;
};
