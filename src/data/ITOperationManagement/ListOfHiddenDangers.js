import { request } from '@/utils/request';

//新增隐患清单
export async function dangerListAdd(params) {
  const { data } = await request({
    url: '/dangerList/add',
    method: 'post',
    data: params,
  });
  return data;
}
//隐患清单列表
export async function dangerListList(params) {
  const { data } = await request({
    url: '/dangerList/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 隐患清单详情
export async function dangerListDetail(id) {
  const { data } = await request({
    url: `/dangerList/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
// 隐患的修改
export async function dangerListEdit(params) {
  const { data } = await request({
    url: '/dangerList/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 隐患的删除
export async function dangerListDelete(params) {
  const { data } = await request({
    url: '/dangerList/delete',
    method: 'post',
    data: params,
  });
  return data;
}
// 隐患的导入
export async function dangerListImportData(params) {
  const { data } = await request({
    // responseType: 'blob',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/dangerList/importData',
    method: 'post',
    data: params,
  });
  return data;
}
