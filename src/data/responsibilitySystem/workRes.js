import { request } from '@/utils/request';
//工种责任制-list
export async function getWorkResService(params) {
  const { data } = await request({
    url: '/system/bscWorkLiability/page',
    method: 'post',
    data: params,
  });
  return data;
}
//工种责任制-详情
export async function detailWorkResService(params) {
  const { data } =
    (await request({
      url: '/system/bscWorkLiability/info',
      method: 'get',
      params,
    })) || {};
  return data;
}
//工种责任制-新增
export async function addWorkResService(params) {
  const { data } = await request({
    url: '/system/bscWorkLiability/add',
    method: 'post',
    data: params,
  });
  return data;
}
//工种责任制-编辑
export async function editWorkResService(params) {
  const { data } = await request({
    url: '/system/bscWorkLiability/edit',
    method: 'post',
    data: params,
  });
  return data;
}
//工种责任制-删除
export async function delWorkResService(id) {
  const { data } = await request({
    url: `/system/bscWorkLiability/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}
//工种责任制-文字替换
export async function updateTextWorkResService(params) {
  const { data } = await request({
    url: '/system/bscWorkLiability/trans',
    method: 'post',
    data: params,
  });
  return data;
}
//工种责任制-日志
export async function getWorkResLogService(params) {
    const { data } =
      (await request({
        url: '/system/bscWorkLiability/logs',
        method: 'get',
        params,
      })) || {};
    return data;
  }
//获取无责任制工种
export async function getNoResWorkResService(params) {
    const { data } = await request({
      url: '/api/v1/management/worksNotUse',
      method: 'post',
      data: params,
    });
    return data;
  }