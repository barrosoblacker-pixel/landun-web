import { request } from '@/utils/request';
// 排序方向枚举
enum SortDirection {
  ASC = 'ASC',
  DESC = 'DESC',
}

// 排序字段对象类型
interface Order {
  field?: string;
  direction?: SortDirection;
}

// 查询参数接口
interface SearchQuery {
  orders?: Order[]; // 排序字段数组
  sort?: 'asc' | 'desc'; // 排序方式（可选）
  id?: string; // 主键id
  ids?: string[]; // 主键id数组（用于批量操作）
  orgId?: string; // 机构/标段id
  orgIds?: string[]; // 标段id数组（权限范围）
  projectId?: string; // 项目id
  keywords?: string; // 关键词（模糊匹配）
  year?: number; // 年份
  month?: string; // 计划上报日期
  name?: string; // 方案名称
  typeId?: string; // 类别ID
  discuss?: string; // 是否组织专家论证
  remark?: string; // 备注
}

// 获取方案编制计划列表
export async function getBscPreparationPlanList(params?: SearchQuery) {
  const { data } = await request({
    url: '/system/bscPreparationPlan/page',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 新增方案编制计划
 */
export async function addBscPreparationPlan(params?: SearchQuery) {
  const { data } = await request({
    url: '/system/bscPreparationPlan/add',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 获取方案编制计划详情
 */
export async function getBscPreparationPlanDetail(id?: string | number) {
  const { data } = await request({
    url: `/system/bscPreparationPlan/info?id=${id}`,
    method: 'GET',
  });
  return data;
}

/**
 * 编辑方案编制计划
 */
export async function updateBscPreparationPlan(params?: SearchQuery) {
  const { data } = await request({
    url: '/system/bscPreparationPlan/edit',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 删除方案编制计划
 */
export async function deleteBscPreparationPlan(id: string | number) {
  const { data } = await request({
    url: `/system/bscPreparationPlan/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}

/**
 * 获取设备类型列表
 */
export async function getDeviceList(params?: SearchQuery) {
  const { data } = await request({
    url: `/system/bscDangerousEngineeringType/list`,
    method: 'POST',
    data: params,
  });
  return data;
}
