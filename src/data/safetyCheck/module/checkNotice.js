import { request } from '@/utils/request';

// 分页查询检查通知
export async function checkNoticeQuetyPage(query) {
  const { data } = await request({
    url: '/inspection/notice/queryPage',
    method: 'post',
    data: query,
  });
  return data;
}

// 检查通知详情
export async function checkNoticeDetails(id) {
  const { data } = await request({
    url: `/inspection/notice/details/${id}`,
    method: 'post',
    data: {},
  });
  return data;
}

// 新增检查通知
export async function checkNoticeAdd(query) {
  const { data } = await request({
    url: '/inspection/notice/add',
    method: 'post',
    data: query,
  });
  return data;
}

// 编辑检查通知
export async function checkNoticeEdit(query) {
  const { data } = await request({
    url: '/inspection/notice/edit',
    method: 'post',
    data: query,
  });
  return data;
}

// 删除检查通知
export async function checkNoticeDelete(query) {
  const { data } = await request({
    url: '/inspection/notice/delete',
    method: 'post',
    data: query,
  });
  return data;
}

// 批量取消检查通知
export async function checkNoticeCancel(query) {
  const { data } = await request({
    url: '/inspection/notice/cancel',
    method: 'post',
    data: query,
  });
  return data;
}
