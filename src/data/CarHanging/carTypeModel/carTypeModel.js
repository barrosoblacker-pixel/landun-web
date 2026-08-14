import { request } from '@/utils/request';

// 新增起重设备品牌
export async function addLiftingEquipmentBrand(params) {
  const { data } = await request({
    url: 'liftingEquipment/band/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 更新起重设备品牌
export async function updateLiftingEquipmentBrand(params) {
  const { data } = await request({
    url: 'liftingEquipment/band/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除起重设备品牌
export async function deleteLiftingEquipmentBrand(params) {
  const { data } = await request({
    url: 'liftingEquipment/band/delete',
    method: 'post',
    data: params,
  });
  return data;
}
//查询起重设备详情
export async function getLiftingEquipmentBrandDetail(params) {
  const { data } = await request({
    url: 'liftingEquipment/band/getDetail',
    method: 'get',
    params: params,
  });
  return data;
}
// 查询起重设备品牌列表
export async function queryLiftingEquipmentBrandList(params) {
  const { data } = await request({
    url: 'liftingEquipment/band/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}

// 设备性能表上传
export async function uploadLiftingEquipmentPerformance(params) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: 'liftingEquipment/band/importPerformance',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除设备性能表
export async function deleteLiftingEquipmentPerformance(params) {
  const { data } = await request({
    url: 'liftingEquipment/band/deletePerformance',
    method: 'get',
    params: params,
  });
  return data;
}
