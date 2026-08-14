import { request } from '@/utils/request';
import type { equipmentFormVo, equipmentParamsVo, OperatingInstructionListVo, OperatingInstructionLogs } from './operating_instructionType';

// 操作规程----获取列表数据
export async function getOperatingInstructionListApi(params: Record<string, FormValueType>) {
  const { data } = await request<ApiResult<OperatingInstructionListVo, 'rows'>>({
    url: `/system/bscOptProcess/page`,
    method: 'post',
    data: params,
  });
  return data;
}
// 操作规程----获取详情数据
export async function getOperatingInstructionDetailApi(params: { id: string }) {
  const { data } = await request<ApiResult<equipmentFormVo>>({
    url: `/system/bscOptProcess/info`,
    method: 'get',
    params: params,
  });
  return data;
}
// 操作规程----新增数据
export async function addOperatingInstructionApi(params: equipmentParamsVo) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/bscOptProcess/add`,
    method: 'post',
    data: params,
  });
  return data;
}
// 操作规程----修改数据
export async function updateOperatingInstructionApi(params: equipmentParamsVo) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/bscOptProcess/edit`,
    method: 'post',
    data: params,
  });
  return data;
}
// 操作规程----删除数据
export async function deleteOperatingInstructionApi(id: string) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/bscOptProcess/delete/${id}`,
    method: 'delete',
  });
  return data;
}
// 操作规程----提交审核
export async function submitOperatingInstructionApi(ids: string[]) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/bscOptProcess/submit`,
    method: 'post',
    data: ids,
  });
  return data;
}
// 操作规程----撤回审核
export async function withdrawOperatingInstructionApi(ids: string[]) {
  const { data } = await request<ApiResult<null>>({
    url: `/system/bscOptProcess/cancel`,
    method: 'post',
    data: ids,
  });
  return data;
}

// 操作规程----修改日志
export async function getLogsOperatingApi(id: string) {
  const { data } = await request<ApiResult<OperatingInstructionLogs[]>>({
    url: `/system/bscOptProcess/logs`,
    method: 'get',
    params: { id: id },
  });
  return data;
}
