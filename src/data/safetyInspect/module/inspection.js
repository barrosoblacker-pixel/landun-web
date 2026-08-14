import { request } from '@/utils/request';

// 检测验收-list
export const listInspectionService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/queryList',
    method: 'post',
    data: query,
  });
};
// 检测验收-新增
export const addInspectionService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/add',
    method: 'post',
    data: query,
  });
};
// 检测验收-编辑
export const editInspectionService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/update',
    method: 'post',
    data: query,
  });
};
// 检测验收-删除
export const delInspectionService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/delete',
    method: 'get',
    params: query,
  });
};
// 检测验收-新增/编辑（复制检测验收表）
export const copyInspectionService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/copy',
    method: 'post',
    data: query,
  });
};
