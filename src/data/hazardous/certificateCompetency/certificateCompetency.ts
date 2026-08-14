import { request } from '@/utils/request';
export interface QueryParams {
  // 排序规则，可指定多个字段的排序方式
  orders?: Array<{
    field: string; // 排序字段名
    direction: 'ASC' | 'DESC'; // 排序方向
  }>;
  // 单个ID查询
  id?: string; // 主键ID
  // 权限范围相关
  orgIds?: string[]; // 标段ID列表，用于权限过滤
  orgId?: string; // 单个标段/机构ID
  // 项目相关
  projectId?: string; // 项目ID
  // 批量操作相关
  ids?: string[]; // 主键ID列表，用于批量操作
  // 搜索关键词
  keywords?: string; // 通用关键词，模糊匹配多个字段
  // 特定业务字段
  coaName?: string; // 文件名称
  recordNo?: string; // 档案号
  fileIds?: string[]; // 文件ID列表
  // 兼容旧版的单字段排序（推荐使用 orders 数组）
  sort?: 'asc' | 'desc'; // 排序方式（升序/降序）
}

// 查询危合格证
export async function getChemicalCoa(params?: QueryParams) {
  const { data } = await request({
    url: '/chemical/coa/list',
    method: 'post',
    data: params,
  });
  return data;
}

//删除查询危合格证
export async function deleteChemicalCoa(params?: QueryParams) {
  const { data } = await request({
    url: '/chemical/coa/delete',
    method: 'post',
    data: params,
  });
  return data;
}

//更新查询危合格证
export async function editChemicalCoa(params?: QueryParams) {
  const { data } = await request({
    url: '/chemical/coa/edit',
    method: 'PUT',
    data: params,
  });
  return data;
}

//新增查询危合格证
export async function addChemicalCoa(params?: QueryParams) {
  const { data } = await request({
    url: '/chemical/coa/add',
    method: 'post',
    data: params,
  });
  return data;
}
