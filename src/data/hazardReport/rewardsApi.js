import { request } from '@/utils/request';
//查询奖励发放列表
export async function getRewardsList(params) {
  const { data } = await request({
    url: `/system/pdAwardGrant/list`,
    method: 'post',
    data: params,
  });
  return data;
}
// 删除奖励发放
export async function removeRewards(params) {
  const { data } = await request({
    url: `/system/pdAwardGrant/remove`,
    method: 'post',
    data: params,
  });
  return data;
}
// 批量执行
export async function batchDistribution(params) {
  const { data } = await request({
    url: `system/pdAwardGrant/batchDistribution`,
    method: 'post',
    data: params,
  });
  return data;
}
// 奖励发放详情
export async function getRewardsDetail(params) {
  const { data } = await request({
    url: `/system/pdAwardGrant/${params}`,
    method: 'get',
  });
  return data;
}

// 奖励发放新增/修改
export async function updateAwardGrant(params) {
  const { data } = await request({
    url: `system/pdAwardGrant/updateByBo`,
    method: 'put',
    data: params,
  });
  return data;
}
