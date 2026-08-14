import { request } from '@/utils/request';

// 更新第三方检查问题
export async function updateExternalQuestion(params) {
  const { data } = await request({
    url: '/system/Rectification/external/update',
    method: 'put',
    data: params,
  });
  return data;
}

// 获取第三方检查问题详情
export async function getFileUrlServiceDetail(id) {
  const { data } = await request({
    url: `/system/Rectification/external/details/${id}`,
    method: 'get',
  });
  return data;
}

// 删除第三方检查问题
export async function getFileUrlServiceDelete(params) {
  const { data } = await request({
    url: '/system/Rectification/external/delete',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询列表
export async function getFileUrlServiceList(params) {
  const { data } = await request({
    url: '/system/Rectification/external/externalListApp',
    method: 'post',
    data: params,
  });
  return data;
}

// 查询问题描述 problemDescription参数
export async function getFileUrlServiceQuestion(params) {
  const { data } = await request({
    url: '/system/Rectification/reviewListNoPage/list',
    method: 'post',
    data: params,
  });
  return data;
}
// 筛选项目名称和标段 和检查名称
export async function getFileUrlServiceFilter(params) {
  const { data } = await request({
    url: `/system/Rectification/external/externalQuery`,
    method: 'post',
    data: params,
  });
  return data;
}
