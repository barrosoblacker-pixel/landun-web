import { request } from '@/utils/request';

/* ------------------------------------- 视频监控 ------------------------------------- */
/**
 * 文件夹数组 （树结构）
 * 视频监控 & 设备管理 左侧树列表
 */
export async function bscDeviceDirectoryList(params) {
  const { data } = await request({
    url: '/system/bscDeviceDirectory/list',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 通过文件夹查看视频流
 */
export async function bscDeviceDirectoryManagementVideoStream(params) {
  const { data } = await request({
    url: '/system/bscDeviceDirectory/management/videoStream',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 根据设备id获取视频流
 */
export async function bscDeviceDirectoryManagementVideoStreamDetails(params) {
  const { data } = await request({
    url: '/system/bscDeviceDirectory/management/videoStreamDetails',
    method: 'post',
    data: params,
  });
  return data;
}

/* ------------------------------------- 设备管理 ------------------------------------- */
/**
 * 新增文件夹
 */
export async function bscDeviceDirectoryAdd(params) {
  const { data } = await request({
    url: '/system/bscDeviceDirectory/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 修改文件夹
 */
export async function bscDeviceDirectoryUpdate(params) {
  const { data } = await request({
    url: '/system/bscDeviceDirectory/update',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 删除文件夹
 */
export async function bscDeviceDirectoryDelete(params) {
  const { data } = await request({
    url: '/system/bscDeviceDirectory/delete',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 新增设备
 */
export async function bscDeviceDirectoryManagementAdd(params) {
  const { data } = await request({
    url: '/system/bscDeviceDirectory/management/add',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 修改设备
 */
export async function bscDeviceDirectoryManagementUpdate(params) {
  const { data } = await request({
    url: '/system/bscDeviceDirectory/management/update',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 删除设备
 */
export async function bscDeviceDirectoryManagementDelete(params) {
  const { data } = await request({
    url: '/system/bscDeviceDirectory/management/delete',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 设备列表数据
 */
export async function bscDeviceDirectoryManagementPageList(params) {
  const { data } = await request({
    url: '/system/bscDeviceDirectory/management/pageList',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 设备详情
 */
export async function bscDeviceDirectoryManagementDetails(params) {
  const { data } = await request({
    url: '/system/bscDeviceDirectory/management/details',
    method: 'post',
    data: params,
  });
  return data;
}

/* ------------------------------------- 异常警报 ------------------------------------- */

/* ------------------------------------- old ------------------------------------- */
// // 获取知识库文件地址
// export async function knowledgeFileGetFile(docId) {
//   const { data } = await request({
//     url: `/rag/flow/knowledge/file/getFile?docId=${docId}`,
//     method: 'get',
//   });
//   return data;
// }
// // 修改常见问题
// export async function commonProblemsUpdate(params) {
//   const { data } = await request({
//     url: '/system/bscQuestionsDatabase/update',
//     method: 'put',
//     data: params,
//   });
//   return data;
// }
// // 常见问题 导入
// export async function commonProblemsImportData(params) {
//   const { data } = await request({
//     // responseType: 'blob',
//     headers: {
//       'Content-Type': 'multipart/form-data',
//     },
//     url: '/system/bscQuestionsDatabase/importData',
//     method: 'post',
//     data: params,
//   });
//   return data;
// }
