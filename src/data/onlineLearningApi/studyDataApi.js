import { request } from '@/utils/request';
//自主学习-学习资料
//学习资料列表
export const getStudyDataListApi = (params) => {
  return request({
    url: '/learning/config/studyMaterials',
    method: 'post',
    data: params,
  });
};
//学习资料详情
export const getStudyDataDetailApi = (params) => {
  return request({
    url: '/learning/config/studyMaterials/details',
    method: 'post',
    data: params,
  });
};
// 个人课程耗时
export const coursesTimeApi = (params) => {
  return request({
    url: '/learning/config/studyMaterials/coursesTime',
    method: 'post',
    data: params,
  });
};
// 自主学习-课程测试 考试 页面
export const getQuestionParamsApi = (params) => {
  return request({
    url: '/learning/config/studyMaterials/question/' + params,
    method: 'get',
  });
};

// 自主学习-课程测试 考试 提交
export const queryAnswerSubmitApi = (params) => {
  return request({
    url: '/learning/config/studyMaterials/answerSubmission',
    method: 'post',
    data: params,
  });
};
// 自主学习-学习资料 引用
export const quoteStudyDataApi = (params) => {
  return request({
    url: '/learning/config/copyCourse',
    method: 'post',
    data: params,
  });
};

//新详情接口
export const detailsIndividualApi = (params) => {
  return request({
    url: '/learning/config/studyMaterials/detailsIndividual',
    method: 'post',
    data: params,
  });
};
