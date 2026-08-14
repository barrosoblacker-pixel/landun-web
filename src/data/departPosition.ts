import { request } from '@/utils/request';
import type { PostType, DepartPositionType } from '@/components/biz/DepartmentPosition/departPositionTypes';
type Nullable<T> = T | null | undefined;
/**
 * 获取部门岗位列表
 * @param query
 * @returns {*}
 */
export async function getDepartmentPostTree(params?: { orgId?: string; isShowAll: boolean; supervisionId?: string }) {
  return request<ApiResult<DepartPositionType[]>>({
    url: '/depart/list',
    method: 'get',
    params,
  });
}
/**
 * 删除部门
 * @param departmentId
 */
export const delDepartment = (departmentIds: Nullable<string | number> | string[] | number[]) => {
  return request<ApiResult<object>>({
    url: '/depart/' + departmentIds,
    method: 'delete',
  });
};
/**
 * 新增部门
 * @param data
 */
export function addDepartment(data: DepartPositionType) {
  return request<ApiResult<object>>({
    url: '/depart/add',
    method: 'post',
    data: data,
  });
}

/**
 * 修改部门
 * @param data
 */
export const updateDepartment = (data: DepartPositionType) => {
  return request({
    url: '/depart/update',
    method: 'put',
    data: data,
  });
};
// 新增岗位
export function addPost(data: PostType) {
  return request<ApiResult<object>>({
    url: '/post/add',
    method: 'post',
    data: data,
  });
}

// 修改岗位
export function updatePost(data: PostType) {
  return request<ApiResult<object>>({
    url: '/post/edit',
    method: 'put',
    data: data,
  });
}

// 删除岗位
export function delPost(postId: Nullable<string | number>) {
  return request<ApiResult<object>>({
    url: '/post/' + postId,
    method: 'delete',
  });
}
