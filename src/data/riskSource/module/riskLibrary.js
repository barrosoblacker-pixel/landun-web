import { request } from '@/utils/request';
// 风险辨识库
// 新增分项
export const identifyLibraryAdd = (query) => {
  return request({
    url: '/identifyLibrary/add',
    method: 'post',
    data: query,
  });
};

// 更新分项
export const identifyLibraryUpdate = (query) => {
  return request({
    url: '/identifyLibrary/update',
    method: 'post',
    data: query,
  });
};

// 批量删除风险库
export const identifyLibraryDeleteBatch = (query) => {
  return request({
    url: '/identifyLibrary/delete/batch',
    method: 'post',
    data: query,
  });
};

// 分页查询辨识库
export const identifyLibraryQueryPage = (query) => {
  return request({
    url: '/identifyLibrary/queryPage',
    method: 'post',
    data: query,
  });
};

// 查询辨识库详情
export const identifyLibraryGetDetail = (query) => {
  return request({
    url: '/identifyLibrary/getDetail',
    method: 'get',
    params: query,
  });
};

// 风险条目导入数据 - TODO 应该是公共组件调用
export const identifyLibraryImportData = (query) => {
  return request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/identifyLibrary/importData',
    method: 'post',
    data: query,
  });
};