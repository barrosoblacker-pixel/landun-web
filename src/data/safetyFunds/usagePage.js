// 使用记录
import { request } from '@/utils/request';
//新增使用记录
export async function useRecordAdd(params) {
  const { data } = await request({
    url: '/useRecord/addUseRecord',
    method: 'post',
    data: params,
  });
  return data;
}
// 编辑使用记录
export async function useRecordUpdate(params) {
  const { data } = await request({
    url: '/useRecord/updateUseRecord',
    method: 'post',
    data: params,
  });
  return data;
}
// 新增使用记录清单 和 提交审核
export async function addRecordList(params) {
  const { data } = await request({
    url: 'useRecord/addRecordList',
    method: 'post',
    data: params,
  });
  return data;
}

// 提交审核
export async function submitReview(params) {
  const { data } = await request({
    url: '/useRecord/submitReview',
    method: 'post',
    data: params,
  });
  return data;
}
// 撤销审核
export async function revokeReview(params) {
  const { data } = await request({
    url: '/useRecord/revokeReview',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询安全经费审核步骤字段名称
export async function queryAuditStepName(params) {
  const { data } = await request({
    url: '/useRecord/queryAuditStepName',
    method: 'get',
    params,
  });
  return data;
}

// 分页查询使用记录
export async function useRecordPage(params) {
  const { data } = await request({
    url: '/useRecord/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询签认列表
export async function useRecordSignList(params) {
  const { data } = await request({
    url: 'siteEndorse/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询使用记录清单
export async function useRecordList(params) {
  const { data } = await request({
    url: '/useRecord/queryUseRecordList',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询使用记录汇总数据
export async function useRecordSummary(params) {
  const { data } = await request({
    url: '/useRecord/queryRecordSummary',
    method: 'get',
    params,
  });
  return data;
}
// 查询凭证票据
export async function useRecordInvoiceList(params) {
  const { data } = await request({
    url: 'useRecord/queryTickets',
    method: 'get',
    params,
  });
  return data;
}
//新增使用票据
export async function useRecordAddFiles(params) {
  const { data } = await request({
    url: 'useRecord/addFiles',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除使用记录
export async function useRecordDelete(params) {
  const { data } = await request({
    url: 'useRecord/delete',
    method: 'get',
    params,
  });
  return data;
}
// 查询使用记录详情
export async function getUsePlanDetail(params) {
  const { data } = await request({
    url: 'useRecord/getDetail',
    method: 'get',
    params,
  });
  return data;
}
