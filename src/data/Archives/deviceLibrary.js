import { request } from '@/utils/request';
//获取设备库列表
export async function getDeviceLibraryListService(params) {
  const { data } = await request({
    url: '/deviceInventory/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
//设备库-详情
export async function detailDeviceLibraryService(params) {
  const { data } = await request({
    url: '/deviceInventory/getDetail',
    method: 'get',
    params,
  })||{};
  return data;
}
//设备库-新增
export async function addDeviceLibraryService(params) {
  const { data } = await request({
    url: '/deviceInventory/add',
    method: 'post',
    data: params,
  });
  return data;
}
//设备库-编辑
export async function editDeviceLibraryService(params) {
  const { data } = await request({
    url: '/deviceInventory/update',
    method: 'post',
    data: params,
  });
  return data;
}
//设备库-删除
export async function delDeviceLibraryService(id) {
  const { data } = await request({
    url: `/deviceInventory/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
//设备库-批量删除
export async function bathDelDeviceLibraryService(params) {
  const { data } = await request({
    url: '/deviceInventory/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}