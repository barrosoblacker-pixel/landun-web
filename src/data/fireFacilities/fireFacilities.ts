import { request } from '@/utils/request';
import type { BscFireEquipmentVo, FireFacilityCheck } from './typeFireFacilities';

// 消防设施查询
export async function getFireFacilityList(params?: BscFireEquipmentVo) {
  const { data } = await request({
    url: '/fire/facility/list',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增消防设施
 */
export async function addFireFacility(params?: BscFireEquipmentVo) {
  const { data } = await request({
    url: '/fire/facility/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 获取消防设施详情
 */
export async function getFireFacilityDetail(fireFacilityId?: string | number) {
  const { data } = await request({
    url: `/fire/facility/detail/${fireFacilityId}`,
    method: 'get',
  });
  return data;
}

/**
 * 更新消防设施
 */
export async function editFireFacility(params?: BscFireEquipmentVo) {
  const { data } = await request({
    url: '/fire/facility/edit',
    method: 'put',
    data: params,
  });
  return data;
}

/**
 * 删除消防设施
 */
export async function deleteFireFacility(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/fire/facility/delete',
    method: 'POST',
    data: ids,
  });
  return data;
}

// 新增消防设施记录
export async function addFireCheck(params?: FireFacilityCheck) {
  const { data } = await request({
    url: '/fire/check/add',
    method: 'POST',
    data: params,
  });
  return data;
}

// 更新消防设施记录
export async function editFireCheck(params?: FireFacilityCheck) {
  const { data } = await request({
    url: '/fire/check/edit',
    method: 'PUT',
    data: params,
  });
  return data;
}

// 获取消防设施记录详情
export async function getFireCheckDetail(id: string | number) {
  const { data } = await request({
    url: `/fire/check/detail/${id}`,
    method: 'get',
  });
  return data;
}

// 删除消防设施记录
export async function deleteFireCheckDetail(ids: string[] | number[]) {
  const { data } = await request({
    url: '/fire/check/delete',
    method: 'POST',
    data: ids,
  });
  return data;
}

//消防设施记录查询
export async function getFireCheckList(params?: FireFacilityCheck) {
  const { data } = await request({
    url: `/fire/check/list`,
    method: 'POST',
    data: params,
  });
  return data;
}

// 获取网格区域的消防设施
export async function getFireFacility(ids: string[]) {
  const { data } = await request({
    url: `/fire/check/getFireFacility?gridAreaId=${ids}`,
    method: 'GET',
  });
  return data;
}
