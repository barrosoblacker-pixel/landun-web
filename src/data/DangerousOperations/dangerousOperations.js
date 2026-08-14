import { request } from '@/utils/request';

// 新增危险作业
export async function addDangerousOperations(params) {
  const { data } = await request({
    url: '/dangerous/work/confirm/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 更新危险作业
export async function updateDangerousOperations(params) {
  const { data } = await request({
    url: '/dangerous/work/confirm/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 获取危险作业详情
export async function getDangerousOperationsDetail(params) {
  const { data } = await request({
    url: '/dangerous/work/confirm/getDetail',
    method: 'get',
    params,
  });
  return data;
}

// 删除危险作业内容
export async function confirmDeleteDetails(params) {
  const { data } = await request({
    url: '/dangerous/work/confirm/deleteDetails',
    method: 'get',
    params,
  });
  return data;
}
// 删除危险作业
export async function confirmDelete(params) {
  const { data } = await request({
    url: '/dangerous/work/confirm/delete',
    method: 'get',
    params,
  });
  return data;
}

// 分页查询危险作业列表
export async function getDangerousOperationsList(params) {
  const { data } = await request({
    url: '/dangerous/work/confirm/queryByPage',
    method: 'post',
    data: params,
  });
  return data;
}
//查询有班前自检记录的设备类型列表
export async function getDangerousOperationsTypeList(params) {
  const { data } = await request({
    url: '/dangerous/work/confirm/queryDeviceTypes',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询班前自检记录的设备
export async function getDangerousOperationsDeviceList(params) {
  const { data } = await request({
    url: '/dangerous/work/confirm/queryDevices',
    method: 'post',
    data: params,
  });
  return data;
}
