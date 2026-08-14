import { request } from '@/utils/request';

// 检测验收项目-list
export const listInspectionProjectService = (query) => {
  return request({
    url: '/safety/inspection/items/queryList',
    method: 'get',
    params: query,
  });
};
// 检测验收项目-新增
export const addInspectionProjectService = (query) => {
  return request({
    url: '/safety/inspection/items/add',
    method: 'post',
    data: query,
  });
};
// 检测验收项目-编辑
export const editInspectionProjectService = (query) => {
  return request({
    url: '/safety/inspection/items/update',
    method: 'post',
    data: query,
  });
};
// 检测验收项目-删除
export const delInspectionProjectService = (query) => {
  return request({
    url: '/safety/inspection/items/delete',
    method: 'get',
    params: query,
  });
};
