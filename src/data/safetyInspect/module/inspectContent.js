import { request } from '@/utils/request';

    // 检测验收内容-新增
export const addInspectionContentService = (query) => {
    return request({
      url: '/safety/inspection/item/content/addBatch',
      method: 'post',
      data: query,
    });
  };
  // 检测验收内容-编辑
export const editInspectionContentService = (query) => {
    return request({
      url: '/safety/inspection/item/content/updateBatch',
      method: 'post',
      data: query,
    });
  };
      // 检测验收内容-删除
export const delInspectionContentService = (query) => {
    return request({
      url: '/safety/inspection/item/content/deleteBatch',
      method: 'get',
      params: query,
    });
  };