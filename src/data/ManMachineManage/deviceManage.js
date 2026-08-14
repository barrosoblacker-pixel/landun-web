import { request } from '@/utils/request';
//查询设备
export async function getDeviceService(params) {
  const { data } = await request({
    url: '/orgDevice/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
//导入设备
export async function importDeviceService(params) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/orgDevice/importData',
    method: 'post',
    data: params,
  });
  return data;
}
//新增设备
export async function addDeviceService(params) {
  const { data } = await request({
    url: '/orgDevice/add',
    method: 'post',
    data: params,
  });
  return data;
}
//编辑设备
export async function editDeviceService(params) {
  const { data } = await request({
    url: '/orgDevice/update',
    method: 'post',
    data: params,
  });
  return data;
}
//新增设备进/出场信息
export async function addDeviceInService(params) {
  const { data } = await request({
    url: '/device/inOut/updateInTime',
    method: 'post',
    data: params,
  });
  return data;
}
//修改设备进/出场信息
export async function editDeviceInService(params) {
  const { data } = await request({
    url: '/device/inOut/addBatch',
    method: 'post',
    data: params,
  });
  return data;
}
//批量修改设备进/出场信息
export async function editDevicesOutService(params) {
  const { data } = await request({
    url: '/device/inOut/addBatch',
    method: 'post',
    data: params,
  });
  return data;
}
//删除设备
export async function delDeviceService(params) {
  const { data } = await request({
    url: '/orgDevice/delete',
    method: 'post',
    data: params,
  });
  return data;
}
//设备详情
export async function detailDeviceService(id) {
  const { data } = await request({
    url: `/orgDevice/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
//设备责任人
export async function detailDevicePersonService(orgId) {
  const { data } = await request({
    url: `/orgDevice/queryDutyPerson?orgId=${orgId}`,
    method: 'get',
  });
  return data;
}
//设备验收-查询
export async function getAcceptanceService(params) {
  const { data } = await request({
    url: '/deviceAcceptance/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
//设备验收-新增
export async function addAcceptanceService(params) {
  const { data } = await request({
    url: '/deviceAcceptance/add',
    method: 'post',
    data: params,
  });
  return data;
}
//设备验收-编辑
export async function editAcceptanceService(params) {
  const { data } = await request({
    url: '/deviceAcceptance/update',
    method: 'post',
    data: params,
  });
  return data;
}
//设备验收-上次验收内容
export async function getAcceptanceContentService(params) {
  const { data } = await request({
    url: `/deviceAcceptance/queryHistoryDetails`,
    method: 'get',
    params,
  });
  return data;
}
//设备验收-删除
export async function delAcceptanceService(id) {
  const { data } = await request({
    url: `/deviceAcceptance/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
//设备验收-详情
export async function detailAcceptanceService(id) {
  const { data } = await request({
    url: `/deviceAcceptance/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
// ----------------------设备维保-----------------------
//设备维保-查询
export async function getMaintainService(params) {
  const { data } = await request({
    url: '/deviceMaintain/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
//设备维保-新增
export async function addMaintainService(params) {
  const { data } = await request({
    url: '/deviceMaintain/add',
    method: 'post',
    data: params,
  });
  return data;
}
//设备维保-编辑
export async function editMaintainService(params) {
  const { data } = await request({
    url: '/deviceMaintain/update',
    method: 'post',
    data: params,
  });
  return data;
}
//设备维保-上次维保内容
export async function getMaintainContentService(params) {
  const { data } = await request({
    url: `/deviceMaintain/queryHistoryDetails`,
    method: 'get',
    params,
  });
  return data;
}
//设备维保-删除
export async function delMaintainService(id) {
  const { data } = await request({
    url: `/deviceMaintain/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
//设备维保-详情
export async function detailMaintainService(id) {
  const { data } = await request({
    url: `/deviceMaintain/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
// ---------设备档案----------
//设备工作经历
export async function getDeviceWorkExperienceService(params) {
  const { data } = await request({
    url: `/device/archive/queryDeviceWorkExperience`,
    method: 'get',
    params,
  });
  return data;
}
/**
 * 设备历史工作信息
 * @param {*} params {code,type}
 * @returns
 */
export async function getWorkHistoryService(params) {
  const { data } = await request({
    url: `/device/archive/queryWorkHistory`,
    method: 'get',
    params,
  });
  return data;
}
/**
 * 设备维保统计
 * @param {*} params {code}
 * @returns
 */
export async function getMaintainStatisticsService(params) {
  const { data } = await request({
    url: `/device/archive/queryMaintainStatistics`,
    method: 'get',
    params,
  });
  return data;
}
/**
 * 设备资料-查询
 * @param {*} params {code}
 * @returns
 */
export async function getDeviceDocumentService(params) {
  const { data } = await request({
    url: `/device/archive/queryDeviceDocument`,
    method: 'get',
    params,
  });
  return data;
}
/**
 * 设备资料-删除
 * @param {*} params {recordNo,fileId}
 * @returns
 */
export async function delDeviceDocumentService(params) {
  const { data } = await request({
    url: `/device/archive/deleteDeviceDocument`,
    method: 'get',
    params,
  });
  return data;
}
/**
 * 设备档案-设备验收
 * @param {*} params
 * @returns
 */
export async function getArchivesAcceptanceService(params) {
  const { data } = await request({
    url: `/device/archive/queryDeviceAcceptance`,
    method: 'get',
    params,
  });
  return data;
}
/**
 * 设备档案-导出设备验收
 * @param {*} params
 * @returns
 */
export async function exportArchivesAcceptanceService(params) {
  const { data } = await request({
    url: `/device/archive/exportDeviceAcceptance`,
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 设备档案-设备维保
 * @param {*} params
 * @returns
 */
export async function getArchivesMaintainService(params) {
  const { data } = await request({
    url: `/device/archive/queryDeviceMaintain`,
    method: 'get',
    params,
  });
  return data;
}
/**
 * 设备档案-导出设备维保
 * @param {*} params
 * @returns
 */
export async function exportArchivesMaintainService(params) {
  const { data } = await request({
    url: `/device/archive/exportDeviceMaintain`,
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 设备档案-设备经历项目类型
 * @param {*} params
 * @returns
 */
export async function getArchivesWorkProjectService(params) {
  const { data } = await request({
    url: `/device/archive/queryWorkProject`,
    method: 'get',
    params,
  });
  return data;
}
/**
 * 文件上传
 * @param {*} params
 * @returns
 */
export async function uploadFileService(params) {
  const { data } = await request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: `/file/upload`,
    method: 'post',
    data: params,
  });
  return data;
}

// 设备二维码查看详情
export async function goOrgDeviceQRDetail(params) {
  const { data } = await request({
    url: `orgDevice/QRDetail`,
    method: 'get',
    params,
  });
  return data;
}

/**
 * 获取头部统计信息
 */
export async function orgDeviceTopData(params) {
  const { data } = await request({
    url: '/orgDevice/topData',
    method: 'post',
    data: params,
  });
  return data;
}
// 进/退场记录
/**
 * 进出场日志记录
 */
export async function orgDeviceEntryOrExitLog(params) {
  const { data } = await request({
    url: '/orgDevice/entryOrExitLog',
    method: 'post',
    data: params,
  });
  return data;
}