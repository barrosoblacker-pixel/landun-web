import { request } from '@/utils/request';
//获取帮助中心文章树
export async function getHelpCenterTreeApi(params) {
  const { data } = await request({
    url: '/sys/helpCenter/treeList',
    method: 'post',
    data: params,
  });
  return data;
}

//新增帮助中心
export async function addHelpCenterContentApi(params) {
  const { data } = await request({
    url: '/sys/helpCenter/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 编辑帮助中心
export async function editHelpCenterContentApi(params) {
  const { data } = await request({
    url: `/sys/helpCenter/update`,
    method: 'post',
    data: params,
  });
  return data;
}

// 删除
export async function delHelpCenterContentApi(params) {
  const { data } = await request({
    url: '/sys/helpCenter/delete',
    method: 'get',
    params,
  });
  return data;
}
// 上移
export async function moveUpHelpCenterContentApi(params) {
  const { data } = await request({
    url: '/sys/helpCenter/moveUp',
    method: 'get',
    params,
  });
  return data;
}
// 移动
export async function moveHelpCenterDirectoryApi(params) {
  const { data } = await request({
    url: '/sys/helpCenter/moveTo',
    method: 'get',
    params,
  });
  return data;
}
// 详情
export async function detailHelpCenterDirectoryApi(params) {
  const { data } = await request({
    url: '/sys/helpCenter/getDetail',
    method: 'get',
    params,
  });
  return data;
}


