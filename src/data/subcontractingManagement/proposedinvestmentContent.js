import { request } from '@/utils/request';
//新增拟投入主要管理人员
export async function agreementPersonAdd(params) {
  const { data } = await request({
    url: '/agreement/person/add',
    method: 'post',
    data: params,
  });
  return data;
}
//删除拟投入主要管理人员
export async function agreementPersonDelete(params) {
  const { data } = await request({
    url: '/agreement/person/delete',
    method: 'get',
    params,
  });
  return data;
}
//查询拟投入主要管理人员分页
export async function agreementPersonQueryPage(params) {
  const { data } = await request({
    url: '/agreement/person/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
//更新拟投入主要管理人员
export async function agreementPersonUpdate(params) {
  const { data } = await request({
    url: '/agreement/person/update',
    method: 'post',
    data: params,
  });
  return data;
}
//查询拟投入主要管理人员详情
export async function agreementPersonDetail(params) {
  const { data } = await request({
    url: '/agreement/person/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 导入拟投入主要管理人员
export async function agreementPersonImport(params) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/agreement/person/importData',
    method: 'post',
    data: params,
  });
  return data;
}
