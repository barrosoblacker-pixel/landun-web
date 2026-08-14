import { request } from '@/utils/request';

// 新增分项
export const addRiskUnit = (query) => {
  return request({
    url: '/riskUnit/add',
    method: 'POST',
    data: query,
  });
};

// 更新分项
export const updateRiskUnit = (query) => {
  return request({
    url: '/riskUnit/update',
    method: 'POST',
    data: query,
  });
};

// 删除风险评估
export const deleteRiskUnit = (query) => {
  return request({
    url: '/riskUnit/delete',
    method: 'GET',
    params: query,
  });
};

// 查询分项树列表
export const getRiskUnitList = (query) => {
  return request({
    url: '/riskUnit/queryList/tree',
    method: 'post',
    data: query,
  });
};
