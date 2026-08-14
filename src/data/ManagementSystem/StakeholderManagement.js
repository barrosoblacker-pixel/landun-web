import { request } from '@/utils/request';
//新增相关方管理
export async function relatedManageAdd(params) {
  const { data } = await request({
    url: '/system/relatedManage',
    method: 'post',
    data: params,
  });
  return data;
}
// 相关方列表
export async function relatedManageList(params) {
  const { data } = await request({
    url: '/system/relatedManage/list',
    method: 'post',
    data: params,
  });
  return data;
}
//相关方删除
export async function relatedManageDelete(params) {
  const { data } = await request({
    url: '/system/relatedManage/' + params,
    method: 'delete',
  });
  return data;
}
//相关方详情
export async function relatedManageDetail(params) {
  const { data } = await request({
    url: '/system/relatedManage/' + params,
    method: 'get',
  });
  return data;
}
//相关方编辑
export async function relatedManageEdit(params) {
  const { data } = await request({
    url: '/system/relatedManage',
    method: 'put',
    data: params,
  });
  return data;
}
