import { request } from '@/utils/request';

/**
 * 新增编码
 */
export async function codeManagementAdd(params) {
  const { data } = await request({
    url: '/system/bscCodeManagement/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 编辑编码
 */
export async function codeManagementEdit(params) {
  const { data } = await request({
    url: '/system/bscCodeManagement/edit',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 分页查询编码
 */
export async function codeManagementPage(params) {
  const { data } = await request({
    url: '/system/bscCodeManagement/page',
    method: 'post',
    data: params,
  });
  return data;
}
