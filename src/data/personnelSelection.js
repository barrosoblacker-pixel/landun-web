import { request } from '@/utils/request';
//项目下标段-list
export async function getSectionByProjectService(params) {
  const { data } = await request({
    url: '/org/queryForComponent',
    method: 'post',
    data: params,
  });
  return data;
}
//意见反馈-回复
export function replyFeedbackService(params) {
  return request({
    url: '/system/feedBack/replyFeedBack',
    method: 'post',
    data: params,
  });
}