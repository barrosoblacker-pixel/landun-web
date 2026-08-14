import { request } from '@/utils/request';
// 检测验收记录结果-列表
export const listInspectionResultRecordService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/checkResult/queryList',
    method: 'get',
    params: query,
  });
};
// 检测验收记录结果-新增
export const addInspectionResultService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/checkResult/add',
    method: 'post',
    data: query,
  });
};
// 检测验收记录结果-编辑
export const editInspectionResultService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/checkResult/update',
    method: 'post',
    data: query,
  });
};
// 检测验收记录结果-删除
export const delInspectionResultService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/checkResult/delete',
    method: 'get',
    params: query,
  });
};

// 查询安全检测验收记录对应的项目列表
export const queryCheckResult = (query) => {
  return request({
    url: '/safety/inspection/acceptance/checkResult/queryItems',
    method: 'get',
    params: query,
  });
};
