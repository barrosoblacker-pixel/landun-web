import { request } from '@/utils/request';
/**
 * @description 请求参数接口
 */
interface RequestParams {
  /**
   * 主键id
   */
  id?: string;

  /**
   * 标段id/用于查询匹配权限范围的所有标段
   */
  orgIds?: string[];

  /**
   * 排序方式/asc（升序）、desc（降序）
   */
  sort?: string;

  /**
   * 项目id
   */
  projectId?: string;

  /**
   * 机构/标段id
   */
  orgId?: string;

  /**
   * 主键id/用于导出或者其他批量操作
   */
  ids?: string[];

  /**
   * 关键词/用于查询模糊匹配多个字段
   */
  keywords?: string;

  /**
   * 物资（设备）名称
   */
  name?: string;

  /**
   * 规格型号
   */
  model?: string;

  /**
   * 数量
   */
  number?: number;

  /**
   * 存放位置
   */
  position?: string;

  /**
   * 责任人ID
   */
  personIds?: string;

  /**
   * 责任人
   */
  personNames?: string;

  /**
   * 说明
   */
  remark?: string;

  /**
   * 船机设备id
   */
  machineryEquipmentId?: number; // int64 类型在 TypeScript 中使用 number 表示

  /**
   * 附件编码
   */
  recordNo?: string;

  /**
   * 附件IDs
   */
  fileIds?: string[];
}

/**
 * 获取应急人员列表
 */
export async function getBscEmergencyDevice(params?: RequestParams) {
  const { data } = await request({
    url: '/system/bscEmergencyDevice/getPage',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增应急设备
 */
export async function addBscEmergencyDevice(params?: RequestParams) {
  const { data } = await request({
    url: '/system/bscEmergencyDevice/addBatch',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增物资装备
 */
export async function addMaterialEquipment(params?: RequestParams) {
  const { data } = await request({
    url: '/system/bscEmergencyDevice/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 获取应急设备详情
 */
export async function getBscEmergencyDeviceInfo(id?: string) {
  const { data } = await request({
    url: `/system/bscEmergencyDevice/info?id=${id}`,
    method: 'GET',
  });
  return data;
}

/**
 * 编辑应急设备
 */
export async function editBscEmergencyDevice(params?: RequestParams) {
  const { data } = await request({
    url: '/system/bscEmergencyDevice/edit',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 删除应急设备
 */
export async function delBscEmergencyDevice(id?: string) {
  const { data } = await request({
    url: `/system/bscEmergencyDevice/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}
