import { request } from '@/utils/request';

/**
 *新增项目类型
 */
export async function managementAdd(params) {
  const { data } = await request({
    url: '/management/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 查询项目类型列表
 */
export async function managementList(params) {
  const { data } = await request({
    url: '/management/list',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 查询详情
 */
export async function managementDetail(id) {
  const { data } = await request({
    url: `/management/details/${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 删除
 */
export async function managementDelete(id) {
  const { data } = await request({
    url: `/management/delete/${id}`,
    method: 'delete',
  });
  return data;
}
/**
 * 修改编辑
 */
export async function managementEdit(params) {
  const { data } = await request({
    url: '/management/update',
    method: 'put',
    data: params,
  });
  return data;
}

/**
 * 获取安拆方案
 */
export async function getDismantlingPlan(params) {
  const { data } = await request({
    url: '/system/bscSpecialScheme/list',
    method: 'post',
    data: params,
  });
  return data;
}
