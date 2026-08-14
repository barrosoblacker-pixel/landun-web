import { request } from '@/utils/request';
//新增监理规划 / 细则
export async function supervisionPlanAdd(params) {
  const { data } = await request({
    url: '/system/supervisionPlan',
    method: 'post',
    data: params,
  });
  return data;
}
//列表
export async function supervisionPlanList(params) {
  const { data } = await request({
    url: '/system/supervisionPlan/list',
    method: 'post',
    data: params,
  });
  return data;
}
//删除
export async function supervisionPlanDelete(id) {
  const { data } = await request({
    url: `/system/supervisionPlan/${id}`,
    method: 'DELETE',
  });
  return data;
}
// 详情
export async function supervisionPlanDetail(id) {
  const { data } = await request({
    url: `/system/supervisionPlan/${id}`,
    method: 'get',
  });
  return data;
}
//编辑
export async function supervisionPlanEdit(params) {
  const { data } = await request({
    url: '/system/supervisionPlan',
    method: 'put',
    data: params,
  });
  return data;
}

// 关联专项施工方案
export async function selectSupervisionPlan(orgId) {
  const { data } = await request({
    url: `/system/supervisionPlan/bscOrgPreparationPlanList/${orgId}`,
    method: 'get',
  });
  return data;
}
