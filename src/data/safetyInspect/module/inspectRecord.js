import { request } from '@/utils/request';
// 检测验收记录-列表
export const listInspectionRecordRecordService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/record/queryList',
    method: 'get',
    params: query,
  });
};
// 检测验收记录-新增
export const addInspectionRecordService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/record/add',
    method: 'post',
    data: query,
  });
};
// 检测验收记录-编辑
export const editInspectionRecordService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/record/update',
    method: 'post',
    data: query,
  });
};
// 检测验收记录-删除
export const delInspectionRecordService = (query) => {
  return request({
    url: '/safety/inspection/acceptance/record/delete',
    method: 'get',
    params: query,
  });
};

//分页查询安全检测验收记录列表
export const paginatedAcceptanceRecordList = (query) => {
  return request({
    url: '/safety/inspection/acceptance/record/queryPage',
    method: 'POST',
    data: query,
  });
};

//查询安全检测验收记录列表
export const queryInspectionRecord = (query) => {
  return request({
    url: '/safety/inspection/acceptance/record/queryList',
    method: 'POST',
    data: query,
  });
};
