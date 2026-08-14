import { request } from '@/utils/request';
//新增承包人
export async function agContractSupplierAdd(params) {
  const { data } = await request({
    url: '/agreement/agContractSupplier/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新承包人
export async function agContractSupplierUpdate(params) {
  const { data } = await request({
    url: '/agreement/agContractSupplier/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 详情
export async function agContractSupplierDetail(params) {
  const { data } = await request({
    url: '/agreement/agContractSupplier/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 列表
export async function agContractSupplierList(params) {
  const { data } = await request({
    url: '/agreement/agContractSupplier/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除承包人
export async function agContractSupplierDelete(params) {
  const { data } = await request({
    url: '/agreement/agContractSupplier/delete',
    method: 'get',
    params,
  });
  return data;
}
// 承包人导入
export async function agContractSupplierImport(params) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/agreement/agContractSupplier/importData',
    method: 'post',
    data: params,
  });
  return data;
}
