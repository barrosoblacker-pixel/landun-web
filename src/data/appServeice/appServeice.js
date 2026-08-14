import { request } from '@/utils/request';

// 新增app图标文件
export async function addFile(params) {
  const { data } = await request({
    url: '/static/file/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 编辑app图标文件
export async function editFile(params) {
  const { data } = await request({
    url: '/static/file/update',
    method: 'post',
    data: params,
  });
  return data;
}

// 查询app列表
export async function getAppListService(params) {
  const { data } = await request({
    url: '/static/file/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除app图标文件
export async function deleteAppFile(params) {
  const { data } = await request({
    url: '/static/file/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 *详情查询
 * @param {*} params{id:文件id}
 * @returns
 */
export async function getFileDetail(params) {
  const { data } = await request({
    url: '/static/file/getDetail',
    method: 'get',
    params,
  });
  return data;
}

// ---------------------- app 热更新相关接口 -----------------------
/**
 * 新增app版本
 * @param data
 * @returns {*}
 */
export async function appVersionAdd(params) {
  const { data } = await request({
    url: '/appVersion/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 更新app版本
 * @param data
 * @returns {*}
 */
export async function appVersionUpdate(params) {
  const { data } = await request({
    url: '/appVersion/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 批量删除app版本
 * @param data
 * @returns {*}
 */
export async function appVersionDeleteBatch(params) {
  const { data } = await request({
    url: '/appVersion/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 批量停用app版本
 * @param data
 * @returns {*}
 */
export async function appVersionStopBatch(params) {
  const { data } = await request({
    url: '/appVersion/stopBatch',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 批量启用app版本
 * @param data
 * @returns {*}
 */
export async function appVersionUsedBatch(params) {
  const { data } = await request({
    url: '/appVersion/usedBatch',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 页查询app版本
 * @param data
 * @returns {*}
 */
export async function appVersionQueryPage(params) {
  const { data } = await request({
    url: '/appVersion/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}