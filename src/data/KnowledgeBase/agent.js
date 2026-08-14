import { request } from '@/utils/request';
// 新增聊天智能体
export async function agentAdd(params) {
  const { data } = await request({
    url: '/rag/flow/dialog/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新聊天智能体
export async function agentUpdate(params) {
  const { data } = await request({
    url: '/rag/flow/dialog/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 开启关闭推送
export async function agentPush(params) {
  const { data } = await request({
    url: '/rag/flow/dialog/push',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除聊天智能体
export async function agentDelete(id) {
  const { data } = await request({
    url: `/rag/flow/dialog/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
// 获取聊天智能体详情
export async function agentGetDetail(id) {
  const { data } = await request({
    url: `/rag/flow/dialog/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
// 分页查询聊天智能体
export async function agentQueryPage(params) {
  const { data } = await request({
    url: '/rag/flow/dialog/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 条件查询聊天智能体
export async function agentList(params) {
  const { data } = await request({
    url: '/rag/flow/dialog/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
// 是否置顶聊天智能体
export async function agentTop(params) {
  const { data } = await request({
    url: '/rag/flow/dialog/top',
    method: 'post',
    data: params,
  });
  return data;
}
