import { request } from '@/utils/request';
import type { FireProtectionPlan } from './typePreventionTechnology';

/**
 * 查询防火技术方案列表
 */
export async function getFirePrevTechList(params?: FireProtectionPlan) {
  const { data } = await request({
    url: '/fireProtectionPlan/list',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增
 */
export async function addFirePrevTech(params?: FireProtectionPlan) {
  const { data } = await request({
    url: '/fireProtectionPlan/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 详情
 */
export async function detailFirePrevTech(planId?: string | number) {
  const { data } = await request({
    url: `/fireProtectionPlan/detail/${planId}`,
    method: 'get',
  });
  return data;
}

/**
 * 编辑
 */
export async function editFirePrevTech(params?: FireProtectionPlan) {
  const { data } = await request({
    url: '/fireProtectionPlan/edit',
    method: 'put',
    data: params,
  });
  return data;
}

/**
 * 删除
 */
export async function deleteFirePrevTech(params?: FireProtectionPlan) {
  const { data } = await request({
    url: '/fireProtectionPlan/delete',
    method: 'post',
    data: params,
  });
  return data;
}
