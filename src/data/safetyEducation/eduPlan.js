import { request } from '@/utils/request';
//教育计划-list
export async function getEduPlanService(params) {
  const { data } = await request({
    url: '/system/bscEducationTrain/page',
    method: 'post',
    data: params,
  });
  return data;
}
//教育计划-详情
export async function detailEduPlanService(params) {
    const { data } = await request({
      url: '/system/bscEducationTrain/info',
      method: 'get',
      params,
    })||{};
    return data;
  }
  //教育计划-新增
  export async function addEduPlanService(params) {
    const { data } = await request({
      url: '/system/bscEducationTrain/add',
      method: 'post',
      data: params,
    });
    return data;
  }
  //教育计划-编辑
  export async function editEduPlanService(params) {
    const { data } = await request({
      url: '/system/bscEducationTrain/edit',
      method: 'post',
      data: params,
    });
    return data;
  }
  //教育计划-删除
  export async function delEduPlanService(id) {
    const { data } = await request({
      url: `/system/bscEducationTrain/delete/${id}`,
      method: 'DELETE',
    });
    return data;
  }