import { request } from '@/utils/request';

/**
 *新增风险评估
 */
export async function riskAssessAdd(params) {
  const { data } = await request({
    url: '/riskAssess/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 更新风险评估
 */
export async function riskAssessUpdate(params) {
  const { data } = await request({
    url: '/riskAssess/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 删除风险评估
 */
export async function riskAssessDelete(id) {
  const { data } = await request({
    url: `riskAssess/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 风险评估列表
 */
export async function riskAssessQuery(params) {
  const { data } = await request({
    url: '/riskAssess/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 风险评估详情
 * @param {number} id 风险评估ID
 */
export async function riskAssessDetail(id) {
  const { data } = await request({
    url: `riskAssess/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}

/**
 * 获取专家人员
 */
export async function getExpertList(params) {
  const { data } = await request({
    url: '/identity/getIdentityPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 新增风险评估评审意见
 */
export async function riskReviewAdd(params) {
  const { data } = await request({
    url: '/riskReview/add',
    method: 'post',
    data: params,
  });
  return data;
}
/***
 * 获取风险评估评审意见详情
 */
export async function riskReviewDetail(id) {
  const { data } = await request({
    url: `riskReview/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 编辑风险评估评审意见
 */
export async function riskReviewUpdate(params) {
  const { data } = await request({
    url: '/riskReview/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 风险评估批量下载
 */
export async function riskAssessExport(id) {
  const { data } = await request({
    responseType: 'blob',
    url: `/riskAssess/download/zip?ids=${id}`,
    method: 'get',
  });
  return data;
}

//杆管线交底
/**
 * 新增杆管线交底
 */
export async function pipeLineAdd(params) {
  const { data } = await request({
    url: '/polePipeline/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 杆管线交底列表
 */
export async function pipeLineQuery(params) {
  const { data } = await request({
    url: '/polePipeline/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 杆管线交底详情
 */
export async function pipeLineDetail(id) {
  const { data } = await request({
    url: `polePipeline/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 杆管线交底编辑
 */
export async function pipeLineUpdate(params) {
  const { data } = await request({
    url: '/polePipeline/update',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * add杆管线交底记录
 */
export async function pipeLineRecordAdd(params) {
  const { data } = await request({
    url: '/polePipeline/record/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 编辑杆管线交底记录
 */
export async function pipeLineRecordUpdate(params) {
  const { data } = await request({
    url: '/polePipeline/record/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 杆管线交底记录详情
 */
export async function pipeLineRecordDetail(id) {
  const { data } = await request({
    url: `/polePipeline/record/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 下发通知
 */
export async function pipeLineRecordIssue(params) {
  const { data } = await request({
    url: '/polePipeline/issued',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 交底取消
 */
export async function pipeLineRecordCancel(params) {
  const { data } = await request({
    url: '/polePipeline/cancel',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 删除交底
 */
export async function pipeLineRecordDelete(id) {
  const { data } = await request({
    url: `/polePipeline/delete?id=${id}`,
    method: 'get',
  });
  return data;
}

/**
 * 变更交底
 */
export async function pipeLineRecordChange(params) {
  const { data } = await request({
    url: '/polePipeline/change',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 评审意见上传
 */
export async function opinionFileUpload(params) {
  const { data } = await request({
    url: '/riskAssess/updateOpinion',
    method: 'post',
    data: params,
  });
  return data;
}
