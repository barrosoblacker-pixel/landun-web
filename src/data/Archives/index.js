import { request } from '@/utils/request';

//人员库人员列表
export async function personInventoryQueryPage(params) {
  const { data } = await request({
    url: '/personInventory/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 人员库人员详情
export async function personInventoryGetDetail(params) {
  const { data } = await request({
    url: `/personInventory/getDetail?id=${params}`,
    method: 'get',
  });
  return data;
}

// 人员库人员导入
export async function getPersonInventorylImport(params) {
  const { data } = await request({
    // responseType: 'blob',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: 'personInventory/importData',
    method: 'post',
    data: params,
  });
  return data;
}
//人员库人员的批量删除
export async function deletePersonInventoryBatch(params) {
  const { data } = await request({
    url: '/personInventory/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}
// 人员库人员删除
export async function personInventoryDelete(params) {
  const { data } = await request({
    url: 'personInventory/delete',
    method: 'get',
    params,
  });
  return data;
}
// 查询人员库的人员详情
export async function personInventoryDetails(params) {
  const { data } = await request({
    url: 'personInventory/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 修改人员数据库的人员
export async function personInventoryUpdate(params) {
  const { data } = await request({
    url: 'personInventory/update',
    method: 'post',
    data: params,
  });
  return data;
}
