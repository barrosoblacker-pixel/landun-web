import type { ApprovalFlowModuleEnum, PersonInOutType } from '@/enums/global';
import type { ApprovalFlowConfigVo, NoticeOrgIdsOptions, PeopleSelectOrgType, UnitPeopleListVo, WorkOrEquipmentTypeVo } from '@/types/global';
import { request } from '@/utils/request';
import { UserManage } from './userManage/userManage';

export interface ProjectType {
  parentId: string;
  orderNum: string;
  status: string;
  management_differentiation: string;
  managementTypeName: string;
  id: string;
  createTime: string;
  distinguishData: string;
  managementDifferentiation: string;
}

// 获取项目类型列表
export async function getProjectTypeList(status: number = 1) {
  const { data } = await request<ApiResult<ProjectType[]>>({
    url: '/management/list',
    method: 'post',
    data: { managementDifferentiation: 'PROJECT', status: status },
  });
  return data;
}

// 获取工种表列表
export async function getWorkTypeList(status: number = 0) {
  // status: 0 表示启用，1表示禁用，默认为启用状态。
  const { data } = await request<ApiResult<WorkOrEquipmentTypeVo, 'rows'>>({
    url: '/system/bscWorkType/page',
    method: 'post',
    data: { status: status },
  });
  return data;
}

// 获取设备类型列表
export async function getEquipmentTypeList(status: number = 0) {
  // status: 0 表示启用，1表示禁用，默认为启用状态。
  const { data } = await request<ApiResult<WorkOrEquipmentTypeVo, 'rows'>>({
    url: '/system/bscDeviceType/page',
    method: 'post',
    data: { status: status },
  });
  return data;
}

// 导出文件
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function downloadFile(url: string, params: any) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return await request<any>({
    responseType: 'blob',
    url: url,
    method: 'post',
    data: params,
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
    },
  });
}

//查询本单位下人员
export async function getUnitPersonList(params: { inOutStatus?: PersonInOutType[]; orgId: string; likeName?: string }) {
  const { data } = await request<ApiResult<UnitPeopleListVo[]>>({
    url: '/orgPerson/queryList',
    method: 'post',
    data: params,
  });
  return data;
}

// 查询本单位下用户
export async function getUnitUserList(params: UserManage) {
  const { data } = await request<ApiResult<UserManage, 'rows'>>({
    url: '/identity/getIdentityPage',
    method: 'post',
    data: params,
  });
  return data;
}

//查询本单位下不分页查询用户
export async function getUnitPersonAll(params: { orgIds: string[]; status?: string; approveStatus?: string }) {
  const { data } = await request<ApiResult<UnitPeopleListVo[]>>({
    url: '/identity/queryIdentityByParams',
    method: 'post',
    data: params,
  });
  return data;
}

// 获取我的系统消息
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getMyNoticeSend(params: any) {
  const { data } = await request<ApiResult<NoticeInfoType, 'rows'>>({
    url: '/system/sysNoticeSend/getPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新用户阅读公告状态
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateUserIdAndNotice(params: any) {
  const { data } = await request<ApiResult<null>>({
    url: '/system/sysNoticeSend/edit',
    method: 'post',
    data: params,
  });
  return data;
}

// 消息通知--获取标段筛选信息
export async function getBidSectionOptions(params: { accountId: string }) {
  const { data } = await request<ApiResult<NoticeOrgIdsOptions[]>>({
    url: '/org/queryByAccount',
    method: 'get',
    params,
  });
  return data;
}

// 获取选择人员标段类型列表
export async function getPeopleSelectTabList(params: { projectId: string }) {
  const { data } = await request<ApiResult<PeopleSelectOrgType[]>>({
    url: `/project/orgList`,
    method: 'get',
    params,
  });
  return data;
}

// 模块提交审核接口
export async function submitModelAuditApi(ids: string[]) {
  const { data } = await request<ApiResult<PeopleSelectOrgType[]>>({
    url: `/project/orgList`,
    method: 'get',
    data: ids,
  });
  return data;
}

// 模块提交审核接口
export async function revokeModelAuditApi(ids: string[]) {
  const { data } = await request<ApiResult<PeopleSelectOrgType[]>>({
    url: `/project/orgList`,
    method: 'get',
    data: ids,
  });
  return data;
}

// 获取model流程配置信息接口
export async function getModelProcessConfigApi(modeId: ApprovalFlowModuleEnum) {
  const { data } = await request<ApiResult<ApprovalFlowConfigVo[]>>({
    url: `/processManagement/approvalManagementList/${modeId}`,
    method: 'get',
  });
  return data;
}

// 查询业务数据操作日志
export async function businessLogQueryList(params: { businessId?: string }) {
  const { data } = await request<object>({
    url: '/businessLog/queryList',
    method: 'post',
    data: params,
  });
  return data;
}

//删除消息通知
export async function deleteNoticeSend(ids: string[]) {
  const { data } = await request<ApiResult<null>>({
    url: '/system/sysNoticeSend/delete/batch',
    method: 'post',
    data: ids,
  });
  return data;
}

// 待办事项
export async function getToDoList() {
  const { data } = await request<ApiResult<null>>({
    url: '/publicHomepage/statisticalToDoList',
    method: 'GET',
    // data: ids,
  });
  return data;
}
