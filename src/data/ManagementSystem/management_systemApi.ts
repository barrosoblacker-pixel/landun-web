import { request } from '@/utils/request';
import type { ManagementSystemListVo } from './management_systemType';

// 管理制度----获取列表数据
export async function getManagementListApi(params: Record<string, FormValueType>) {
  const { data } = await request<ApiResult<ManagementSystemListVo, 'rows'>>({
    url: `/system/bscManagementSystem/page`,
    method: 'post',
    data: params,
  });
  return data;
}

// 管理制度----获取详情数据
export async function getManagementDetailApi(params: { id: string }) {
  const { data } = await request<ApiResult<ManagementSystemListVo>>({
    url: `/system/bscManagementSystem/info`,
    method: 'get',
    params: params,
  });
  return data;
}
// 管理制度----新增数据
export async function createManagementApi(params: ManagementSystemListVo) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/bscManagementSystem/add`,
    method: 'post',
    data: params,
  });
  return data;
}
// 管理制度----上传附件
export async function uploadManagementFileApi(params: ManagementSystemListVo) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/bscManagementSystem/putFile`,
    method: 'post',
    data: params,
  });
  return data;
}
// 管理制度----编辑数据
export async function updateManagementApi(params: ManagementSystemListVo) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/bscManagementSystem/edit`,
    method: 'post',
    data: params,
  });
  return data;
}
// 管理制度----删除数据
export async function deleteManagementApi(id: string) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/bscManagementSystem/delete/${id}`,
    method: 'delete',
  });
  return data;
}
// 管理制度----导出数据
export async function exportManagementApi(params: object) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/bscManagementSystem/export`,
    method: 'post',
    data: params,
  });
  return data;
}
