import { request } from '@/utils/request';

// 检查问题库列表查询
export async function getAllReviewList(params) {
  const { data } = await request({
    url: '/system/Rectification/allReviewList',
    method: 'post',
    data: params,
  });
  return data;
}

export async function exportCheckQuestion(params) {
  const { data } = await request({
    url: '/system/Rectification/allReviewList/export',
    method: 'post',
    data: params,
  });
  return data;
}
