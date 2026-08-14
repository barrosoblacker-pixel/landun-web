import { request } from '@/utils/request';

interface WorkLogDto extends PageQuery {
  /**
   * @description 日志内容
   */
  logContent?: string;

  /**
   * @description 姓名
   */
  accountName?: string;

  /**
   * @description 工作日志转化
   */
  logConversion?: string;

  /**
   * @description 工作日志转化后
   */
  logConversionLog?: string;

  /**
   * @description 创建时间
   */
  createTime?: string;

  /**
   * @description 项目名称
   */
  projectName?: string;

  /**
   * @description 机构/标段名称
   */
  orgName?: string;

  /**
   * @description 监管单位名称
   */
  supervisionName?: string;

  /**
   * @description 分页参数
   */
  pageQuery?: PageQuery;

  /**
   * @description 操作功能
   */
  operativeFunction?: string;

  /**
   * @description 开始操作时间 (格式: yyyy-MM-dd HH:mm)
   */
  startDateTime?: string;

  /**
   * @description 结束操作时间 (格式: yyyy-MM-dd HH:mm)
   */
  endDateTime?: string;
}

/**
 * 日志管理查询
 */
export async function getOperationLogList(params?: WorkLogDto) {
  const { data } = await request({
    url: '/operationLog/list',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 修改业务日志
 */
export async function editOperationLog(params?: WorkLogDto) {
  const { data } = await request({
    url: '/operationLog/update',
    method: 'PUT',
    data: params,
  });
  return data;
}

/**
 * 根据id数据导出数据
 */
export async function exportOperationLog(ids?: string[] | number[]) {
  const { data } = await request({
    url: '/operationLog/operationLogExport',
    method: 'POST',
    data: ids,
  });
  return data;
}

/**
 * 详情业务日志
 */
export async function detailOperationLog(id?: string) {
  const { data } = await request({
    url: `/operationLog/details/${id}`,
    method: 'GET',
  });
  return data;
}
