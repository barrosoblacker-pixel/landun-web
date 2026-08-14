import { request } from '@/utils/request';
//新增分包人
export async function agreementAgSubcontractSupplierAdd(params) {
  const { data } = await request({
    url: '/agreement/agSubcontractSupplier/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 更新分包人
export async function agreementAgSubcontractSupplierUpdate(params) {
  const { data } = await request({
    url: '/agreement/agSubcontractSupplier/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除分包人
export async function agreementAgSubcontractSupplierDelete(params) {
  const { data } = await request({
    url: '/agreement/agSubcontractSupplier/delete',
    method: 'get',
    params,
  });
  return data;
}
// 列表
export async function agreementAgSubcontractSupplierList(params) {
  const { data } = await request({
    url: '/agreement/agSubcontractSupplier/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 详情
export async function agreementAgSubcontractSupplierDetail(params) {
  const { data } = await request({
    url: '/agreement/agSubcontractSupplier/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 分包人导入
export async function agreementAgSubcontractSupplierImport(params) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/agreement/agSubcontractSupplier/importData',
    method: 'post',
    data: params,
  });
  return data;
}
