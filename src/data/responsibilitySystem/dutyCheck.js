import { request } from '@/utils/request';
// 新增责任考核
export async function responsibilityAssessmentAdd(params) {
  const { data } = await request({
    url: '/system/responsibilityAssessment/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 获取责任考核表
export async function responsibilityAssessmentList(params) {
  const { data } = await request({
    url: '/system/responsibilityAssessment/list',
    method: 'post',
    data: params,
  });
  return data;
}

// 获取责任考核详情
// export async function responsibilityAssessmentInfo(params) {
//   const { data } = await request({
//     url: '/system/responsibilityAssessment/info',
//     method: 'post',
//     data: params,
//   });
//   return data;
// }

// 编辑责任考核
export async function responsibilityAssessmentEdit(params) {
  const { data } = await request({
    url: '/system/responsibilityAssessment/edit',
    method: 'post',
    data: params,
  });
  return data;
}

// 删除责任考核
export async function responsibilityAssessmentDelete(params) {
  const { data } = await request({
    url: `/system/responsibilityAssessment/delete`,
    method: 'post',
    data: params,
  });
  return data;
}

// 点击查看分数
export async function responsibilityAssessmentScoreInfo(params) {
  const { data } = await request({
    url: '/system/responsibilityAssessment/scoreInfo',
    method: 'post',
    data: params,
  });
  return data;
}

// 修改分数
export async function responsibilityAssessmentUpdateScore(params) {
  const { data } = await request({
    url: '/system/responsibilityAssessment/updateScore',
    method: 'post',
    data: params,
  });
  return data;
}

//管理人员花名册-导出
// export async function exportManageUserService(params) {
//   const { data } = await request({
//     url: '/system/managerRoster/export',
//     method: 'post',
//     data: params,
//   });
//   return data;
// }

