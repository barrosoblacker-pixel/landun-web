import { request } from '@/utils/request';

// 监理罚款-新增
export async function addJlFine(params) {
  const { data } = await request({
    url: '/system/bscPenaltyRecord/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 监理罚款-编辑
export async function editJlFine(params) {
  const { data } = await request({
    url: '/system/bscPenaltyRecord/edit',
    method: 'post',
    data: params,
  });
  return data;
}

// 监理罚款-详情
export async function getJlFineDetail(id) {
  const { data } = await request({
    url: `/system/bscPenaltyRecord/detail?id=${id}`,
    method: 'get',
  });
  return data;
}
// 监理罚款-删除
export async function delJlFine(id) {
  const { data } = await request({
    url: `/system/bscPenaltyRecord/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
// 监理罚款-列表
export async function getJlFineList(params) {
  const { data } = await request({
    url: '/system/bscPenaltyRecord/page',
    method: 'post',
    data: params,
  });
  return data;
}
//月度罚款统计
export async function getJlFineMonth(params) {
  const { data } = await request({
    url: '/system/bscPenaltyRecord/statistics',
    method: 'post',
    data: params,
  });
  return data;
}
//罚款记录汇总统计
export async function getJlFineSummary(params) {
  const { data } = await request({
    url: '/system/bscPenaltyRecord/summary',
    method: 'post',
    data: params,
  });
  return data;
}

// 查询监理下的所有标段
export async function getJlOrgSectionList(params) {
  const { data } = await request({
    url: '/system/bscPenaltyRecord/constructionOrgList',
    method: 'get',
    params,
  });
  return data;
}
