import { request } from '@/utils/request';
//会议统计-list
export async function getMeetingBarChartService(params) {
    const { data } = await request({
      url: '/meeting/statistics/barChart',
      method: 'post',
      data: params,
    });
    return data;
  }
//   会议占比
  export async function getMeetingPieChartService(params) {
    const { data } = await request({
      url: '/meeting/statistics/pieChart',
      method: 'post',
      data: params,
    });
    return data;
  }