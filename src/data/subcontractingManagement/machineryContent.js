import { request } from '@/utils/request';
//新增主要机械设备
export async function agreementAgDeviceAdd(params) {
  const { data } = await request({
    url: '/agreement/agDevice/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除主要机械设备
export async function agreementAgDeviceDel(params) {
  const { data } = await request({
    url: '/agreement/agDevice/delete',
    method: 'get',
    params,
  });
  return data;
}
// 主要机械设备列表
export async function agreementAgDeviceList(params) {
  const { data } = await request({
    url: '/agreement/agDevice/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 主要机械设备详情
export async function agreementAgDeviceDetail(params) {
  const { data } = await request({
    url: '/agreement/agDevice/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 更新主要机械设备
export async function agreementAgDeviceUpdate(params) {
  const { data } = await request({
    url: '/agreement/agDevice/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 主要机械设备导入
export async function agreementAgDeviceImport(params) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/agreement/agDevice/importData',
    method: 'post',
    data: params,
  });
  return data;
}
