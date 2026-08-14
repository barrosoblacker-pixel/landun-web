// 资料管理及项目动态
import { request } from '@/utils/request';
/**
 * 公共首页查询资料-模糊查询
 * @param data
 * @returns {*}
 */
export async function searchDataInfo(params) {
  const { data } = await request({
    url: '/sysIndex/search',
    method: 'post',
    data: params,
  });
  return { data: data.data };
}
/**
 * 公共首页查询资料-根据排序规则查询
 * @param data
 * @returns {*}
 */
export async function searchDataInfoBySort(params) {
  const { data } = await request({
    url: '/sysIndex/list',
    method: 'post',
    data: params,
  });
  return { data: data.data };
}
/**
 * 公共首页查询资料详情
 * @param data
 * @returns {*}
 */
export async function searchDataInfoDetailService(id, type) {
  const { data } = await request({
    url: '/sysIndex/' + id + '/' + type,
    method: 'get',
  });
  return data;
}
/**
 * 查询天气数据
 * @param data
 * @returns {*}
 */
export async function searchWeatherService() {
  const { data } = await request({
    url: '/workbench/getWeather',
    method: 'get',
  });
  return data;
}
/**
 * 管理后台查询法律法规-list
 * @param data
 * @returns {*}
 */
export async function searchLawListService(params) {
  const { data } = await request({
    url: '/system/law/list',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 管理后台新增法律法规
 * @param data
 * @returns {*}
 */
export async function addLawService(params) {
  const { data } = await request({
    url: '/system/law/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 管理后台编辑法律法规
 * @param data
 * @returns {*}
 */
export async function editLawService(params) {
  const { data } = await request({
    url: '/system/law/edit',
    method: 'put',
    data: params,
  });
  return data;
}
/**
 * 管理后台删除法律法规
 * @param data
 * @returns {*}
 */
export async function delLawService(ids) {
  const { data } = await request({
    url: '/system/law/' + ids,
    method: 'DELETE',
  });
  return data;
}
/**
 * 管理后台法律法规详情
 * @param data
 * @returns {*}
 */
export async function lawDetailService(id) {
  const { data } = await request({
    url: '/system/law/' + id,
    method: 'get',
  });
  return data;
}
/**
 *
 *
 * ---------标准规范---------
 *
 *
 *
 */
/**
 * 管理后台-查询标准规范列表
 * @param data
 * @returns {*}
 */
export async function searchStandardService(params) {
  const { data } = await request({
    url: '/system/specification/list',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 管理后台-新增标准规范
 * @param data
 * @returns {*}
 */
export async function addStandardService(params) {
  const { data } = await request({
    url: '/system/specification/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 管理后台-编辑标准规范
 * @param data
 * @returns {*}
 */
export async function editStandardService(params) {
  const { data } = await request({
    url: '/system/specification/edit',
    method: 'put',
    data: params,
  });
  return data;
}
/**
 * 管理后台-标准规范详情
 * @param data
 * @returns {*}
 */
export async function detailStandardService(id) {
  const { data } = await request({
    url: '/system/specification/' + id,
    method: 'get',
  });
  return data;
}
/**
 * 管理后台删除标准规范
 * @param data
 * @returns {*}
 */
export async function delStandardService(ids) {
  const { data } = await request({
    url: '/system/specification/' + ids,
    method: 'DELETE',
  });
  return data;
}
/**
 *
 * --------项目动态--------
 *
 *
 */
/**
 * 管理后台查询项目动态-list
 * @param data
 * @returns {*}
 */
export async function searchIndustryNewsListService(params) {
  const { data } = await request({
    url: '/system/sysIndustryDynamics/list',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 管理后台新增项目动态
 * @param data
 * @returns {*}
 */
export async function addIndustryNewsService(params) {
  const { data } = await request({
    url: '/system/sysIndustryDynamics/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 管理后台编辑项目动态
 * @param data
 * @returns {*}
 */
export async function editIndustryNewsService(params) {
  const { data } = await request({
    url: '/system/sysIndustryDynamics/edit',
    method: 'put',
    data: params,
  });
  return data;
}
/**
 * 管理后台删除项目动态
 * @param data
 * @returns {*}
 */
export async function delIndustryNewsService(ids) {
  const { data } = await request({
    url: '/system/sysIndustryDynamics/' + ids,
    method: 'DELETE',
  });
  return data;
}
/**
 * 管理后台项目动态详情
 * @param data
 * @returns {*}
 */
export async function industryNewsDetailService(id) {
  const { data } = await request({
    url: '/system/sysIndustryDynamics/' + id,
    method: 'get',
  });
  return data;
}
/**
 *
 *
 *
 * ---------------教育视频---------------
 *
 *
 *
 *
 *
 */
/**
 * 公共首页查询教育视频-list
 * @param data
 * @returns {*}
 */
export async function searchHomeVideoListService(params) {
  const { data } = await request({
    url: '/sysIndex/limtList',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 管理后台查询教育视频-list
 * @param data
 * @returns {*}
 */
export async function searchEduVideoListService(params) {
  const { data } = await request({
    url: '/system/sysEducationVideo/list',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 管理后台新增教育视频
 * @param data
 * @returns {*}
 */
export async function addEduVideoService(params) {
  const { data } = await request({
    url: '/system/sysEducationVideo/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 管理后台编辑教育视频
 * @param data
 * @returns {*}
 */
export async function editEduVideoService(params) {
  const { data } = await request({
    url: '/system/sysEducationVideo/edit',
    method: 'put',
    data: params,
  });
  return data;
}
/**
 * 管理后台删除教育视频
 * @param data
 * @returns {*}
 */
export async function delEduVideoService(ids) {
  const { data } = await request({
    url: '/system/sysEducationVideo/' + ids,
    method: 'DELETE',
  });
  return data;
}
/**
 * 管理后台教育视频详情
 * @param data
 * @returns {*}
 */
export async function eduVideoDetailService(id) {
  const { data } = await request({
    url: '/system/sysEducationVideo/' + id,
    method: 'get',
  });
  return data;
}
/**
 * 获取最新的app版本
 * @param params
 * @returns {*}
 */
export async function appVersionGetLast(name) {
  const { data } = await request({
    // url: `/orgPerson/getDetail?id=${id}`,
    url: `/appVersion/getLast?name=${name}`,
    method: 'get',
  });
  return data;
}

/**
 * 项目里面的模糊查询数据信息-list
 * @param data
 * @returns {*}
 */
export async function queryKeyWordsList(params) {
  const { data } = await request({
    url: '/search/queryKeyWords',
    method: 'post',
    data: params,
  });
  return data;
}
