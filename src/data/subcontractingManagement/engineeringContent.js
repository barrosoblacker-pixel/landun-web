import { request } from '@/utils/request';
//新增工程量清单
export async function agreementEngineeringAdd(params) {
  const { data } = await request({
    url: '/agreement/engineering/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 分页查询工程量清单
export async function agreementEngineeringQueryPage(params) {
  const { data } = await request({
    url: '/agreement/engineering/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除工程量清单
export async function agreementEngineeringDelete(params) {
  const { data } = await request({
    url: '/agreement/engineering/delete',
    method: 'get',
    params,
  });
  return data;
}
// 更新工程量清单
export async function agreementEngineeringUpdate(params) {
  const { data } = await request({
    url: '/agreement/engineering/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 详情查询工程量清单
export async function agreementEngineeringDetail(params) {
  const { data } = await request({
    url: '/agreement/engineering/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 导入工程量清单
export async function agreementEngineeringImport(params) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/agreement/engineering/importData',
    method: 'post',
    data: params,
  });
  return data;
}
