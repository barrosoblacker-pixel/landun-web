/* eslint-disable @typescript-eslint/no-explicit-any */
import { request } from '@/utils/request';
import { enumToOptions } from '@/utils/enum';
export interface RoleDto {
  name?: string; // 角色名称
  orgId?: string; // 组织id
  isDefault?: string | number | null; // 是否默认角色描述：默认配置（0否 1是，默认0）,权限管理页面新增需传1，其他传0
  projectId?: string; // 项目id
}
export interface roleListDto {
  projectId?: string; // 项目id
  orgId?: string; // 组织id
  name?: string; // 角色名称
  isDefault?: string | number; // 是否默认角色描述：默认配置（0否 1是，默认0）,权限管理页面新增需传1，其他传0
}
export interface RoleListVO {
  code: string; // 角色编码
  allowChanged: string; // 是否允许删除 0 否 1 是
  id: string; // 主键 id
  projectId: string | null; // 项目 id
  orgId: string | null; // 机构/标段 id
  name: string; // 名称
  used: '0' | '1'; // 使用中 0 否 1 是
  createTime: string; // 创建时间
  updateTime: string | null; // 更新时间
  delFlag: boolean; // 删除标识, true 删除，false 没有删除
  createBy: string | null; // 创建人信息
  updateBy: string | null; // 更新人信息
}
export interface IndustryExpertDto {
  fullName: string; // 姓名
  identityId?: string; // 身份id
  phoneNumber?: string | null; // 手机号
  stopped: boolean; // 是否停用
  roleId: string; // 角色id
}
export interface WorkerDto {
  id: string; // 角色id
  supervisionId?: string;
  projectId?: string;
  orgId?: string;
  name: string; // 角色名称
  code: string; // 角色编码
  used: string; // 是否启用
  isDefault: string; // 是否默认
  allowChanged: string; // 是否允许修改
  identityType: string; // 身份类型
  workTypes?: Array<{
    id: string;
    parentId: string;
    relationId: string;
    managementTypeName: string;
    parentName: string;
    status: number;
  }>;
  parentName: string; // 父名称
  managementTypeName: string; //子
  createTime: string;
  updateTime: string;
}
export enum TheBody {
  'ADMIN' = 'ADMIN',
  'INDUSTRY_SUPERVISION' = 'INDUSTRY_SUPERVISION',
  'ENTERPRISE_SUPERVISION' = 'ENTERPRISE_SUPERVISION',
  'PROJECT_SUPERVISION' = 'PROJECT_SUPERVISION',
  'PROJECT_MANAGER' = 'PROJECT_MANAGER',
  'INDUSTRY_EXPERT' = 'INDUSTRY_EXPERT',
  'WORKER' = 'WORKER',
}
export const theBodyType = enumToOptions(TheBody, {
  ADMIN: '系统管理',
  INDUSTRY_SUPERVISION: '行业监管',
  ENTERPRISE_SUPERVISION: '企业监管',
  PROJECT_SUPERVISION: '项目监管',
  PROJECT_MANAGER: '项目管理',
  INDUSTRY_EXPERT: '行业专家',
  WORKER: '作业人员', //施工工人
});
/**
 * 权限管理页面，查询角色菜单关联需要传参数
 *"isManage": "1"
 *当身份类型选择的是系统管理是，需要传参数
 *"identity": "ADMIN"
 *
 *非权限管理进入权限控制，查询角色菜单关联，isManage需要设为0，identity默认传空或null
 *"isManage": "0",
 *"identity": ""
 */
export interface appListDto {
  supervisionId?: string; //监管id
  projectId?: string; //项目id
  orgId?: string; //机构/标段id
  appId?: string; //应用id
  roleName?: string; //角色名称
  menuId?: string; //菜单id
  roleId: string; //角色id
  isManage: string; //是否是系统管理配置（0否 1是）
  identity: string; //身份类型
}
export interface menuTreeDto {
  supervisionId?: string; //监管id
  projectId?: string; //项目id
  orgId?: string; //机构/标段id
  appId?: string; //应用id
  roleId?: string; //角色id
  roleName?: string; //角色名称
  menuId?: string; //菜单id
  isManage?: string; //是否是系统管理配置（0否 1是）
  identity?: string; //身份类型
}
export interface menuUpdateDto {
  roleId?: string; //角色id
  appId?: string; //应用id
  menuIds?: string[]; //菜单id集合
  isDefault?: string; //是否默认角色描述：默认配置（0否 1是，默认0）,权限管理页面新增需传1，其他传0
  isManage?: '0' | '1' | string; //是否是系统管理配置（0否 1是）
  supervisionId?: string; //监管id 多选或者是单位的id
}

export interface copyRoleMenuDto {
  roleId?: string; //待复制的角色id
  waitCopyRoleId?: string; //被复制角色id
  supervisionId?: string; //监管id 多选或者是单位的id
  isDefault?: string; //是否默认角色描述：默认配置（0否 1是，默认0）,权限管理页面新增需传1，其他传0
  isManage?: '0' | '1' | string; //是否是系统管理配置（0否 1是）
}
/**
 * 新增角色
 * @param params
 * @returns
 */
