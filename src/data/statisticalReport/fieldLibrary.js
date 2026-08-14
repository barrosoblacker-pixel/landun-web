import { request } from '@/utils/request';
//新增字段
export async function srFieldLibraryAdd(params) {
  const { data } = await request({
    url: '/srFieldLibrary/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新字段
export async function srFieldLibraryUpdate(params) {
  const { data } = await request({
    url: '/srFieldLibrary/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 列表
export async function srFieldLibraryList(params) {
  const { data } = await request({
    url: '/srFieldLibrary/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除字段
export async function srFieldLibraryDelete(params) {
  const { data } = await request({
    url: '/srFieldLibrary/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}

// 详情
/**
 *
 * @param {id} params
 * @returns
 */
export async function srFieldLibraryDetail(params) {
  const { data } = await request({
    url: '/srFieldLibrary/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 查询不分页字段
export async function srFieldLibraryQueryAll(params) {
  const { data } = await request({
    url: '/srFieldLibrary/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
