import { request } from '@/utils/request';

// 查询有配置的设备类型
export async function queryHasConfigTypesList(params) {
  const { data } = await request({
    url: '/management/item/config/queryHasConfigTypes',
    method: 'get',
    params,
  });
  return data;
}
// 新增班前自检
export async function deviceAcceptanceAdd(params) {
  const { data } = await request({
    url: '/device/before/inspect/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 编辑班前自检
export async function deviceAcceptanceEdit(params) {
  const { data } = await request({
    url: '/device/before/inspect/update',
    method: 'post',
    data: params,
  });
  return data;
}

// 根据类型查设备
export async function queryDeviceListByType(params) {
  const { data } = await request({
    url: '/orgDevice/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询班前自检详情
export async function queryDeviceDetail(params) {
  const { data } = await request({
    url: '/device/before/inspect/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 查询列表
export async function queryDeviceAcceptanceList(params) {
  const { data } = await request({
    url: '/device/before/inspect/queryByPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除班前自检
export async function deleteDeviceAcceptance(params) {
  const { data } = await request({
    url: '/device/before/inspect/delete',
    method: 'get',
    params,
  });
  return data;
}
// 删除设备班前自检内容
export async function inspectDeleteDetails(params) {
  const { data } = await request({
    url: '/device/before/inspect/deleteDetails',
    method: 'get',
    params,
  });
  return data;
}

// 查询设备类型下的设备
export async function getProjectTypeList(params) {
  const { data } = await request({
    url: '/management/list',
    method: 'post',
    data: params,
  });
  return data;
}
