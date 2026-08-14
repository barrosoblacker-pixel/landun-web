import { request } from '@/utils/request';
interface UserInfo {
  userId?: string; // 账号id
  name?: string; // 账号名称
  identityId?: string; // 身份id
}

/**
 * 验收检测内容对象
 */
export interface GndResCheckContentBo {
  id?: string; // 主键Id
  gndResCheckId?: string; // 验收id
  checkName?: string; // 检测部位
  appointResistance?: string; // 规定电阻
  actualResistance?: string; // 实测电阻
  sort?: number; // 排序
  idea?: string; // 整改意见
  checkResult?: string; // 验收结果 /0否1是
  remark?: string; // 备注
}
/**
 * 验收主数据请求接口
 */
export interface GndResCheckDto {
  id?: string; // 主键id
  orgIds?: string[]; // 标段id
  sort?: string; // 排序方式 asc/desc
  projectId?: string; // 项目id
  orgId?: string; // 机构/标段id
  ids?: string[]; // 主键id/用于导出或者其他批量操作
  resistanceType?: ResistanceTypeEnum; // 验收类型
  instrumentCode?: string; // 仪表型号
  electricBoxCode?: string; // 电箱编号
  areaId?: string; // 网格区域Id
  areaLocation?: number; // 区域位置
  electricityAreaCode?: string; // 电源位置和编号
  checkDate?: string; // 验收日期
  checkPeople?: UserInfo[]; // 验收人
  remark?: string; // 备注
  resistanceTypeList?: ResistanceTypeEnum[]; // 验收类型/用于查询
  name?: string; // 检测人/用于查询
  startDate?: string; // 开始日期/用于条件查询
  endDate?: string; // 结束日期/用于条件查询

  insertContents?: GndResCheckContentBo[]; // 新增内容
  deleteContents?: GndResCheckContentBo[]; // 删除内容
  updateContents?: GndResCheckContentBo[]; // 修改内容
}
/**
 * 验收类型枚举
 */
export enum ResistanceTypeEnum {
  REPEATED_GROUNDING = 'REPEATED_GROUNDING',
  LIGHTNING_GROUNDING = 'LIGHTNING_GROUNDING',
  WORKING_GROUNDING = 'WORKING_GROUNDING',
}
/**
 * 接地电阻检测列表接口
 */
export async function getGroundingDetectionList(params?: GndResCheckDto) {
  const { data } = await request({
    url: '/gnd/res/check/list',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 获取上一次数据验收内容
 */
export async function getLastTimeContent(
  resistanceType: ResistanceTypeEnum, // 类型已限制
  orgId: string,
  projectId: string,
  id?: string
) {
  const params: Record<string, string> = { resistanceType, orgId, projectId };
  if (id !== undefined) {
    params.id = id;
  }

  const { data } = await request({
    url: '/gnd/res/check/lastTime/content',
    method: 'get',
    params,
  });

  return data;
}

/**
 * 新增临时用电验收列表接口
 */
export async function addGroundingDetection(params?: GndResCheckDto) {
  const { data } = await request({
    url: '/gnd/res/check/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 接地电阻检测删除接口
 */
export async function editGroundingDetection(params?: GndResCheckDto) {
  const { data } = await request({
    url: '/gnd/res/check/edit',
    method: 'put',
    data: params,
  });
  return data;
}

/**
 * 接地电阻检测删除接口
 */
export async function deleteGroundingDetection(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/gnd/res/check/delete',
    method: 'POST',
    data: ids,
  });
  return data;
}

/**
 * 导出临时用电验收
 */
export async function exportGroundingDetection(ids?: string[] | number[]) {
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
export async function detailGroundingDetection(id?: string) {
  const { data } = await request({
    url: `/gnd/res/check/detail?id=${id}`,
    method: 'GET',
  });
  return data;
}
