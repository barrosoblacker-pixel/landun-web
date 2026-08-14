import { request } from '@/utils/request';
//会议通知-list
export async function getTrainingRecordsService(params) {
  const { data } = await request({
    url: '/meeting/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
//培训记录-详情
export async function detailTrainingRecordsService(params) {
    const { data } = await request({
      url: '/meeting/getDetail',
      method: 'get',
      params,
    })||{};
    return data;
  }
  //会议记录-详情
  export async function detailMeetingRecordsService(params) {
    const { data } = await request({
      url: '/meetingRecord/getDetail',
      method: 'get',
      params,
    })||{};
    return data;
  }