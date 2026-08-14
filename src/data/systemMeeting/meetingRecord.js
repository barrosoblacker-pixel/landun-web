import { request } from '@/utils/request';
//会议记录-list
export async function getMeetingRecordService(params) {
  const { data } = await request({
    url: '/meetingRecord/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
//会议记录-详情
export async function detailMeetingRecordService(params) {
    const { data } = await request({
      url: '/meetingRecord/getDetail',
      method: 'get',
      params,
    })||{};
    return data;
  }
  //会议记录-新增
  export async function addMeetingRecordService(params) {
    const { data } = await request({
      url: '/meetingRecord/add',
      method: 'post',
      data: params,
    });
    return data;
  }
  //会议记录-编辑
  export async function editMeetingRecordService(params) {
    const { data } = await request({
      url: '/meetingRecord/update',
      method: 'post',
      data: params,
    });
    return data;
  }
  //会议记录-删除
  export async function delMeetingRecordService(id) {
    const { data } = await request({
      url: `/meetingRecord/delete?id=${id}`,
      method: 'get',
    });
    return data;
  }