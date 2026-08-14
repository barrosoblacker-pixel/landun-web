import { request } from '@/utils/request';

export async function addQuestion(params) {
  const { data } = await request({
    url: `/system/Rectification/reviewList/add`,
    method: 'post',
    data: params,
  });
  return data;
}
export async function getQuestionList(params) {
  const { data } = await request({
    url: `/system/Rectification/reviewList/list`,
    method: 'post',
    data: params,
  });
  return data;
}
export async function editQuestion(params) {
  const { data } = await request({
    url: `/system/Rectification/reviewList/update`,
    method: 'put',
    data: params,
  });
  return data;
}
export async function delQuestion(params) {
  const { data } = await request({
    url: `/system/Rectification/reviewList/delete`,
    method: 'post',
    data: params,
  });
  return data;
}
export async function batchQuestion(params) {
  const { data } = await request({
    url: `/system/Rectification/reviewList/batch`,
    method: 'put',
    data: params,
  });
  return data;
}
// 详情
export async function getQuestionListDetail(id) {
  const { data } = await request({
    url: `/system/Rectification/reviewList/details/` + id,
    method: 'get',
  });
  return data;
}

// 外部检查详情
export async function getExternalQuestionListDetail(id) {
  const { data } = await request({
    url: `/system/Rectification/external/details/` + id,
    method: 'get',
  });
  return data;
}

// 工作台待整改问题
export async function workGetQuestionList(params) {
  const { data } = await request({
    url: `/system/Rectification/selectIdsListIssues/list`,
    method: 'post',
    data: params,
  });
  return data;
}

// 问题库撤销
export async function withdrawQuestionApi(params) {
  const { data } = await request({
    url: '/system/Rectification/reviewList/revokeIssuance',
    method: 'post',
    data: params,
  });
  return data;
}
