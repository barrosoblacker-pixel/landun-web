import { request } from '@/utils/request';
import type { SysWorkCrewVo } from './typeBidSectionGroup';

/**
 * 查询施工/班组列表
 */
export async function getWorkCrewList(params?: SysWorkCrewVo) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await request<ApiResult<Array<any>>>({
    url: '/workCrew/list',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增
 */
export async function addWorkCrew(params?: SysWorkCrewVo) {
  const { data } = await request({
    url: '/workCrew/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 查看
 */
export async function detailWorkCrew(workCrewId?: string | number) {
  const { data } = await request({
    url: `/workCrew/detail/${workCrewId}`,
    method: 'get',
  });
  return data;
}

/**
 * 编辑
 */
export async function editWorkCrew(params?: SysWorkCrewVo) {
  const { data } = await request({
    url: '/workCrew/edit',
    method: 'put',
    data: params,
  });
  return data;
}

/**
 * 删除
 */
export async function deleteWorkCrew(params?: SysWorkCrewVo) {
  const { data } = await request({
    url: '/workCrew/delete',
    method: 'post',
    data: params,
  });
  return data;
}
