import { request } from '@/utils/request';

// 查询起重设备品牌库下的设备名称
export async function queryLiftingEquipmentBrandList(params) {
  const { data } = await request({
    url: 'liftingEquipment/band/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
// 参数保存
export async function saveLiftingEquipmentPerformance(params) {
  const { data } = await request({
    url: 'liftingEquipment/calculate/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 计算书数据校验
/**
 * 参数id
 */
export async function checkLiftingEquipmentPerformance(params) {
  const { data } = await request({
    url: 'liftingEquipment/calculate/check',
    method: 'get',
    params,
  });
  return data;
}

//生成汽车吊计算书
/**
 * 参数id
 */
export async function calculateGenerate(params) {
  const { data } = await request({
    url: 'liftingEquipment/calculate/generate',
    method: 'get',
    params,
  });
  return data;
}
// 查询历史填写内容，接口返回id 用来做为详情的ID进行查询
export async function queryLiftingEquipmentPerformance(params) {
  const { data } = await request({
    url: '/liftingEquipment/calculate/getLastId',
    method: 'get',
    params,
  });
  return data;
}
//获取详情
export async function getLiftingEquipmentPerformanceDetail(params) {
  const { data } = await request({
    url: '/liftingEquipment/calculate/getDetail',
    method: 'get',
    params,
  });
  return data;
}
