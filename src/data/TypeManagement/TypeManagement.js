import { request } from '@/utils/request';
/**
 *新增/更新
 */
export async function deviceAddOrUpdate(params) {
  const { data } = await request({
    url: '/management/item/config/addOrUpdate',
    method: 'post',
    data: params,
  });
  return data;
}
// 批量删除
export async function deleteBatch(params) {
  const { data } = await request({
    url: '/management/item/config/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询配置列表
export async function getDeviceConfigList(params) {
  const { data } = await request({
    url: '/management/item/config/queryList',
    method: 'get',
    params,
  });
  return data;
}
/**
 *设备验收查询配置项列表
 * @param {*} typeId
 * @param {*} nameId
 * @returns
 */
export async function getDeviceAcceptConfigList(params) {
  const { data } = await request({
    url: '/management/item/config/queryConfigList',
    method: 'get',
    params,
  });
  return data;
}
// 批量删除配置项
export async function deleteConfig(params) {
  const { data } = await request({
    url: '/management/item/config/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}
