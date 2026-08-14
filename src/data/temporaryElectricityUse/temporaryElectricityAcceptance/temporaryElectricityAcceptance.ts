import { request } from '@/utils/request';
interface UserInfo {
  userId?: string; // 账号id
  name?: string; // 账号名称
  identityId?: string; // 身份id
}

interface TempElectricCheckContentBo {
  id?: string; // 验收内容主键id
  checkId?: string; // 验收Id
  sort?: number; // 排序
  checkName?: string; // 验收项目
  content?: number; // 验收内容
  checkResult?: string; // 验收结果 / 0否 1是
}

interface ElectricCheckRequest {
  field?: string; // 排序字段
  direction?: 'ASC' | 'DESC'; // 排序方式 / asc（升序）、desc（降序）
  id?: string; // 主键id
  orgIds?: string[]; // 标段id
  sort?: string; // 排序方式（备用）
  projectId?: string; // 项目id
  orgId?: string; // 机构/标段id
  ids?: string[]; // 主键id / 用于导出或者其他批量操作
  checkType?: 'POWER_SUPPLY' | 'TEMPORARY_POWER'; // 验收类型
  powerSupplyType?: 'EXTERNAL_POWER' | 'TRANSFORMER' | 'GENERATOR'; // 电源类型
  checkArea?: string; // 验收区域
  code?: string; // 配电箱编号
  electricBoxNumber?: number; // 电箱数
  checkIdea?: number; // 验收意见
  supplementaryContent?: string; // 补充内容
  checkPeople?: UserInfo[]; // 验收人
  checkDate?: string; // 验收日期
  insertContents?: TempElectricCheckContentBo[]; // 新增检查内容
  deleteContents?: TempElectricCheckContentBo[]; // 删除检查内容
  updateContents?: TempElectricCheckContentBo[]; // 修改检查内容
}
// enum PowerSupplyType {
//   EXTERNAL_POWER = 'EXTERNAL_POWER',
//   TRANSFORMER = 'TRANSFORMER',
//   GENERATOR = 'GENERATOR',
// }
// 临时用电验收列表接口
export async function getElectricList(params?: ElectricCheckRequest) {
  const { data } = await request({
    url: '/temp/electric/check/list',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 获取上一次数据验收内容
 */

export async function getLastTime(params?: ElectricCheckRequest) {
  const { data } = await request({
    url: '/temp/electric/check/lastTime/content',
    method: 'GET',
    params: params,
  });
  return data;
}

/**
 * 新增临时用电验收列表接口
 */
export async function addElectricCheck(params?: ElectricCheckRequest) {
  const { data } = await request({
    url: '/temp/electric/check/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 临时用电验收更新接口
 */
export async function editElectricCheck(params?: ElectricCheckRequest) {
  const { data } = await request({
    url: '/temp/electric/check/edit',
    method: 'put',
    data: params,
  });
  return data;
}

/**
 * 临时用电验收删除接口
 */
export async function deleteElectricCheck(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/temp/electric/check/delete',
    method: 'POST',
    data: ids,
  });
  return data;
}

/**
 * 导出临时用电验收
 */
export async function exportElectricCheck(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/temp/electric/check/export',
    method: 'POST',
    data: ids,
  });
  return data;
}

/**
 * 临时用电验收详情接口
 */
export async function detailElectricCheck(id?: string) {
  const { data } = await request({
    url: `/temp/electric/check/detail?id=${id}`,
    method: 'GET',
  });
  return data;
}
