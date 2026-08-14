import { request } from '@/utils/request';
//分包列表分页查询
export async function agreementQueryPage(params) {
  const { data } = await request({
    url: '/agreement/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}

//新增协议文件
export async function agreementAdd(params) {
  const { data } = await request({
    url: '/agreement/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新协议文件
export async function agreementUpdate(params) {
  const { data } = await request({
    url: '/agreement/update',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 *协议详情 包含了协议的所有信息
 * @param {id} params
 * @returns
 */
export async function agreementDetail(params) {
  const { data } = await request({
    url: '/agreement/getDetail',
    method: 'get',
    params,
  });
  return data;
}
//关联分包协议
export async function agreementEditFiles(params) {
  const { data } = await request({
    url: '/agreement/editFiles',
    method: 'post',
    data: params,
  });
  return data;
}

//删除关联分包协议
export async function agreementDelete(params) {
  const { data } = await request({
    url: '/agreement/delete',
    method: 'get',
    params,
  });
  return data;
}
// 查询关联分包协议 id type
export async function agreementFileQueryPage(params) {
  const { data } = await request({
    url: '/agreement/getAgFile',
    method: 'get',
    params,
  });
  return data;
}
//删除关联分包协议文件
export async function agreementDelFiles(params) {
  const { data } = await request({
    url: '/agreement/delFiles',
    method: 'post',
    data: params,
  });
  return data;
}
