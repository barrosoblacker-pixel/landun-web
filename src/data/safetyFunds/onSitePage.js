// 现场签认
import { request } from '@/utils/request';
// 分页查询现场签认
export async function siteEndorsePage(params) {
  const { data } = await request({
    url: '/siteEndorse/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 新增现场签认
export async function siteEndorseAdd(params) {
  const { data } = await request({
    url: '/siteEndorse/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 编辑现场签认
export async function siteEndorseUpdate(params) {
  const { data } = await request({
    url: '/siteEndorse/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 提交审核
export async function siteEndorseSubmitReview(params) {
  const { data } = await request({
    url: '/siteEndorse/submitReview',
    method: 'post',
    data: params,
  });
  return data;
}
// 撤销审核
export async function siteEndorseRevokeReview(params) {
  const { data } = await request({
    url: '/siteEndorse/revokeReview',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除现场签认
export async function siteEndorseDelete(params) {
  const { data } = await request({
    url: '/siteEndorse/delete',
    method: 'get',
    params,
  });
  return data;
}
// 查询现场签认详情
export async function siteEndorseGetDetail(params) {
  const { data } = await request({
    url: '/siteEndorse/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 新增/编辑现场签认记录
export async function siteEndorseAddOrUpdate(params) {
  const { data } = await request({
    url: '/siteEndorse/addOrUpdate',
    method: 'post',
    data: params,
  });
  return data;
}
// 提交审核结果
export async function submitAuditResult(params) {
  const { data } = await request({
    url: '/se/audit/submitAuditResult',
    method: 'post',
    data: params,
  });
  return data;
}
//现场签认导入
export async function getSignImport(params) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/siteEndorse/importData',
    method: 'post',
    data: params,
  });
  return data;
}
