import { request } from '@/utils/request';
// 应急演练计划列表
export async function getBscEmergencyPlan(params) {
  const { data } = await request({
    url: `system/bscEmergencyPlan/getPage`,
    method: 'post',
    data: params,
  });
  return data;
}
// 新增应急演练计划
export async function addDrillPlan(params) {
  const { data } = await request({
    url: `/system/bscEmergencyPlan/add`,
    method: 'post',
    data: params,
  });
  return data;
}
// 详情应急演练计划
export async function detaDrillPlan(params) {
  const { data } = await request({
    url: `system/bscEmergencyPlan/info`,
    method: 'get',
    params,
  });
  return data;
}
//编辑应急演练
export async function editDrillPlan(params) {
  const { data } = await request({
    url: `system/bscEmergencyPlan/edit`,
    method: 'post',
    data: params,
  });
  return data;
}

// 删除应急演练计划
export async function deleteDrillPlan(id) {
  const { data } = await request({
    url: `/system/bscEmergencyPlan/delete/${id}`,
    method: 'delete',
  });
  return data;
}

/**
 * 演练方案
 */
// 演练方案列表
export async function getDrillPlanList(params) {
  const { data } = await request({
    url: `system/bscEmergencyScheme/getPage`,
    method: 'post',
    data: params,
  });
  return data;
}
// 新增演练方案
export async function addDrillScheme(params) {
  const { data } = await request({
    url: `system/bscEmergencyScheme/add`,
    method: 'post',
    data: params,
  });
  return data;
}
// 详情演练方案
export async function detaDrillScheme(params) {
  const { data } = await request({
    url: `system/bscEmergencyScheme/info`,
    method: 'get',
    params,
  });
  return data;
}
// 编辑演练方案
export async function editDrillScheme(params) {
  const { data } = await request({
    url: `system/bscEmergencyScheme/edit`,
    method: 'post',
    data: params,
  });
  return data;
}
//删除演练方案
export async function deleteDrillScheme(id) {
  const { data } = await request({
    url: `/system/bscEmergencyScheme/delete/${id}`,
    method: 'delete',
  });
  return data;
}

/**
 * 演练记录
 */
//演练记录新增
export async function bscEmergencyLogAdd(params) {
  const { data } = await request({
    url: `/system/bscEmergencyLog/add`,
    method: 'post',
    data: params,
  });
  return data;
}

// 演练记录列表
export async function bscEmergencyLogGetPage(params) {
  const { data } = await request({
    url: `/system/bscEmergencyLog/getPage`,
    method: 'post',
    data: params,
  });
  return data;
}
// 演练记录详情
export async function bscEmergencyLogInfo(params) {
  const { data } = await request({
    url: `/system/bscEmergencyLog/info`,
    method: 'get',
    params,
  });
  return data;
}
// 演练记录编辑
export async function bscEmergencyLogEdit(params) {
  const { data } = await request({
    url: `/system/bscEmergencyLog/edit`,
    method: 'post',
    data: params,
  });
  return data;
}
// 演练记录删除
export async function bscEmergencyLogDelete(id) {
  const { data } = await request({
    url: `/system/bscEmergencyLog/delete/${id}`,
    method: 'delete',
  });
  return data;
}
