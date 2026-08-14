import { request } from '@/utils/request';

// 用户信息接口
interface UserInfo {
  // 根据实际情况补充字段
  id?: string;
  name?: string;
  role?: string;
}

// 巡查内容接口（新增、删除、修改）
interface IrcResultsContentBo {
  // 根据实际情况补充字段
  id?: string;
  content?: string;
  type?: string;
  status?: string;
  createTime?: string;
  updateTime?: string;
  remark?: string;
  field1?: string;
  field2?: string;
  field3?: string;
  field4?: string;
  field5?: string;
  field6?: string;
  field7?: string;
}

// 排序字段
interface Order {
  field?: string;
  direction?: 'ASC' | 'DESC'; // 枚举值: ASC 或 DESC
}

// 主请求接口
interface OrderRequest {
  orders?: Order[];

  id?: string;
  orgIds?: string[];
  sort?: string; // asc 或 desc

  projectId?: string;
  orgId?: string;
  ids?: string[];

  ircName?: string;
  ircCode?: string;
  idea?: string;
  checkPeople?: UserInfo[];
  checkDate?: string;
  remark?: string;

  name?: string;
  startDate?: string;
  endDate?: string;

  insertContents?: IrcResultsContentBo[];
  deleteContents?: IrcResultsContentBo[];
  updateContents?: IrcResultsContentBo[];
}

// 绝缘电阻检测列表接口
export async function getIrcResultsList(params?: OrderRequest) {
  const { data } = await request({
    url: '/irc/results/list',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增绝缘电阻检测
 */
export async function addIrcResults(params?: OrderRequest) {
  const { data } = await request({
    url: '/irc/results/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 绝缘电阻检测删除接口
 */
export async function deleteIrcResults(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/irc/results/delete',
    method: 'POST',
    data: ids,
  });
  return data;
}

/**
 * 绝缘电阻检测更新接口
 */
export async function editIrcResults(params?: OrderRequest) {
  const { data } = await request({
    url: '/irc/results/edit',
    method: 'PUT',
    data: params,
  });
  return data;
}

/**
 * 绝缘电阻检测详情接口
 */
export async function detailIrcResults(id?: string | number) {
  const { data } = await request({
    url: `/irc/results/detail?id=${id}`,
    method: 'GET',
  });
  return data;
}

/**
 * 导出
 */
export async function exportIrcResults(params?: OrderRequest) {
  const { data } = await request({
    url: '/irc/results/export',
    method: 'POST',
    data: params,
  });
  return data;
}
