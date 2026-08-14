// 安全经费清单
import { request } from '@/utils/request';
/**
 * 新增安全经费清单
 * @param data
 * @returns {*}
 */
export async function addSafetyFundList(params) {
  const { data } = await request({
    url: '/safetyExpenditure/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 条件查询安全经费清单
 * @param data
 * @returns {*}
 */
export async function queryList(params) {
  const { data } = await request({
    url: '/safetyExpenditure/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 删除安全经费清单
 * @param data
 * @returns {*}
 */
export async function deleteSafetyFundList(id) {
  const { data } = await request({
    url: `/safetyExpenditure/delete?id=${id}`,
    method: 'get',
  });
  return data;
}

/**
 * 查询安全经费清单详情
 */
export async function safetyFundListDetail(id) {
  const { data } = await request({
    url: `/safetyExpenditure/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 更新安全经费清单
 */
export async function updateSafetyFundList(params) {
  const { data } = await request({
    url: '/safetyExpenditure/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 条件查询安全经费使用记录饼图统计
 */
export async function queryPieChart(params) {
  const { data } = await request({
    url: '/safetyExpenditure/pieChart',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 条件查询安全经费使用记录柱状图统计(审核时间维度)
 */
export async function queryBarChart(params) {
  const { data } = await request({
    url: '/safetyExpenditure/barChart',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 批量删除
 */
export async function deleteBatch(params) {
  const { data } = await request({
    url: '/safetyExpenditure/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 初始化项目安全经费清单
 */
export async function addProjectList(params) {
  const { data } = await request({
    url: `/safetyExpenditure/addProjectList`,
    method: 'get',
    params: params,
  });
  return data;
}

/**
 * 条件查询安全经费细则
 */
export async function queryStatisticDetail(params) {
  const { data } = await request({
    url: `/safetyExpenditure/statisticDetail`,
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 导入安全经费清单
 */
export async function importList(params) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/safetyExpenditure/importExpenditureList',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 设置是否启用
 */
export async function updateType(params) {
  const { data } = await request({
    url: `/safetyExpenditure/updateType`,
    method: 'post',
    data: params,
  });
  return data;
}
