// 数据大屏
import { request } from '@/utils/request';
/**
 * 大屏抬头标段统计数据
 */
export async function screenOrgTitle(params) {
  const { data } = await request({
    url: '/bs/dashBoard/statistics/orgTitle',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 大屏作业人员统计数据
 */
export async function personnelStatistics(params) {
  const { data } = await request({
    url: '/bs/dashBoard/statistics/person',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 大屏检查问题柱状图
 * @param data
 * @returns {*}
 */
export async function checkProblemBar(params) {
  const { data } = await request({
    url: `/bs/dashBoard/statistics/check/problem/bar`,
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 大屏检查问题列表数据
 */
export async function checkProblemList(params) {
  const { data } = await request({
    url: `/bs/dashBoard/statistics/check/problem/list`,
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 安全生产详情
 */
export async function safetyProduceDetails(params) {
  const { data } = await request({
    url: '/bs/dashBoard/statistics/safety/produce/details',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 大屏船机设备统计数据
 */
export async function deviceStatistics(params) {
  const { data } = await request({
    url: '/bs/dashBoard/statistics/device',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 大屏较大以上风险饼图
 */
export async function higherRiskPie(params) {
  const { data } = await request({
    url: '/bs/dashBoard/statistics/higherRisk/pie',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 大屏较大以上风险列表
 */
export async function higherRiskList(params) {
  const { data } = await request({
    url: '/bs/dashBoard/statistics/higherRisk/list',
    method: 'post',
    data: params,
  });
  return data;
}
