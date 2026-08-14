import { request } from '@/utils/request';

//隐患类别
export async function getConfigList(params) {
  const { data } = await request({
    url: `/pd/category/config/queryList`,
    method: 'post',
    data: params,
  });
  return data;
}

// 查询隐患问题（问题下发）列表
export async function getParamProblemList(params) {
  const { data } = await request({
    url: `/system/paramProblem/list`,
    method: 'post',
    data: params,
  });
  return data;
}
// 查询隐患问题（问题下发）详情
export async function getParamProblemDetail(params) {
  const { data } = await request({
    url: `/system/paramProblem/${params}`,
    method: 'get',
  });
  return data;
}
//编辑隐患问题（问题下发）
export async function editParamProblem(params) {
  const { data } = await request({
    url: `/system/paramProblem`,
    method: 'put',
    data: params,
  });
  return data;
}

// 删除隐患问题（问题下发）
export async function deleteParamProblem(params) {
  const { data } = await request({
    url: `/system/paramProblem/${params}`,
    method: 'delete',
  });
  return data;
}

// 保存 和保存并下发
export async function addQuestion(params) {
  const { data } = await request({
    url: `/system/paramProblem/change`,
    method: 'post',
    data: params,
  });
  return data;
}
