import { request } from '@/utils/request';
// 查询会议记录
export async function meetingRecordQueryPageForType(params) {
  const { data } = await request({
    url: '/meetingRecord/queryPageForType',
    method: 'post',
    data: params,
  });
  return data;
}

//会议通知-list
export async function getMeetingNoticeService(params) {
  const { data } = await request({
    url: '/meeting/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
//会议通知-详情
export async function detailMeetingNoticeService(params) {
  const { data } =
    (await request({
      url: '/meeting/getDetail',
      method: 'get',
      params,
    })) || {};
  return data;
}
//会议通知-新增
export async function addMeetingNoticeService(params) {
  const { data } = await request({
    url: '/meeting/add',
    method: 'post',
    data: params,
  });
  return data;
}
//会议通知-编辑
export async function editMeetingNoticeService(params) {
  const { data } = await request({
    url: '/meeting/update',
    method: 'post',
    data: params,
  });
  return data;
}
//会议通知-删除
export async function delMeetingNoticeService(id) {
  const { data } = await request({
    url: `/meeting/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
//会议通知-变更
export async function changeMeetingNoticeService(params) {
  const { data } = await request({
    url: '/meeting/change',
    method: 'post',
    data: params,
  });
  return data;
}
//会议通知-取消
export async function cancelMeetingNoticeService(params) {
  const { data } = await request({
    url: '/meeting/cancel',
    method: 'get',
    params,
  });
  return data;
}
//会议通知-下发
export async function sendMeetingNoticeService(params) {
  const { data } = await request({
    url: '/meeting/sendNotice',
    method: 'post',
    data: params,
  });
  return data;
}
//会议通知-查询业务关联列表
export async function getRelatedBusListService(params) {
  const { data } = await request({
    url: '/meeting/queryRelateBusiness',
    method: 'post',
    data: params,
  });
  return data;
}
