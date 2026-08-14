// 交易记录
import { request } from '@/utils/request';
import { TransactionRecord } from './types';

// 获取后台交易记录列表
export async function getTransactionRecordList(params: TransactionRecord) {
  const { data } = await request({
    url: '/system/transactionRecord/list',
    method: 'post',
    data: params,
  });
  return data;
}

// 获取交易记录详细信息
export function getTransactionRecordInfo(info: { id: string | number; type?: number }) {
  return request({
    url: '/system/transactionRecord/info',
    method: 'GET',
    params: info,
  });
}

// 获取资金管理交易趋势图
export function getBackendTransactionTrends(year: number | string) {
  return request({
    url: `/system/transactionRecord/getAllTrend/${year}`,
    method: 'GET',
  });
}

// 获取资金管理举报奖励的成功交易饼图
export function getBackendRewardPie(year: number | string) {
  return request({
    url: `/system/transactionRecord/getRewardPie/${year}`,
    method: 'GET',
  });
}

//获取后台管理资金池数据概览
export function getAllOverview(params: TransactionRecord) {
  return request({
    url: `/system/userAccount/getAllOverview`,
    method: 'get',
    data: params,
  });
}

// 获取后台账户列表
export function getUserAccountList(params: TransactionRecord) {
  return request({
    url: `/system/userAccount/list`,
    method: 'POST',
    data: params,
  });
}

// 获取账户详细
export async function getUserAccountInfo(id: number | string) {
  const { data } = await request({
    url: `/system/userAccount/info/${id}`,
    method: 'GET',
  });
  return data;
}

// 账户充值
export function accountRecharge(params: TransactionRecord) {
  return request({
    url: '/system/transactionRecord/payIn',
    method: 'post',
    data: params,
  });
}
