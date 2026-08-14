import { request } from '@/utils/request';
//获取计划列表
export async function getUsagePlanList(params) {
  const { data } = await request({
    url: '/usePlan/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询计划清单 id是主键 categoryId是目录id。 编辑时候就要带上id和categoryId ，新增时候只要categoryId
export async function getUsagePlanDetail(params) {
  const { data } = await request({
    url: '/usePlan/queryUsePlanList',
    method: 'post',
    data: params,
  });
  return data;
}
// 获取详情
export async function getUsePlanDetail(params) {
  const { data } = await request({
    url: '/usePlan/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 保存or 编辑
export async function usePlanAddOrUpdate(params) {
  const { data } = await request({
    url: '/usePlan/addOrUpdate',
    method: 'post',
    data: params,
  });
  return data;
}
// 审核页面的提交按钮
export async function seSubmitAuditResult(params) {
  const { data } = await request({
    url: 'se/audit/submitAuditResult',
    method: 'post',
    data: params,
  });
  return data;
}

// 保存并审核
export async function auditAutoSave(params) {
  const { data } = await request({
    url: '/se/audit/autoSave',
    method: 'post',
    data: params,
  });
  return data;
}

// 提交审核
export async function submitAudit(params) {
  const { data } = await request({
    url: '/usePlan/submitReview',
    method: 'post',
    data: params,
  });
  return data;
}
// 撤销审核
export async function cancelAudit(params) {
  const { data } = await request({
    url: '/usePlan/revokeReview',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除使用计划
export async function deleteUsagePlan(params) {
  const { data } = await request({
    url: '/usePlan/delete',
    method: 'get',
    params,
  });
  return data;
}
// 查询审核节点步骤（详情
export async function getAuditNodeSteps(params) {
  const { data } = await request({
    url: '/usePlan/queryAuditStepName',
    method: 'get',
    params,
  });
  return data;
}
// 查询审核节点步骤（审核
// export async function getAuditNodeStepsAudit(params) {
//   const { data } = await request({
//     url: '/usePlan/queryStepNameForAudit',
//     method: 'get',
//     params,
//   });
//   return data;
// }
// 获取使用计划  汇总数据  id categoryId
export async function getHeaderPrice(params) {
  const { data } = await request({
    url: '/usePlan/queryPlanSummary',
    method: 'get',
    params,
  });
  return data;
}
// 获取审核详情
export async function getReviewDetail(params) {
  const { data } = await request({
    url: '/se/audit/getAuditDetail',
    method: 'get',
    params,
  });
  return data;
}
