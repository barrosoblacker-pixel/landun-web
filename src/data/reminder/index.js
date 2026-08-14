// 提醒事项
import { request } from '@/utils/request';
// 提醒事项-事项程度统计。饼图
export async function statisticsWarnUrgency(params) {
  const { data } = await request({
    url: '/orgWarn/statistics/warnUrgency',
    method: 'post',
    data: params,
  });
  return data;
}
//事项统计。柱状图
export async function statisticsWarnItems(params) {
  const { data } = await request({
    url: '/orgWarn/statistics/warnItems',
    method: 'post',
    data: params,
  });
  return data;
}
// 提醒事项-事项统计列表
export async function searchWarnItemsList(params) {
  const { data } = await request({
    url: '/orgWarn/statistics/warnUrgency/list',
    method: 'post',
    data: params,
  });
  return data;
}
//项目级事项程度统计 柱状图（项目）
export async function statisticsWarnUrgencyProject(params) {
  const { data } = await request({
    url: '/orgWarn/statistics/warnItems/project',
    method: 'post',
    data: params,
  });
  return data;
}
// 参建三方工作台数据统计
export async function statisticsWorkTable(params) {
  const { data } = await request({
    url: '/orgWarn/statistics/workTable',
    method: 'post',
    data: params,
  });
  return data;
}
