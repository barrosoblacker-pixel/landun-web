import { request } from '@/utils/request';
//新增目标管理
export async function targetAdd(params) {
  const { data } = await request({
    url: '/target/add',
    method: 'post',
    data: params,
  });
  return data;
}
//列表
export async function targetList(params) {
  const { data } = await request({
    url: '/target/page',
    method: 'post',
    data: params,
  });
  return data;
}
// 详情
export async function targetDetail(params) {
  const { data } = await request({
    // url: `/system/target/info?id=${id}`,
    url: `/target/info`,
    method: 'get',
    params,
  });
  return data;
}

// 编辑
export async function targetEdit(params) {
  const { data } = await request({
    url: '/target/edit',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除
export async function targetDelete(id) {
  const { data } = await request({
    url: `/target/delete/${id}`,
    method: 'delete',
  });
  return data;
}

// 获取安全教育培训计划
export async function bscEducationTrainPage(params) {
  const { data } = await request({
    url: `/system/bscEducationTrain/page`,
    method: 'post',
    data: params,
  });
  return data;
}
// 获取项目简介和项目安全管理目标
export async function obtainGetConstructionDetail(id) {
  const { data } = await request({
    url: `/org/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
//提交审核
export async function targetReview(params) {
  const { data } = await request({
    url: `system/target/submit`,
    method: 'post',
    data: params,
  });
  return data;
}
// 撤销审核
export async function targetReviewCancel(params) {
  const { data } = await request({
    url: `system/target/cancel`,
    method: 'post',
    data: params,
  });
  return data;
}
