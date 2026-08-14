import { request } from '@/utils/request';

// 较大风险-list
export const getGreaterRiskService = (query) => {
  return request({
    url: '/identify/import/queryPage',
    method: 'post',
    data: query,
  });
};

// 新增上报
export const addGreaterRiskService = (query) => {
  return request({
    url: '/identify/import/add',
    method: 'post',
    data: query,
  });
}
// 修改上报内容
export const updateGreaterRiskService = (query) => {
  return request({
    url: '/identify/import/update',
    method: 'post',
    data: query,
  });
};
//批量删除上报内容
export const deleteGreaterRiskService = (query) => {
  return request({
    url: '/identify/import/delete/batch',
    method: 'post',
    data: query,
  });
};

// 上报详情
export const infoGreaterRiskService = (query) => {
  return request({
    url: '/identify/import/getDetail',
    method: 'get',
    params: query,
  });
};
//较大风险台账导出
export const exportGreaterRiskService = (query) => {
  return request({
    url: '/identify/import/export',
    method: 'post',
    data: query,
  });
};