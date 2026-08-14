import { request } from '@/utils/request';

// 检查记录-list
export const getCheckRecordService = (query) => {
  return request({
    url: '/bscInspectionRecord/page/list',
    method: 'post',
    data: query,
  });
};

// 新增检查记录
export const addCheckRecordService = (query) => {
  return request({
    url: '/bscInspectionRecord/add',
    method: 'post',
    data: query,
  });
};

// 修改检查记录内容
export const updateCheckRecordService = (query) => {
  return request({
    url: '/bscInspectionRecord/update',
    method: 'PUT',
    data: query,
  });
};

//删除检查记录内容
export const deleteCheckRecordService = (query) => {
  return request({
    url: '/bscInspectionRecord/delete',
    method: 'post',
    data: query,
  });
};

// 检查记录详情
export const infoCheckRecordService = (query) => {
  return request({
    url: '/bscInspectionRecord/details',
    method: 'post',
    data: query,
  });
};

//查询检查记录对应模板
export const queryTemplateExportList = (query) => {
  return request({
    url: '/bscInspectionRecord/templateExportList',
    method: 'post',
    data: query,
  });
};

// 下发检查通报
export const updateCircular = (query) => {
  return request({
    url: '/bscInspectionRecord/updateCircular',
    method: 'PUT',
    data: query,
  });
};
