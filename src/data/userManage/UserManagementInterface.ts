import { request } from '@/utils/request';

import type { UserManage } from '@/data/userManage/userManage';
import type { ApiResults } from '@/data/IdentityApplication/IdentityApplication';

//获取用户身份列表
export async function getIdentityList(params?: UserManage) {
  const { data } = await request<ApiResults<UserManage[]>>({
    url: '/identity/getIdentityPage',
    method: 'post',
    data: params,
  });
  return data;
}

//用户身份详情编辑
export async function editUserInfer(params?: UserManage) {
  const { data } = await request<ApiResults<UserManage>>({
    url: '/identity/editInfo',
    method: 'post',
    data: params,
  });
  return data;
}

//获取用户身份详情
export const getIdentityInfo = async (id: string | number) => {
  const { data } = await request<ApiResult<UserManage>>({
    url: `/identity/identityInfo?id=${id}`,
    method: 'get',
  });
  return data.data;
};

//删除用户身份
export const deleteIdentity = async (id: string | number) => {
  const { data } = await request<ApiResult<null>>({
    url: `/identity/deleteIdentity?id=${id}`,
    method: 'DELETE',
  });
  return data.data;
};

//申请注销身份
export const destroyIdentity = async (params: { remark?: string; identityId?: string }) => {
  const { data } = await request<ApiResult<null>>({
    url: `/identity/applyDestroy`,
    method: 'post',
    data: params,
  });
  return data;
};

// 注销用户身份
export const identityLogout = async (ids: string[]) => {
  const { data } = await request<ApiResult<null>>({
    url: `/identity/destroyIdentity?ids=${ids}`,
    method: 'GET',
  });
  return data;
};

// 停用用户身份
export const disabledIdentity = async (ids: string[]) => {
  const { data } = await request<ApiResult>({
    url: `/identity/disabledIdentity?ids=${ids}`,
    method: 'get',
  });
  return data.data;
};

// 启用用户身份
export const enableIdentity = async (ids: string[]) => {
  const { data } = await request<ApiResult>({
    url: `/identity/enableIdentity?ids=${ids}`,
    method: 'get',
  });
  return data.data;
};

export interface editInfoDto {
  ids: string[]; // 主键 id
  roleId: string; //角色id
}
// 分配权限
export async function editIdentity(params?: editInfoDto) {
  const { data } = await request<ApiResults<null>>({
    url: '/identity/editIdentity',
    method: 'post',
    data: params,
  });
  return data;
}

export interface AllocateProjectsDto {
  supervisionId: string; // 监管
  identityId: string;
  dataList: {
    projectId: string; // 项目 id
    orgId: string; // 子级/标段 id
  }[];
}

// 分配项目
export async function allocateProjects(params?: AllocateProjectsDto) {
  const { data } = await request<ApiResults<null>>({
    url: '/identityDataLimit/addBatch', // 请根据后端实际接口路径修改
    method: 'post',
    data: params,
  });
  return data;
}

// 工作台-身份审核展示
export async function getIdentityWorkbench(params?: PageQuery) {
  const { data } = await request<ApiResults<UserManage[]>>({
    url: '/identity/workbench',
    method: 'post',
    data: params,
  });

  return data;
}

// 新增身份(无需审核)
export async function addIdentity(params?: UserManage) {
  const { data } = await request<ApiResults<UserManage>>({
    url: '/identity/add',
    method: 'post',
    data: params,
  });

  return data;
}

// 密码重置
export async function passwordReset(params?: { operateFlag: string; accountIds: string[] }) {
  const { data } = await request<ApiResults>({
    url: '/account/operate',
    method: 'put',
    data: params,
  });

  return data;
}

// 批量导入用户身份
export async function getPersonInventorylImport(params: FormData | File) {
  const { data } = await request<ApiResults<string[]>>({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/identity/importData',
    method: 'post',
    data: params,
  });

  return data;
}

//现场签认导入
export async function getSignImport(params: FormData | File) {
  const { data } = await request<ApiResults<string[]>>({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/siteEndorse/importData',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询身份下关联的项目
export async function getIdentityProject(params?: { identityId: string }) {
  const { data } = await request<ApiResults<null>>({
    url: '/identityDataLimit/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除关联的项目
export async function deleteIdentityProject(params?: { identityId: string; projectIds: string[] }) {
  const { data } = await request<ApiResults<null>>({
    url: '/identityDataLimit/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}
