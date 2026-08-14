import { request } from '@/utils/request';

export async function queryGridOptions(params) {
  const { data } = await request({
    url: '/grid/mgmt/list',
    method: 'post',
    data: params,
  });
  return data;
}
