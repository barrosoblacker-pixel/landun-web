import { request } from '@/utils/request';
//查询隐患举报奖励统计
export async function getRewardStatisticsList(params) {
  const { data } = await request({
    url: `/system/report/rewardStatistics`,
    method: 'post',
    data: params,
  });
  return data;
}

// 扣除隐患举报奖励统计金额
export async function deductionAmount(params) {
  const { data } = await request({
    url: `/system/report/rewardStatistics/deduct`,
    method: 'post',
    data: params,
  });
  return data;
}

// 查询隐患举报奖励扣除详情
export async function getDeductDetails(identityId) {
  const { data } = await request({
    url: `/system/report/rewardStatistics/deduct/${identityId}`,
    method: 'get',
  });
  return data;
}
