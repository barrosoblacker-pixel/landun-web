import { request } from '@/utils/request';

/**
 *查询监管单位树集合
 */
export async function supervisionTree(params) {
  const { data } = await request({
    // url: '/supervision/queryTreeList',
    url: '/supervision/dataLimit/tree',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 查询项目信息集合
 */
export async function projectQuery(params) {
  const { data } = await request({
    url: '/project/queryList',
    // url: '/supervision/queryDataLimitProjectList',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 新查询项目信息集合
 */
export async function newProjectQuery(params) {
  const { data } = await request({
    // url: '/project/queryList',
    url: '/supervision/queryDataLimitProjectList',
    method: 'get',
    params,
  });
  return data;
}
/**
 * 监管单位关联项目
 */
export async function relateProject(params) {
  const { data } = await request({
    url: '/supervision/relateProject',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 项目解除关联
 */
export async function disRelateProject(params) {
  const { data } = await request({
    url: '/supervision/disRelateProject',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除监管单位
export async function supervisionDelete(params) {
  const { data } = await request({
    url: `/supervision/delete`,
    method: 'get',
    params,
  });
  return data;
}
/**
 * 更新监管单位
 */
export async function supervisionUpdate(params) {
  const { data } = await request({
    url: '/supervision/update',
    method: 'post',
    data: params,
  });
  return data;
}
//项目监管。 企业监管 新增
export async function supervisionAdd(params) {
  const { data } = await request({
    url: '/supervision/add',
    method: 'post',
    data: params,
  });
  return data;
}

//查询监管单位列表
export async function goSupervisionList(params) {
  const { data } = await request({
    url: '/supervision/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
// 项目监管进行关联 项目列表
export async function supervisionRelate(params) {
  const { data } = await request({
    url: '/project/supervision/relate',
    method: 'post',
    data: params,
  });
  return data;
}
// 查询项目监管树结构
export async function supervisionQueryTreee(params) {
  const { data } = await request({
    url: '/project/supervision/queryTree',
    method: 'post',
    data: params,
  });
  return data;
}
//解除项目监管的关联
export async function supervisionDisRelate(params) {
  const { data } = await request({
    url: '/project/supervision/disRelate',
    method: 'post',
    data: params,
  });
  return data;
}

// 查寻项目已关联单位
export async function querySupervisionRelates(params) {
  const { data } = await request({
    url: `project/supervision/querySupervisionRelates`,
    method: 'get',
    params,
  });
  return data;
}
//查询已关联的项目管理
export async function queryProjectRelates(params) {
  const { data } = await request({
    url: `project/supervision/queryProjectRelates`,
    method: 'get',
    params,
  });
  return data;
}
//查询企业项目管理
export async function queryEnterpriseProjectRelates(params) {
  const { data } = await request({
    url: `enterprise/supervision/queryProjectRelates`,
    method: 'get',
    params,
  });
  return data;
}

//企业监管的关联add
export async function enterpriseSupervisionAdd(params) {
  const { data } = await request({
    url: 'enterprise/supervision/relate',
    method: 'post',
    data: params,
  });
  return data;
}
// 企业监管的解除关联
export async function enterpriseSupervisionDisRelate(params) {
  const { data } = await request({
    url: 'enterprise/supervision/disRelate',
    method: 'post',
    data: params,
  });
  return data;
}
// 企业监管树结构列表
export async function enterpriseSupervisionQueryTreee(params) {
  const { data } = await request({
    url: 'enterprise/supervision/queryTree',
    method: 'post',
    data: params,
  });
  return data;
}
//查询企业已关联的项目
export async function queryEnterpriseSupervisionRelates(params) {
  const { data } = await request({
    url: `enterprise/supervision/queryOrgRelates`,
    method: 'get',
    params,
  });
  return data;
}
