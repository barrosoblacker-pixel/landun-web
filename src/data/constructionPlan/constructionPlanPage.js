import { request } from '@/utils/request';

// 查询父级单位列表
export async function getParentUnitList(params) {
  const { data } = await request({
    url: '/riskUnitWorkPlan/queryUnitList',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询分部和分项
export async function getQueryUnitWork(params) {
  const { data } = await request({
    url: '/riskUnitWorkPlan/queryUnitWork',
    method: 'post',
    data: params,
  });
  return data;
}
// 新增施工计划
export async function addriskUnitWorkPlan(params) {
  const { data } = await request({
    url: '/riskUnitWorkPlan/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 编辑施工计划
export async function editriskUnitWorkPlan(params) {
  const { data } = await request({
    url: '/riskUnitWorkPlan/update',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除施工计划
export async function delriskUnitWorkPlan(params) {
  const { data } = await request({
    url: '/riskUnitWorkPlan/delete',
    method: 'get',
    params,
  });
  return data;
}
// 获取关联的网格
export async function getAssociatedGrid(params) {
  const { data } = await request({
    url: '/riskUnitWorkPlan/unit/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
//分部，分项的开工和完成
export async function changeUnitWorkStatus(params) {
  const { data } = await request({
    url: '/riskUnitWorkPlan/changeUnitWorkStatus',
    method: 'post',
    data: params,
  });
  return data;
}

//工作台施工计划
export async function queryGridWorkPlan(params) {
  const { data } = await request({
    url: '/grid/mgmt/queryGridWorkPlanGztVo',
    method: 'post',
    data: params,
  });
  return data;
}

//查询当前在场信息
export async function queryInInfo(params) {
  const { data } = await request({
    url: '/riskUnitWorkPlan/queryInInfo',
    method: 'post',
    data: params,
  });
  return data;
}

//查询单位开始结束天气情况
export async function queryOrgWeather(params) {
  const { data } = await request({
    url: '/riskUnitWorkPlan/queryOrgWeather',
    method: 'post',
    data: params,
  });
  return data;
}