export async function addMenuTreeData(params: RoleDto) {
  const { data } = await request<ApiResult<null>>({
    url: '/role/add',
    method: 'post',
    data: params ?? {},
  });
  return data;
}

/**
 * 查询角色列表
 */
export async function getRoleList(params: roleListDto) {
  const { data } = await request<ApiResult<RoleListVO[]>>({
    url: '/role/queryList',
    method: 'post',
    data: params ?? {},
  });
  return data;
}
/**
 * 删除角色
 * @param params
 * @returns
 */
export async function deleteRole(id: string) {
  const { data } = await request<ApiResult<null>>({
    url: `/role/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 停用角色
 * @param params
 * @returns
 */
export async function deactivate(id: string) {
  const { data } = await request<ApiResult<null>>({
    url: `/role/deactivate?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 启用角色
 */
export async function activate(id: string) {
  const { data } = await request<ApiResult<null>>({
    url: `/role/enable?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 更新角色
 */
export async function updateRole(params: { id?: string | null | undefined; name?: string }) {
  const { data } = await request<ApiResult<null>>({
    url: '/role/update',
    method: 'post',
    data: params ?? {},
  });
  return data;
}

/*
 * 查询应用集合
 */
export async function getAppList(params: appListDto) {
  const { data } = await request<ApiResult<null>>({
    url: '/roleMenu/queryAppList',
    method: 'post',
    data: params ?? {},
  });
  return data;
}
/*
 * 查询角色菜单关联
 */
export async function getMenuTree(params: menuTreeDto) {
  const { data } = await request<ApiResult<null>>({
    url: '/roleMenu/queryList/tree',
    method: 'post',
    data: params ?? {},
  });
  return data;
}
/*
 * 复制角色
 */
export async function copyRole(params: copyRoleMenuDto) {
  const { data } = await request<ApiResult<null>>({
    url: `/roleMenu/copyRoleMenu`,
    method: 'post',
    data: params ?? {},
  });
  return data;
}
/*
 * 更新角色菜单关联
 */
export async function menuUpdate(params: menuUpdateDto) {
  const { data } = await request<ApiResult<null>>({
    url: '/roleMenu/update',
    method: 'post',
    data: params ?? {},
  });
  return data;
}

/*
 * 查询监管单位
 */
export async function getSupervisionList(params: { type: string }) {
  const { data } = await request<ApiResult<null>>({
    url: '/supervision/queryList',
    method: 'post',
    data: params ?? {},
  });
  return data;
}

/*
 * 查询标段信息
 */
export async function getOrgSectionList(params: any) {
  const { data } = await request<ApiResult<null>>({
    url: '/org/queryTypeGroupList',
    method: 'post',
    data: params ?? {},
  });
  return data;
}
/**
 * 是否停用监管的权限
 * stopped false 不停用 true 停用
 */
export async function getSupervisionStopped(params: any) {
  const { data } = await request<ApiResult<null>>({
    url: '/roleMenu/supervisionStopped',
    method: 'post',
    data: params ?? {},
  });
  return data;
}

/**
 * 是否停用项目管理的权限
 * stopped false 不停用 true 停用
 */
export async function getOrgStopped(params: any) {
  const { data } = await request<ApiResult<null>>({
    url: '/roleMenu/orgStopped',
    method: 'post',
    data: params ?? {},
  });
  return data;
}
// 查询行业专家列表

export async function queryIndustryExperts() {
  const { data } = await request<ApiResult<null>>({
    url: '/roleMenu/queryIndustryExperts',
    method: 'get',
  });
  return data;
}

// 查询行业专家人员的权限停启
export async function queryUserStopped(params: any) {
  const { data } = await request<ApiResult<null>>({
    url: '/roleMenu/userStopped',
    method: 'post',
    data: params ?? {},
  });
  return data;
}

// 查询作业人员列表，支持按名称/编码搜索
export async function queryWorkers(params: { identityType: 'WORKER'; name?: string }) {
  const { data } = await request<ApiResult<WorkerDto[]>>({
    url: '/role/queryList',
    method: 'post',
    data: params,
  });
  return data;
}

export interface AddWorkerTypeParams {
  name: string;
  isDefault: '1' | '0' | string;
  identityType: 'WORKER';
  workTypes: Array<{
    id: string;
    parentId: string;
  }>;
}

// 新增作业人员类型
export async function addWorkerType(params: AddWorkerTypeParams) {
  const { data } = await request<ApiResult<null>>({
    url: '/role/add',
    method: 'post',
    data: params ?? {},
  });
  return data;
}

// 删除作业人员类型
export async function deleteWorkerType(params: any) {
  const { data } = await request<ApiResult<null>>({
    url: '/role/workType/delete',
    method: 'delete',
    params: params ?? {},
  });
  return data;
}
export interface DeactivateWorkerTypeParams {
  relationId: string;
  type: '0' | '1';
}

// 停用启用作业人员类型
export async function deactivateWorkerType(params: DeactivateWorkerTypeParams) {
  const { data } = await request<ApiResult<null>>({
    url: '/role/workType/deactivate',
    method: 'PUT',
    params: params ?? {},
  });
  return data;
}
