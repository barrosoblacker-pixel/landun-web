import { request } from '@/utils/request';

// 网格管理(旧接口)
export async function getGridCardList(params) {
  const { data } = await request({
    url: `/grid/mgmt/list`,
    method: 'post',
    data: params,
  });
  return data;
}
export async function addGridCardlist(params) {
  const { data } = await request({
    url: `/grid/mgmt/add`,
    method: 'post',
    data: params,
  });
  return data;
}
export async function editGridCardlist(params) {
  const { data } = await request({
    url: `/grid/mgmt/edit`,
    method: 'put',
    data: params,
  });
  return data;
}
export async function deleteGridCardlist(params) {
  const { data } = await request({
    url: `/grid/mgmt/delete`,
    method: 'post',
    data: params,
  });
  return data;
}
// 查询网格管理配置
export async function configList(params) {
  const { data } = await request({
    url: `/grid/config/list`,
    method: 'post',
    data: params,
  });
  return data;
}
// 新增网格管理配置
export async function addConfig(params) {
  const { data } = await request({
    url: `/grid/config/add`,
    method: 'post',
    data: params,
  });
  return data;
}
// 更新网格管理配置
export async function editConfig(params) {
  const { data } = await request({
    url: `/grid/config/edit`,
    method: 'put',
    data: params,
  });
  return data;
}
// 网格配置复制
export async function copyConfig(params) {
  const { data } = await request({
    url: `/grid/config/copy`,
    method: 'get',
    params,
  });
  return data;
}

// 新增网格管理-施工计划
export async function addPlan(params) {
  const { data } = await request({
    url: `/grid/plan/add`,
    method: 'post',
    data: params,
  });
  return data;
}
// edit网格管理-施工计划
export async function editPlan(params) {
  const { data } = await request({
    url: `/grid/plan/edit`,
    method: 'put',
    data: params,
  });
  return data;
}
// 查询网格管理-施工计划
export async function getPlanList(params) {
  const { data } = await request({
    url: `/grid/plan/list`,
    method: 'post',
    data: params,
  });
  return data;
}

export async function getGridTabList(params) {
  const { data } = await request({
    url: `/project/orgList`,
    method: 'get',
    params,
  });
  return data;
}
export async function getExpertList(params) {
  const { data } = await request({
    url: '/identity/getIdentityPage',
    method: 'post',
    data: params,
  });
  return data;
}
export async function getPlanDetailsList(params) {
  const { data } = await request({
    url: '/grid/plan/details',
    method: 'get',
    params,
  });
  return data;
}
// 获取专项施工方案
export async function getBscSpecialSchemeList(params) {
  const { data } = await request({
    url: '/system/bscSpecialScheme/page',
    method: 'POST',
    data: params,
  });
  return data;
}
//获取施工班组
export async function getWorkCrewList(params) {
  const { data } = await request({
    url: '/workCrew/list',
    method: 'post',
    data: params,
  });
  return data;
}

// 删除施工计划
export async function delPla(params) {
  const { data } = await request({
    url: '/grid/plan/delete',
    method: 'delete',
    params,
  });
  return data;
}

//  网格责任人 ----------------------------------------------------------------------------------------------------------------------------------------

// 查询右侧网格责任人
export async function queryGridPersonList(params) {
  const { data } = await request({
    url: '/grid/mgmt/group/detail/queryList',
    method: 'POST',
    data: params,
  });
  return data;
}

// 提交保存网格网格责任人
export async function subGridPersons(params) {
  const { data } = await request({
    url: '/grid/mgmt/group/detail/sub',
    method: 'POST',
    data: params,
  });
  return data;
}

// 查询左侧网格管理组
export async function queryGroupList(params) {
  const { data } = await request({
    url: '/grid/mgmt/group/list',
    method: 'POST',
    data: params,
  });
  return data;
}

// 删除左侧网格管理分组
export async function deleteGroupList(params) {
  const { data } = await request({
    url: '/grid/mgmt/group/delete',
    method: 'POST',
    data: params,
  });
  return data;
}

// 更新网格管理分组
export async function editGroupList(params) {
  const { data } = await request({
    url: '/grid/mgmt/group/edit',
    method: 'PUT',
    data: params,
  });
  return data;
}

// 新增网格管理分组
export async function addGroupList(params) {
  const { data } = await request({
    url: '/grid/mgmt/group/add',
    method: 'POST',
    data: params,
  });
  return data;
}

// 网格划分 ----------------------------------------------------------------------------------------------------------------------------------------

// 查询网格管理列表(新接口)
export async function queryGridList(params) {
  const { data } = await request({
    url: '/grid/mgmt/newlist',
    method: 'POST',
    data: params,
  });
  return data;
}

// 查看详情
export async function queryDetail(id) {
  const { data } = await request({
    url: `/grid/mgmt/getDetail?id=${id}`,
    method: 'GET',
  });
  return data;
}
