import { request } from '@/utils/request';
/**
 * 方案编制计划相关的查询参数接口
 */
/**
 * 排序对象结构
 */
interface Order {
  field: string; // 排序列名
  direction: 'ASC' | 'DESC'; // 排序方向
}
interface BscPreparationPlanQuery {
  orders?: Order[]; // 自定义排序规则数组

  field?: string; // 排序列名（可选）
  direction?: 'ASC' | 'DESC'; // 排序方向

  id?: string; // 主键ID
  orgIds?: string[]; // 标段ID列表
  sort?: 'asc' | 'desc'; // 简单排序方式
  projectId?: string; // 项目ID
  orgId?: string; // 机构/标段ID
  ids?: string[]; // 主键ID列表（批量操作用）
  keywords?: string; // 模糊查询关键词
  planId?: string; // 关联方案编制计划ID
  name?: string; // 方案名称
  workIds?: string[]; // 关联危险作业ID列表
  schemeId?: string; // 方案ID
  remark?: string; // 备注
  result?: 'ALREADY_PASSED' | 'NOT_PASSED' | 'AMENDMENT_AFTER_PASSED'; // 评审结论
  auditOnline?: boolean; // 是否已在线函审
  conclusion?: 'ALREADY_PASSED' | 'NOT_PASSED' | 'AMENDMENT_AFTER_PASSED'; // 函审结论
  fileIds?: string[]; // 附件ID列表
  statusList?: string[]; // 审核状态列表
  resultList?: string[]; // 评审结论列表（多选）
}

// 获取方案编制计划列表
export async function getBscSpecialSchemeList(params?: BscPreparationPlanQuery) {
  const { data } = await request({
    url: '/system/bscSpecialScheme/page',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 新增专项施工方案
 */
export async function addBscSpecialScheme(params?: BscPreparationPlanQuery) {
  const { data } = await request({
    url: '/system/bscSpecialScheme/add',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 获取专项施工方案详情
 */
export async function getBscSpecialSchemeDetail(id?: string | number) {
  const { data } = await request({
    url: `/system/bscSpecialScheme/info?id=${id}`,
    method: 'GET',
  });
  return data;
}

/**
 * 编辑专项施工方案
 */
export async function updateBscSpecialScheme(params?: BscPreparationPlanQuery) {
  const { data } = await request({
    url: '/system/bscSpecialScheme/edit',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 删除专项施工方案
 */
export async function deleteBscSpecialScheme(id: string | number) {
  const { data } = await request({
    url: `/system/bscSpecialScheme/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}

//获取专项施工方案动态审批列表
export async function getBscSchemeReviewList(params?: BscPreparationPlanQuery) {
  const { data } = await request({
    url: '/system/bscSchemeReview/list',
    method: 'POST',
    data: params,
  });
  return data;
}

//新增专项施工方案动态审批
export async function addBscSchemeReview(params?: BscPreparationPlanQuery) {
  const { data } = await request({
    url: '/system/bscSchemeReview/add',
    method: 'POST',
    data: params,
  });
  return data;
}

//获取专项施工方案动态审批详情
export async function getBscSchemeReviewInfo(id?: string | number) {
  const { data } = await request({
    url: `/system/bscSchemeReview/info?id=${id}`,
    method: 'GET',
  });
  return data;
}

//编辑专项施工方案动态审批
export async function updateBscSchemeReview(params?: BscPreparationPlanQuery) {
  const { data } = await request({
    url: '/system/bscSchemeReview/edit',
    method: 'POST',
    data: params,
  });
  return data;
}

//删除专项施工方案动态审批
export async function deleteBscSchemeReview(id: string | number) {
  const { data } = await request({
    url: `/system/bscSchemeReview/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}
