// 记事本
import { request } from '@/utils/request';
/**
 * 新增记事本
 * @param data
 * @returns {*}
 */
export async function userNotepadAdd(params) {
  const { data } = await request({
    url: '/userNotepad/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 删除记事本
 * @param data
 * @returns {*}
 */
export async function userNotepadDel(id) {
  const { data } = await request({
    url: `/userNotepad/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 查询记事本列表
 */
export async function userNotepadList(params) {
  const { data } = await request({
    url: '/userNotepad/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 查询记事本详情
 */
export async function userNotepadDetail(id) {
  const { data } = await request({
    url: `/userNotepad/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 更新记事本
 */
export async function userNotepadUpdate(params) {
  const { data } = await request({
    url: '/userNotepad/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 记事本数量
 */
export async function queryNotepadCount(id) {
  const { data } = await request({
    url: `/userNotepad/queryNotepadCount?accountId=${id}`,
    method: 'get',
  });
  return data;
}
