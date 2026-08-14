import { request } from '@/utils/request';
// 用户信息接口
interface UserInfo {
  // 根据实际情况补充字段
  id?: string;
  name?: string;
  role?: string;
}

// 巡查内容接口（新增、删除、修改）
interface ElecInspectionContentBo {
  // 根据实际情况补充字段
  id?: string;
  content?: string;
  type?: string;
  status?: string;
  createTime?: string;
  updateTime?: string;
  remark?: string;
}

// 主请求接口
interface OrderRequest {
  orders?: Array<{
    id?: string;
    orgIds?: string[];
    sort?: string; // asc 或 desc
  }>;

  id?: string;
  projectId?: string;
  orgId?: string;
  ids?: string[];

  patrolDate?: string;
  patrolPeople?: UserInfo[];
  remark?: string;
  insertContents?: ElecInspectionContentBo[];
  deleteContents?: ElecInspectionContentBo[];
  updateContents?: ElecInspectionContentBo[];

  name?: string;
  startDate?: string;
  endDate?: string;
}
/**
 * 电工巡查记录列表接口
 */
export async function getElecInspectionList(params?: OrderRequest) {
  const { data } = await request({
    url: '/elec/inspection/list',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 获取上一次数据验收内容
 */
export async function getLastTimeContent(params?: OrderRequest) {
  const { data } = await request({
    url: '/elec/inspection/lastTime/content',
    method: 'GET',
    params: params,
  });
  return data;
}

/**
 * 新增电工巡查记录接口
 */
export async function addElecInspection(params?: OrderRequest) {
  const { data } = await request({
    url: '/elec/inspection/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 电工巡查记录更新接口
 */
export async function editElecInspection(params?: OrderRequest) {
  const { data } = await request({
    url: '/elec/inspection/edit',
    method: 'put',
    data: params,
  });
  return data;
}

/**
 * 电工巡查记录删除接口
 */
export async function deleteElecInspection(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/elec/inspection/delete',
    method: 'POST',
    data: ids,
  });
  return data;
}

/**
 * 导出临时用电验收
 */
export async function exportElecInspection(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/gnd/res/check/export',
    method: 'POST',
    data: ids,
  });
  return data;
}

/**
 * 临时用电验收详情接口
 */
export async function detailElecInspection(id?: string) {
  const { data } = await request({
    url: `/elec/inspection/detail?id=${id}`,
    method: 'GET',
  });
  return data;
}
