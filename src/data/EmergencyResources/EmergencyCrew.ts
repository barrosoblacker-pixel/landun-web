import { request } from '@/utils/request';

/**
 * 排序字段定义
 */
interface Order {
  field?: string; // 排序字段名
  direction?: 'ASC' | 'DESC'; // 排序方向：升序或降序
}

/**
 * 主要请求参数接口
 */
interface RequestParams {
  pageNumber?: number; // 当前页码
  pageSize?: number; // 每页大小
  orders?: Order[]; // 排序字段数组
  id?: string; // 主键ID
  orgIds?: string[]; // 机构/标段ID列表
  sort?: 'asc' | 'desc'; // 排序方式
  projectId?: string; // 项目ID
  orgId?: string; // 单个机构/标段ID
  ids?: string[]; // 主键ID列表（用于导出或其他批量操作）
  keywords?: string; // 关键词（用于模糊匹配多个字段）
  name?: string; // 姓名
  teamId?: string; // 岗位(施工队伍)ID
  groupId?: string; // 应急小组（施工班组）ID
  phone?: string; // 联系电话
  remark?: string; // 备注
  type?: '0' | '1'; // 类型：0-应急小组人员，1-施工作业人员
}

/**
 * 获取应急人员列表
 */
export async function getBscEmergencyPerson(params?: RequestParams) {
  const { data } = await request({
    url: '/system/bscEmergencyPerson/getPage',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增应急人员
 */
export async function addBscEmergencyPerson(params?: RequestParams) {
  const { data } = await request({
    url: '/system/bscEmergencyPerson/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 获取应急人员详情
 */
export async function getBscEmergencyPersonInfo(id?: string) {
  const { data } = await request({
    url: `/system/bscEmergencyPerson/info?id=${id}`,
    method: 'GET',
  });
  return data;
}

/**
 * 编辑应急人员
 */
export async function editBscEmergencyPerson(params?: RequestParams) {
  const { data } = await request({
    url: `/system/bscEmergencyPerson/edit`,
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 删除应急人员
 */
export async function delBscEmergencyPerson(id?: string) {
  const { data } = await request({
    url: `/system/bscEmergencyPerson/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}

/**
 * 导出应急人员
 */
export async function exportBscEmergencyPerson(params?: RequestParams) {
  const { data } = await request({
    url: `/system/bscEmergencyPerson/export`,
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 获取管理人员花名册列表
 */
export async function getManagerRoster(params?: RequestParams) {
  const { data } = await request({
    url: `/system/managerRoster/page`,
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 获取应急小组配置列表
 */
export async function getBscEmergencyGroup(params?: RequestParams) {
  const { data } = await request({
    url: `/system/bscEmergencyGroup/list`,
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 根据施工队伍班组查询人员信息集合
 */
export async function queryContractionTeam(params?: RequestParams) {
  const { data } = await request({
    url: `/orgPerson/queryByTeam`,
    method: 'post',
    data: params,
  });
  return data;
}
