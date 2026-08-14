import { request } from '@/utils/request';

// 新增常见问题
export async function commonProblemsAdd(params) {
  const { data } = await request({
    url: '/system/bscQuestionsDatabase/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 修改常见问题
export async function commonProblemsUpdate(params) {
  const { data } = await request({
    url: '/system/bscQuestionsDatabase/update',
    method: 'put',
    data: params,
  });
  return data;
}
// 常见问题列表
export async function commonProblemsList(params) {
  const { data } = await request({
    url: '/system/bscQuestionsDatabase/pageList',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除常见问题
export async function commonProblemsDelete(params) {
  const { data } = await request({
    url: '/system/bscQuestionsDatabase/delete',
    method: 'post',
    data: params,
  });
  return data;
}
// 常见问题 详情
export async function commonProblemsDetail(id) {
  const { data } = await request({
    url: `/system/bscQuestionsDatabase/details/${id}`,
    method: 'get',
  });
  return data;
}
// 常见问题 导入
export async function commonProblemsImportData(params) {
  const { data } = await request({
    // responseType: 'blob',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/system/bscQuestionsDatabase/importData',
    method: 'post',
    data: params,
  });
  return data;
}

// 新增问题库下拉查询
export async function commonProblemsSelectOptions(params) {
  const { data } = await request({
    url: '/system/bscQuestionsDatabase/list',
    method: 'post',
    data: params,
  });
  return data;
}

// 码上报问题描述
export async function commonProblemsSelectOptionsForH5(params) {
  const { data } = await request({
    url: '/system/bscQuestionsDatabase/openList',
    method: 'post',
    data: params,
  });
  return data;
}

// 码上报上传问题照片
export async function fileUploadH5(params) {
  const { data } = await request({
    url: '/file/openUpload',
    method: 'post',
    data: params,
  });
  return data;
}

// 码上报新增问题
export async function addReportH5(params) {
  const { data } = await request({
    url: '/system/report/openAdd',
    method: 'post',
    data: params,
  });
  return data;
}

export function getDetailByParams(data) {
  return request({
    url: '/pd/audit/config/openGetDetailByParams',
    method: 'post',
    data,
  });
}
