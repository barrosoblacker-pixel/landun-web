import { request } from '@/utils/request';

// 查询预警模块
export async function moduleQueryList(params) {
  const { data } = await request({
    url: '/warn/module/queryList',
    method: 'get',
    params,
  });
  return data;
}
// 查询预警事项
export async function moduleitemQueryList(params) {
  const { data } = await request({
    url: '/warn/items/queryList',
    method: 'get',
    params,
  });
  return data;
}
// 消息通知列表
export async function notificationQueryList(params) {
  const { data } = await request({
    url: '/orgWarn/items/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 消息通知新增
export async function notificationAdd(params) {
  const { data } = await request({
    url: '/orgWarn/items/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 消息通知编辑
export async function notificationUpdate(params) {
  const { data } = await request({
    url: '/orgWarn/items/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 消息通知删除
export async function notificationDelete(params) {
  const { data } = await request({
    url: '/orgWarn/items/delete',
    method: 'get',
    params: params,
  });
  return data;
}
// 查询预警事项详情
export async function moduleitemDetailQuery(params) {
  const { data } = await request({
    url: '/orgWarn/items/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 更换人员
export async function notificationReplacePersonnel(params) {
  const { data } = await request({
    url: '/orgWarn/items/replace',
    method: 'post',
    data: params,
  });
  return data;
}
