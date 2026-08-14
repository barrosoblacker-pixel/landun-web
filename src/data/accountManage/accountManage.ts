import { request } from '@/utils/request';
import type {
  AccountType,
  IdNumberCodeMsgType,
  AccountSearchType,
  AccountStaticsType,
  PersonalStaticsType,
  FreezeType,
  LoginLogType,
  AccountDetailType,
} from '@/views/UserManage/AccountManage/accountManageTypes';
/**
 * 账号管理列表
 * @param query
 * @returns {*}
 */
interface ParamsType extends AccountSearchType {
  pageNumber: number;
  pageSize: number;
}
interface ApiResults<T = null> {
  code: number;
  msg: string;
  total: number; // 总记录数
  rows: T; // 列表数据
}
export async function getAccountListService(params?: ParamsType) {
  const { data } = await request<ApiResults<AccountType[]>>({
    url: '/account/list',
    method: 'post',
    data: params,
  });
  return { total: data.total, rows: data.rows };
}
/**
 * 新增账号
 * @param data
 * @returns {*}
 */
export async function addAccountService(data?: AccountType) {
  return request<ApiResult<AccountType[]>>({
    url: '/account/add',
    method: 'post',
    data,
  });
}
/**
 * 查询账号信息
 * @param data
 * @returns {*}
 */
export async function getIdentityByAccountService(params?: { accountId?: string; enableFlag?: boolean }) {
  const { data } = await request<ApiResult<AccountDetailType>>({
    url: '/account/identity/card',
    method: 'get',
    params,
  });
  return data;
}
/**
 * 查询账号统计
 * @param data
 * @returns {*}
 */
export async function getAccountStaticsService() {
  const { data } = await request<ApiResult<AccountStaticsType>>({
    url: '/account/count',
    method: 'get',
  });
  return data;
}
/**
 * 更新账号-冻结，解封，密码重置等
 * @param data
 * @returns {*}
 */
export async function updateAccountService(data?: FreezeType) {
  return request<ApiResult<object>>({
    url: '/account/operate',
    method: 'put',
    data,
  });
}
/**
 * 获取登录日志
 * @param data
 * @returns {*}
 */
interface LoginLogParamsType extends LoginLogType {
  pageNumber: number;
  pageSize: number;
}
export async function getLoginLogService(params?: LoginLogParamsType) {
  const { data } = await request<ApiResults<LoginLogType[]>>({
    url: '/system/operation/log/list',
    method: 'post',
    data: params,
  });
  return { total: data.total, rows: data.rows };
}
/**
 * 查询个人账号统计
 * @param data
 * @returns {*}
 */
export async function getPersonalAccountStaticsService(params?: { id?: string }) {
  const { data } = await request<ApiResult<PersonalStaticsType>>({
    url: '/account/statistics',
    method: 'get',
    params,
  });
  return data;
}
/**
 * 更改身份状态
 * @param data
 * @returns {*}
 */
interface IdentityParamsType {
  ids: (string | undefined)[];
  status: string;
}
export async function updateIdentityStatus(params?: IdentityParamsType) {
  return request<ApiResult<object>>({
    url: '/identity/editIdentity',
    method: 'post',
    data: params,
  });
}
/**
 * 验证身份证验证码
 * @param data
 * @returns {*}
 */
export async function checkIdNumberCodeService(params?: { code?: string; accountId?: string }) {
  const { data } = await request<ApiResult<IdNumberCodeMsgType>>({
    url: '/account/identity/number',
    method: 'get',
    params,
  });
  return data;
}
/**
 * 根据当前用户发送短信验证码
 * @param data
 * @returns {*}
 */
export async function sendIdentityCodeService() {
  return request<ApiResult<object>>({
    url: '/account/send/sms',
    method: 'post',
  });
}
