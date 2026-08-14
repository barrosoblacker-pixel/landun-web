import { request } from '@/utils/request';

export async function getTableListService(params) {
  const { data } = await request({
    url: '/abnormalAccount/loginLog/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}

export async function abnormalAccount() {
  const { data } = await request({
    url: '/abnormalAccount/queryAccountNum',
    method: 'get',
  });
  return data;
}
export async function abnormalAccountEcharts() {
  const { data } = await request({
    url: '/abnormalAccount/queryStatistics',
    method: 'get',
  });
  return data;
}

// 取消监控
export async function cancelMonitoring(params) {
  const { data } = await request({
    url: '/abnormalAccount/cancelImportance',
    method: 'post',
    data: params,
  });
  return data;
}
// 重点监控
export async function importanceMonitoring(params) {
  const { data } = await request({
    url: '/abnormalAccount/batchAddImportance',
    method: 'post',
    data: params,
  });
  return data;
}
