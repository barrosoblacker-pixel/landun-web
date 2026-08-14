import { request } from '@/utils/request';
// 删除计算书
export async function delCalculateDataApi(id) {
  const { data } = await request({
    url: `/liftingEquipment/calculate/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
// 计算书列表
export async function getCalculateDataListApi(params) {
  const { data } = await request({
    url: `/liftingEquipment/calculate/queryPage`,
    method: 'post',
    data: params,
  });
  return data;
}