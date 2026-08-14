import { request } from '@/utils/request';

/**
 *工作台的类型管理列表
 */
export async function userTypeList(params) {
  const { data } = await request({
    url: '/management/userType/list',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 工作台的类型管理删除
 */
export async function userTypeDelete(id) {
  const { data } = await request({
    url: `/management/userType/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}
/**
 * 工作台的类型管理新增
 */
export async function userTypeAdd(params) {
  const { data } = await request({
    url: 'management/userType/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 工作台的类型管理编辑
 */
export async function userTypeEdit(params) {
  const { data } = await request({
    url: '/management/userType/update',
    method: 'put',
    data: params,
  });
  return data;
}
/**
 * 工作台的类型管理详情
 */
export async function userTypeDetail(id) {
  const { data } = await request({
    url: `/management/userType/details/${id}`,
    method: 'get',
  });
  return data;
}
