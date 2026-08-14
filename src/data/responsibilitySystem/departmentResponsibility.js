import { request } from '@/utils/request';
//部门责任制-list
export async function getDepartmentResService(params) {
  const { data } = await request({
    url: '/system/bscDepartmentLiability/page',
    method: 'post',
    data: params,
  });
  return data;
}
//部门责任制-详情
export async function detailDepartmentResService(params) {
  const { data } =
    (await request({
      url: '/system/bscDepartmentLiability/info',
      method: 'get',
      params,
    })) || {};
  return data;
}
//部门责任制-新增
export async function addDepartmentResService(params) {
  const { data } = await request({
    url: '/system/bscDepartmentLiability/add',
    method: 'post',
    data: params,
  });
  return data;
}
//部门责任制-编辑
export async function editDepartmentResService(params) {
  const { data } = await request({
    url: '/system/bscDepartmentLiability/edit',
    method: 'post',
    data: params,
  });
  return data;
}
//部门责任制-删除
export async function delDepartmentResService(id) {
  const { data } = await request({
    url: `/system/bscDepartmentLiability/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}
//部门责任制-文字替换
export async function updateTextDepartmentResService(params) {
  const { data } = await request({
    url: '/system/bscDepartmentLiability/trans',
    method: 'post',
    data: params,
  });
  return data;
}
