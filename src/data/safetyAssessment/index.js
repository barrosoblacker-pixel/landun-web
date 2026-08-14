// 平安工地考核
import { request } from '@/utils/request';
/**
 * 新增自评考核
 */
export async function assessmentNnameAdd(params) {
  const { data } = await request({
    url: '/construction/assessment/name/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新自评考核 //修改考核人和时间
export async function assessmentNnameUpdate(params) {
  const { data } = await request({
    url: '/construction/assessment/name/update',
    method: 'put',
    data: params,
  });
  return data;
}
// 查询详情
export async function assessmentNnameDetail(params) {
  const { data } = await request({
    url: `construction/assessment/name/detail/${params.id}`,
    method: 'get',
  });
  return data;
}
//查询列表
export async function assessmentNnameList(params) {
  const { data } = await request({
    url: 'construction/assessment/name/list',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除自评考核
export async function assessmentNnameDelete(params) {
  const { data } = await request({
    url: `/construction/assessment/name/delete/${params.id}`,
    method: 'delete',
  });
  return data;
}
// 查询监理标段施工单位
export async function correspondenceList(params) {
  const { data } = await request({
    url: '/construction/assessment/name/correspondenceList',
    method: 'post',
    data: params,
  });
  return data;
}

// 查询考核表的数据
export async function constructionAssessment(params) {
  const { data } = await request({
    url: '/construction/assessment/name/getInfo',
    method: 'post',
    data: params,
  });
  return data;
}
// 编辑考核表数据里面保存按钮
export async function assessmentAddOrUpdate(params) {
  const { data } = await request({
    url: '/construction/assessment/score/add',
    method: 'post',
    data: params,
  });
  return data;
}

//获取建设监理下的标段的考核数据
export async function getOrgGroupList(params) {
  const { data } = await request({
    url: '/construction/assessment/name/getOrgGroupList',
    method: 'post',
    data: params,
  });
  return data;
}
