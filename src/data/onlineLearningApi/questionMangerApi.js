import { request } from '@/utils/request';

export const questionSearchPage = (params) => {
  return request({
    // url: '/system/soQuestion/page',
    url: '/study/online/questions/queryPages',
    method: 'post',
    data: params,
  });
};
// 查询题库文件夹
export const questionDirectory = (params) => {
  return request({
    // url: '/system/soQuestion/directory',
    url: '/study/online/questionBank/queryList',
    method: 'post',
    data: params,
  });
};
// 新建题库文件夹
export const addQuestionApi = (params) => {
  return request({
    // url: '/system/soQuestion/add',
    url: '/study/online/questionBank/add',
    method: 'post',
    data: params,
  });
};
// 重命名题库文件夹
export const editQuestionApi = (params) => {
  return request({
    // url: '/system/soQuestion/edit',
    url: '/study/online/questionBank/update',
    method: 'post',
    data: params,
  });
};
// 查询题目详情
export const detailQuestionApi = (params) => {
  return request({
    // url: '/system/soQuestion/info',
    url: '/study/online/questions/getDetail',
    method: 'get',
    params,
  });
};
export const deleteQuestionApi = (params) => {
  return request({
    // url: '/system/soQuestion/delete',
    url: '/study/online/questionBank/delete',
    method: 'get',
    params,
  });
};
// 导入
export const importWordApi = (params) => {
  return request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    // url: '/system/soQuestion/importData',
    url: '/study/online/questions/importData',
    method: 'post',
    data: params,
  });
};
// 导出excel
export const exportExcelApi = (params) => {
  return request({
    url: '/system/soQuestion/exportExcel',
    method: 'post',
    data: params,
  });
};
export const getQuestionMaintainersService = (params) => {
  return request({
    url: '/system/soQuestionMaintainer/list',
    method: 'post',
    data: params,
  });
};
// 迁移题干
export const moveQuestion = (params) => {
  return request({
    // url: '/system/soQuestion/move',
    url: '/study/online/questions/move',
    method: 'post',
    data: params,
  });
};

// 新增题目
export const addQuestionItemApi = (params) => {
  return request({
    url: '/study/online/questions/add',
    method: 'post',
    data: params,
  });
};
// 编辑题目
export const editQuestionItemApi = (params) => {
  return request({
    url: '/study/online/questions/update',
    method: 'post',
    data: params,
  });
};
// 删除题目
export const deleteQuestionItemApi = (params) => {
  return request({
    url: '/study/online/questions/deleteRelate',
    method: 'get',
    params,
  });
};
// 批量删除
export const deleteQuestionItemBatchApi = (params) => {
  return request({
    url: '/study/online/questions/deleteRelateBatch',
    method: 'post',
    data: params,
  });
};

// 查询有题目的项目
export const queryProjectWithQuestionsApi = (params) => {
  return request({
    url: '/study/online/questionBank/queryProjectBank',
    method: 'post',
    data: params,
  });
};

// 查询有题目的项目下的标段树结构
export const querySectionWithQuestionsApi = (params) => {
  return request({
    url: '/study/online/questionBank/queryOrgBank',
    method: 'post',
    data: params,
  });
};
// 查询有题目的监管单位
export const querySupervisionWithQuestionsApi = (params) => {
  return request({
    url: '/study/online/questionBank/querySupervisionBank',
    method: 'post',
    data: params,
  });
};
//查询有个人题库的账号信息
export const queryUserBankApi = (params) => {
  return request({
    url: '/study/online/questionBank/queryUserBank',
    method: 'post',
    data: params,
  });
};

//定期考核奖励发放
export const pubRewardApi = (params) => {
  return request({
    url: '/system/ActivityEventManagement/distribution/blueShieldCoin',
    method: 'post',
    data: params,
  });
};

//题库上移动
export const moveUpQuestionApi = (params) => {
  return request({
    url: '/study/online/questionBank/moveUp',
    method: 'post',
    data: params,
  });
};
