import { request } from '@/utils/request';
import type { YourInterfaceName } from './typeTemporaryElectricity';

// 临时用电设计/防雷检测报告分页列表
export async function getDetectionList(params?: YourInterfaceName) {
  const { data } = await request({
    url: '/design/detection/list',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增临时用电设计/防雷检测报告
 */
export async function addDetection(params?: YourInterfaceName) {
  const { data } = await request({
    url: '/design/detection/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 更新临时用电设计/防雷检测报告
 */
export async function editDetection(params?: YourInterfaceName) {
  const { data } = await request({
    url: '/design/detection/edit',
    method: 'put',
    data: params,
  });
  return data;
}

/**
 * 删除临时用电设计/防雷检测报告
 */
export async function deleteDetection(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/design/detection/delete',
    method: 'POST',
    data: ids,
  });
  return data;
}
