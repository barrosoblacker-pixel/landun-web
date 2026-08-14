import { request } from '@/utils/request';
//计量清单子目分类
export async function safetyExpenditureList(params) {
  const { data } = await request({
    url: '/safetyExpenditure/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
// 子目下的清单项数
export async function queryByDirectory(params) {
  const { data } = await request({
    url: '/measureList/queryByDirectory',
    method: 'get',
    params,
  });
  return data;
}
// 新增 编辑 安全生产辅助费比例
export async function ratioAddOrUpdate(params) {
  const { data } = await request({
    url: '/measureList/ratio/addOrUpdate',
    method: 'post',
    data: params,
  });
  return data;
}
//安全生产辅助费比例详情
export async function ratioDetail(params) {
  const { data } = await request({
    url: 'measureList/queryRatio',
    method: 'get',
    params,
  });
  return data;
}

// 保存
export async function saveMeasureListAdd(params) {
  const { data } = await request({
    url: '/measureList/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 导入清单
export async function measureListImportData(params) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/measureList/importData',
    method: 'post',
    data: params,
  });
  return data;
}

// 查询计量清单总价
export async function queryTotalPrice(params) {
  const { data } = await request({
    url: '/measureList/queryTotalPrice',
    method: 'get',
    params,
  });
  return data;
}

// 获取查询使用计划  汇总数据  id categoryId
export async function getHeaderPrice(params) {
  const { data } = await request({
    url: '/usePlan/queryPlanSummary',
    method: 'get',
    params,
  });
  return data;
}
