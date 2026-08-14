import { request } from '@/utils/request';
import type { HazardousChemicalsRegistration, HazardousChemicalsUsageLog, HazardousChemicalLog } from './typeHazardous';

// 获取危化品统计单元格
export async function getStatisticsList(params?: HazardousChemicalsRegistration) {
  const { data } = await request({
    url: '/hazardous/chemicals/statistics/list',
    method: 'post',
    data: params,
  });
  return data;
}

// 分页查询危化品管理
export async function getChemicalsList(params?: HazardousChemicalsRegistration) {
  const { data } = await request({
    url: '/hazardous/chemicals/list',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增危化品管理
 */
export async function addChemicals(params?: HazardousChemicalsRegistration) {
  const { data } = await request({
    url: '/hazardous/chemicals/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 导出危化品管理
 */
export async function exportChemicals(params?: HazardousChemicalsRegistration) {
  const { data } = await request({
    url: '/hazardous/chemicals/export',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 更新危化品管理
 */
export async function editChemicals(params?: HazardousChemicalsRegistration) {
  const { data } = await request({
    url: '/hazardous/chemicals/edit',
    method: 'put',
    data: params,
  });
  return data;
}

/**
 * 删除危化品管理
 */
export async function deleteChemicals(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/hazardous/chemicals/delete',
    method: 'POST',
    data: ids,
  });
  return data;
}

/**
 * 查询危化品登记
 */
export async function getRegistrationList(params?: HazardousChemicalsRegistration) {
  const { data } = await request({
    url: `/hazardous/registration/list`,
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 重命名危化品登记
 */
export async function renameRegistration(params?: HazardousChemicalsRegistration) {
  const { data } = await request({
    url: `/hazardous/registration/rename`,
    method: 'PUT',
    data: params,
  });
  return data;
}
/**
 * 删除危化品登记
 */
export async function deleteRegistration(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/hazardous/registration/delete',
    method: 'POST',
    data: ids,
  });
  return data;
}

/**
 * 更新危化品登记
 */
export async function editRegistration(params: HazardousChemicalLog) {
  const { data } = await request({
    url: '/hazardous/registration/edit',
    method: 'PUT',
    data: params,
  });
  return data;
}

// 查询危化品登记详情
export async function getRegistrationDetail(id: string) {
  const { data } = await request({
    url: `/hazardous/registration/detail/${id}`,
    method: 'GET',
  });
  return data;
}

/**
 * 新增危化品登记
 */
export async function addRegistration(params: HazardousChemicalLog) {
  const { data } = await request({
    url: '/hazardous/registration/add',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * ------------------------------------------------------------------------------------------------
 */

//获取使用记录详情
export async function getChemicalLogDetail(id: string, hcId?: string) {
  const { data } = await request({
    url: `/chemical/log/detail/${id}`,
    method: 'GET',
    params: hcId,
  });
  return data;
}

//新增危化品使用记录
export async function addChemicalLogDetail(params?: HazardousChemicalsUsageLog) {
  const { data } = await request({
    url: `/chemical/log/add`,
    method: 'POST',
    data: params,
  });
  return data;
}

//查询危化品使用记录
export async function getChemicalLogList(params?: HazardousChemicalsUsageLog) {
  const { data } = await request({
    url: `/chemical/log/list`,
    method: 'POST',
    data: params,
  });
  return data;
}

//删除危化品使用记录
export async function deleteChemicalLog(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/chemical/log/delete',
    method: 'POST',
    data: ids,
  });
  return data;
}

//更新危化品使用记录
export async function editChemicalLog(params?: HazardousChemicalsUsageLog) {
  const { data } = await request({
    url: '/chemical/log/edit',
    method: 'PUT',
    data: params,
  });
  return data;
}

//重命名危化品使用记录
export async function renameChemicalLog(params?: HazardousChemicalsUsageLog) {
  const { data } = await request({
    url: '/chemical/log/edit',
    method: 'PUT',
    data: params,
  });
  return data;
}
