import { request } from '@/utils/request';
//分页查询数据填报
export async function srDataEntryPage(params) {
  const { data } = await request({
    url: '/srDataEntry/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除数据填报
export async function srDataEntryDelete(params) {
  const { data } = await request({
    url: '/srDataEntry/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}
// 详情
export async function srDataEntryDetail(params) {
  const { data } = await request({
    url: '/srDataEntry/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 新增数据填报
export async function srDataEntryAdd(params) {
  const { data } = await request({
    url: '/srDataEntry/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新数据填报
export async function srDataEntryUpdate(params) {
  const { data } = await request({
    url: '/srDataEntry/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询动态表头
export async function srDataEntryPageFields(params) {
  const { data } = await request({
    url: '/srDataEntry/queryPageFields',
    method: 'get',
    params,
  });
  return data;
}
