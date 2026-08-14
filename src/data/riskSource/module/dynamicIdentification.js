import { request } from '@/utils/request';

// 动态辨识-list
export const getDynamicIdentificationService = (query) => {
  return request({
    url: '/identify/dynamic/queryPage',
    method: 'post',
    data: query,
  });
};

// 新增动态辨识
export const addDynamicIdentificationService = (query) => {
  return request({
    url: '/identify/dynamic/add',
    method: 'post',
    data: query,
  });
};

// 修改动态辨识内容
export const updateDynamicIdentificationService = (query) => {
  return request({
    url: '/identify/dynamic/update',
    method: 'post',
    data: query,
  });
};

//删除动态辨识内容
export const deleteDynamicIdentificationService = (query) => {
  return request({
    url: '/identify/dynamic/delete/batch',
    method: 'post',
    data: query,
  });
};

// 动态辨识详情
export const infoDynamicIdentificationService = (query) => {
  return request({
    url: '/identify/dynamic/getDetail',
    method: 'get',
    params: query,
  });
};
// 动态辨识导入
export const importDynamicIdentificationService = (query) => {
  return request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/identify/dynamic/importData',
    method: 'post',
    data: query,
  });
};
// 风险清单-list
export const getRiskListService = (query) => {
  return request({
    url: '/identifyLibrary/queryList',
    method: 'post',
    data: query,
  });
};
