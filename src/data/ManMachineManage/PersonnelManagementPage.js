import { request } from '@/utils/request';
//新增人员进出场信息
export async function inOutAdd(params) {
  const { data } = await request({
    // url: '/person/inOut/add',
    url: '/person/inOut/updateInTime',
    method: 'post',
    data: params,
  });
  return data;
}
//查询人员
export async function orgPersonQueryList(params) {
  const { data } = await request({
    url: '/orgPerson/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 人员信息详情 输入身份证 查记录
 */
export async function orgPersonIdCardDetail(idNo) {
  const { data } = await request({
    url: `/orgPerson/idCardDetail?idNo=${idNo}`,
    method: 'get',
  });
  return data;
}
/**
 * 根据记录 同步人员信息
 */
export async function orgPersonAddSynchronization(params) {
  const { data } = await request({
    url: '/orgPerson/addSynchronization',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 获取头部统计信息
 */
export async function orgPersonTopData(params) {
  const { data } = await request({
    url: '/orgPerson/topData',
    method: 'post',
    data: params,
  });
  return data;
}
// 人员管理
/**
 * 人员信息新增
 */
export async function orgPersonAdd(params) {
  const { data } = await request({
    url: '/orgPerson/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 人员信息编辑
 */
export async function orgPersonEdit(params) {
  const { data } = await request({
    url: '/orgPerson/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 人员信息详情
 */
export async function orgPersonDetail(id) {
  const { data } = await request({
    url: `/orgPerson/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 人员信息列表
 */
export async function orgPersonList(params) {
  const { data } = await request({
    url: '/orgPerson/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 人员信息删除
 */
export async function orgPersonDelete(params) {
  const { data } = await request({
    url: '/orgPerson/delete',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 查询最新的施工队伍/班组
 */
export async function queryLastData(params) {
  const { data } = await request({
    url: `person/contractionTeam/queryLastData`,
    method: 'get',
    params,
  });
  return data;
}
/**
 *新增施工队伍班组信息
 */
export async function contractionTeamAdd(params) {
  const { data } = await request({
    url: '/person/contractionTeam/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 *批量新增施工队伍班组信息
 */
export async function contractionTeamBatchAdd(params) {
  const { data } = await request({
    url: '/person/contractionTeam/batchAdd',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 施工队伍班组信息详情
 */
export async function getContractionTeamDetail(id) {
  const { data } = await request({
    url: `/person/contractionTeam/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 编辑施工队伍班组信息
 */
export async function editContractionTeam(params) {
  const { data } = await request({
    url: '/person/contractionTeam/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 删除施工队伍班组信息
 */
export async function deleteContractionTeam(id) {
  const { data } = await request({
    url: `/person/contractionTeam/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 施工队伍班组信息列表
 */
export async function getContractionTeamList(params) {
  const { data } = await request({
    url: '/person/contractionTeam/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 持证信息
/**
 * 持证信息列表
 */
export async function getCertificationInfoList(params) {
  const { data } = await request({
    url: '/person/certificate/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 持证信息新增
 */
export async function certificateAdd(params) {
  const { data } = await request({
    url: '/person/certificate/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 持证信息详情
 */
export async function getCertificationInfoDetail(id) {
  const { data } = await request({
    url: `/person/certificate/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 持证信息编辑
 */
export async function certificateEdit(params) {
  const { data } = await request({
    url: '/person/certificate/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 持证信息删除
 */
export async function getCertificateDelete(id) {
  const { data } = await request({
    url: `/person/certificate/delete?id=${id}`,
    method: 'get',
  });
  return data;
}

/**
 * 持证信息图片文字识别
 */
export async function getOCRrRecognition(id) {
  const { data } = await request({
    url: `/ocr/picture/character/recognition?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 人员工种交底新增
 */
export async function getOccupationInfoAdd(params) {
  const { data } = await request({
    url: '/person/occupationInfo/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 查询当前工种的操作规程
 */
export async function getOccupationOperationProcedure(params) {
  const { data } = await request({
    url: `/system/bscOptProcess/getByWorkType`,
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 人员工种交底编辑
 */
export async function occupationInfoUpdate(params) {
  const { data } = await request({
    url: '/person/occupationInfo/update',
    method: 'post',
    data: params,
  });
  return data;
}

/**
 * 人员工种交底列表
 */
export async function getOccupationInfoList(params) {
  const { data } = await request({
    url: '/person/occupationInfo/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 人员工种交底详情
 */
export async function getOccupationInfoDetail(id) {
  const { data } = await request({
    url: `/person/occupationInfo/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 人员工种交底删除
 */
export async function getOccupationInfoDelete(id) {
  const { data } = await request({
    url: `/person/occupationInfo/delete?id=${id}`,
    method: 'get',
  });
  return data;
}

/**
 * 物品发放新增
 */
export async function getGoodsAdd(params) {
  const { data } = await request({
    url: '/person/ppeProvideRecord/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 物品发放列表
 */
export async function getGoodsList(params) {
  const { data } = await request({
    url: '/person/ppeProvideRecord/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 物品发放详情
 */
export async function getGoodsDetail(id) {
  const { data } = await request({
    url: `/person/ppeProvideRecord/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 物品发放删除
 */
export async function getGoodsDelete(id) {
  const { data } = await request({
    url: `/person/ppeProvideRecord/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 物品发放编辑
 */
export async function getGoodsUpdate(params) {
  const { data } = await request({
    url: '/person/ppeProvideRecord/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 风险告知书新增
 */
export async function getDocumentAdd(params) {
  const { data } = await request({
    url: '/person/document/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 风险告知书列表
 */
export async function getDocumentList(params) {
  const { data } = await request({
    url: '/person/document/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 风险告知书详情
 */
export async function getDocumentDetail(id) {
  const { data } = await request({
    url: `/person/document/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 风险告知书删除
 */
export async function getDocumentDelete(id) {
  const { data } = await request({
    url: `/person/document/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 风险告知书编辑
 */
export async function getDocumentUpdate(params) {
  const { data } = await request({
    url: '/person/document/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 查询工种责任制
 */
export async function getLiabilityList(params) {
  const { data } = await request({
    url: '/work/liability/queryList',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 合同新增
 */
export async function getContractAdd(params) {
  const { data } = await request({
    url: '/person/contract/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 合同列表
 */
export async function getContractList(params) {
  const { data } = await request({
    url: '/person/contract/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 合同详情
 */
export async function getContractDetail(id) {
  const { data } = await request({
    url: `/person/contract/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 合同删除
 */
export async function getContractDelete(id) {
  const { data } = await request({
    url: `/person/contract/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 合同编辑
 */
export async function getContractUpdate(params) {
  const { data } = await request({
    url: '/person/contract/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 体检报告新增
 */
export async function getHealthExaminationAdd(params) {
  const { data } = await request({
    url: '/person/healthExamination/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 体检报告列表
 */
export async function getHealthExaminationList(params) {
  const { data } = await request({
    url: '/person/healthExamination/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 体检报告详情
 */
export async function getHealthExaminationDetail(id) {
  const { data } = await request({
    url: `/person/healthExamination/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 体检报告删除
 */
export async function getHealthExaminationDelete(id) {
  const { data } = await request({
    url: `/person/healthExamination/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 体检报告编辑
 */
export async function getHealthExaminationUpdate(params) {
  const { data } = await request({
    url: '/person/healthExamination/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 工资卡新增
 */
export async function getBankCardAdd(params) {
  const { data } = await request({
    url: '/person/bankCard/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 工资卡列表
 */
export async function getBankCardList(params) {
  const { data } = await request({
    url: '/person/bankCard/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 工资卡详情
 */
export async function getBankCardDetail(id) {
  const { data } = await request({
    url: `/person/bankCard/getDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 工资卡删除
 */
export async function getBankCardDelete(id) {
  const { data } = await request({
    url: `/person/bankCard/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
/**
 * 工资卡编辑
 */
export async function getBankCardUpdate(params) {
  const { data } = await request({
    url: '/person/bankCard/update',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 人员附件新增
 */
export async function getPersonnelOtherAttachmentAdd(params) {
  const { data } = await request({
    url: '/person/files/add',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 人员附件列表
 */
export async function getPersonnelOtherAttachmentList(params) {
  const { data } = await request({
    url: '/person/files/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 人员附件删除
 */
export async function getPersonnelOtherAttachmentDelete(id) {
  const { data } = await request({
    url: `/person/files/delete?id=${id}`,
    method: 'get',
  });
  return data;
}

/**
 * 人员出场
 */
export async function inOutAddBatch(params) {
  const { data } = await request({
    url: '/person/inOut/addBatch',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 人员导入
 */
export async function getPersonnelImport(params) {
  const { data } = await request({
    // responseType: 'blob',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: '/orgPerson/importData',
    method: 'post',
    data: params,
  });
  return data;
}

// 上传身份证图片
export async function uploadSFG(params) {
  const { data } = await request({
    url: '/orgPerson/uploadSFG',
    method: 'post',
    data: params,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
}
/**
 * 人员二维码详情
 */
export async function getOrgPersonQRDetail(id) {
  const { data } = await request({
    url: `/orgPerson/QRDetail?id=${id}`,
    method: 'get',
  });
  return data;
}
// 人员二维码导出
export async function getQRdownload(params) {
  const { data } = await request({
    url: '/orgPerson/QR/download/zip',
    method: 'post',
    data: params,
  });
  return data;
}

// 岗前教育
/**
 * 新增/编辑人员岗前教育
 */
export async function prejobEducationAddOrUpdate(params) {
  const { data } = await request({
    url: '/prejob/education/addOrUpdate',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 批量新增人员岗前教育
 */
export async function prejobEducationBatchAdd(params) {
  const { data } = await request({
    url: '/prejob/education/batchAdd',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 获取人员岗位教育详情
 */
export async function getPrejobEducationDetail(id) {
  const { data } = await request({
    url: `/prejob/education/getDetail?personId=${id}`,
    method: 'get',
  });
  return data;
}

// 进/退场记录
/**
 * 进出场日志记录
 */
export async function orgPersonEntryOrExitLog(params) {
  const { data } = await request({
    url: '/orgPerson/entryOrExitLog',
    method: 'post',
    data: params,
  });
  return data;
}
/**
 * 退场重新进场
 */
export async function orgPersonUpdatePersonDate(params) {
  const { data } = await request({
    url: '/orgPerson/updatePersonDate',
    method: 'post',
    data: params,
  });
  return data;
}
