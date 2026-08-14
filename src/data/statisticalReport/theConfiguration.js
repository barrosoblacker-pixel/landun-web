import { request } from '@/utils/request';
//新增填报配置
export async function srFieldLibraryAdd(params) {
  const { data } = await request({
    url: '/srReportConfig/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 编辑填报配置
export async function srReportConfigUpdate(params) {
  const { data } = await request({
    url: '/srReportConfig/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 详情填报配置
/**
 *
 * @param {id} params
 * @returns
 */
export async function srReportConfigDetail(params) {
  const { data } = await request({
    url: '/srReportConfig/getDetail',
    method: 'get',
    params,
  });
  return data;
}
// 删除填报配置
export async function srReportConfigDelete(params) {
  const { data } = await request({
    url: '/srReportConfig/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}
// 列表填报配置
export async function srReportConfigList(params) {
  const { data } = await request({
    url: '/srReportConfig/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 导出填报配置
/**
 *
 * @param {id} params
 * @returns
 */
export async function srReportConfigExport(params) {
  const { data } = await request({
    url: '/srReportConfig/export',
    method: 'post',
    data: params,
  });
  return data;
}
