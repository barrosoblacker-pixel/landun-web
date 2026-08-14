import { request } from '@/utils/request';
/**
 * 字典信息列表
 * dictCode 字典编码
 * delFlag 删除标识
 */
export async function dictList(params) {
  const { data } = await request({
    url: '/dict/data/list',
    method: 'post',
    data: params,
  });
  return data;
}
