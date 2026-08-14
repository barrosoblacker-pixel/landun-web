import { request } from '@/utils/request';
import type { LabourProtectionAppliance } from './typeLabourProtectionAppliance';

/**
 * 获取劳保用品管理
 */
export async function getLabourProtectionApplianceList(params?: LabourProtectionAppliance) {
  const { data } = await request({
    url: '/ppe/check/list',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增劳保用品管理
 */
export async function addLabourProtectionAppliance(params?: LabourProtectionAppliance) {
  const { data } = await request({
    url: '/ppe/check/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 获取劳保用品管理详情
 */
export async function detailLabourProtectionAppliance(ppeCheckId?: string | number) {
  const { data } = await request({
    url: `/ppe/check/detail/${ppeCheckId}`,
    method: 'get',
  });
  return data;
}

/**
 * 获取劳保用品管理详情
 */
export async function getListDetails(params: string | number) {
  const { data } = await request({
    url: '/ppe/check/getDetail',
    method: 'get',
    params: params,
  });
  return data;
}

/**
 * 更新劳保用品管理
 */
export async function editLabourProtectionAppliance(params?: LabourProtectionAppliance) {
  const { data } = await request({
    url: '/ppe/check/edit',
    method: 'put',
    data: params,
  });
  return data;
}

/**
 * 删除劳保用品管理
 */
export async function deleteLabourProtectionAppliance(ids: string[] | number[]) {
  const { data } = await request({
    url: '/ppe/check/delete',
    method: 'post',
    data: ids,
  });
  return data;
}

/**
 * 导出劳保用品管理
 */
export async function exportLabourProtectionAppliance(params?: LabourProtectionAppliance) {
  const { data } = await request({
    url: '/ppe/check/export',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 获取劳保用品验收记录
 */
export async function getAcceptanceRecord(params?: LabourProtectionAppliance) {
  const { data } = await request({
    url: `/ppe/content/peContentCheckList`,
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增劳保用品验收记录
 */
export async function addAcceptanceRecord(params?: LabourProtectionAppliance) {
  const { data } = await request({
    url: '/ppe/content/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 获取劳保用品验收记录详情
 */
export async function queryAcceptanceRecordDetail(ppeContentId: string | number) {
  const { data } = await request({
    url: `/ppe/content/detail/${ppeContentId}`,
    method: 'get',
  });
  return data;
}

/**
 * 删除劳保用品验收记录详情
 */
export async function deleteAcceptanceRecord(ids: string[] | number[]) {
  const { data } = await request({
    url: `/ppe/content/delete`,
    method: 'post',
    data: ids,
  });
  return data;
}

/**
 * 更新劳保用品验收记录
 */
export async function editAcceptanceRecord(params?: LabourProtectionAppliance) {
  const { data } = await request({
    url: `/ppe/content/edit`,
    method: 'put',
    data: params,
  });
  return data;
}
