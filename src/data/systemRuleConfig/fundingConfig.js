import { request } from '@/utils/request';

// 新增或更新安全经费审核配置
export async function addFundingConfig(params) {
  const { data } = await request({
    url: `se/audit/config/addOrUpdate`,
    method: 'post',
    data: params,
  });
  return data;
}
// 查询安全经费审核配置
export async function queryFundingConfig(params) {
  const { data } = await request({
    url: `se/audit/config/queryList`,
    method: 'post',
    data: params,
  });
  return data;
}
// 批量删除配置
export async function delFundingConfig(params) {
  const { data } = await request({
    url: `se/audit/config/deleteBatch`,
    method: 'post',
    data: params,
  });
  return data;
}
// 根据审核类型查询标段/监管单位信息
export async function queryOrgByTypeFundingConfig(params) {
  const { data } = await request({
    url: `se/audit/config/queryOrgByType`,
    method: 'get',
    params: params,
  });
  return data;
}
