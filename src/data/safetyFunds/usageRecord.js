import { request } from '@/utils/request';
//分页获取使用记录
export async function getUseRecordList(params) {
  const { data } = await request({
    url: '/useRecord/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 新增使用记录清单
export async function addRecordList(params) {
  const { data } = await request({
    url: 'useRecord/addRecordList',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询使用清单详情
export async function getRecordListDetail(params) {
  const { data } = await request({
    url: 'useRecord/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 删除使用记录清单
export async function deleteRecordList(params) {
  const { data } = await request({
    url: 'useRecord/delete',
    method: 'get',
    params,
  });
  return data;
}
// 查询使用记录清单
export async function queryUseRecordList(params) {
  const { data } = await request({
    url: 'useRecord/queryUseRecordList',
    method: 'get',
    params,
  });
  return data;
}
// 新增记录
// export async function useRecordAdd(params) {
//   const { data } = await request({
//     url: 'useRecord/add',
//     method: 'post',
//     data: params,
//   });
//   return data;
// }
