import { request } from '@/utils/request';
//查询人员工作经历
export async function getWorkExperience(id) {
  const { data } = await request({
    url: `person/archive/work/experience?idNo=${id}`,
    method: 'get',
  });
  return data;
}
// 查询人员的历史工作经历。历史工作地区1，工种3
export async function getPersonnelFile(params) {
  const { data } = await request({
    url: 'person/archive/work/history',
    method: 'get',
    params: params,
  });
  return data;
}
// 查询人员的项目经历

export async function getWorkProjectApi(params) {
  const { data } = await request({
    url: 'person/archive/work/project',
    method: 'get',
    params: params,
  });
  return data;
}
//查施工队伍班组
export async function getTeam(params) {
  const { data } = await request({
    url: 'person/archive/queryTeamList',
    method: 'get',
    params: params,
  });
  return data;
}
//持证信息
export async function queryCertificateList(params) {
  const { data } = await request({
    url: 'person/archive/queryCertificateList',
    method: 'get',
    params: params,
  });
  return data;
}
// 工种交底
export async function queryOccupationInfoList(params) {
  const { data } = await request({
    url: 'person/archive/queryOccupationInfoList',
    method: 'get',
    params: params,
  });
  return data;
}
//岗前教育

//物品发放
export async function queryPpeProvideList(params) {
  const { data } = await request({
    url: 'person/archive/queryPpeProvideList',
    method: 'get',
    params: params,
  });
  return data;
}
//风险告知书 //安全生产责任书
export async function queryDocumentList(params) {
  const { data } = await request({
    url: 'person/archive/queryDocumentList',
    method: 'get',
    params: params,
  });
  return data;
}

//合同信息
export async function queryContractList(params) {
  const { data } = await request({
    url: 'person/archive/queryContractList',
    method: 'get',
    params: params,
  });
  return data;
}

//体检报告
export async function queryHealthReportList(params) {
  const { data } = await request({
    url: 'person/archive/queryHealthReportList',
    method: 'get',
    params: params,
  });
  return data;
}

//紧急联系人

//工资卡信息
export async function queryBankCardList(params) {
  const { data } = await request({
    url: 'person/archive/queryBankCardList',
    method: 'get',
    params: params,
  });
  return data;
}

//身份证信息
export async function queryIdCardList(params) {
  const { data } = await request({
    url: 'person/archive/queryIdCardPhotoList',
    method: 'get',
    params: params,
  });
  return data;
}
// 删除身份证信息recordNo=&fileId=
export async function deleteIdCard(params) {
  const { data } = await request({
    url: 'person/archive/deleteIdCardPhoto',
    method: 'delete',
    params: params,
  });
  return data;
}

// 其他附件
export async function queryFileList(params) {
  const { data } = await request({
    url: 'person/archive/queryFileList',
    method: 'get',
    params: params,
  });
  return data;
}
//删除其他附件recordNo=&fileId=
export async function deleteOtherFile(params) {
  const { data } = await request({
    url: 'person/archive/deleteFile',
    method: 'delete',
    params: params,
  });
  return data;
}

// 查紧急联系人
export async function queryContactPerson(params) {
  const { data } = await request({
    url: 'person/archive/queryContactPerson',
    method: 'get',
    params: params,
  });
  return data;
}
// 删除紧急联系人
export async function deleteContactPerson(params) {
  const { data } = await request({
    url: 'person/archive/deleteContactPerson',
    method: 'get',
    params: params,
  });
  return data;
}
/**
 * 查询人员岗前教育数据
 */
export async function queryPrejobEducationList(id) {
  const { data } = await request({
    url: `/person/archive/queryPrejobEducationList?idNo=${id}`,
    method: 'get',
  });
  return data;
}

// 查询人员经历项目标段
export async function queryProjectOrgs(params) {
  const { data } = await request({
    url: '/person/archive/queryPojectOrgs',
    method: 'get',
    params: params,
  });
  return data;
}
// 查询人员合同数据
export async function archiveQueryContractList(params) {
  const { data } = await request({
    url: '/person/archive/queryContractList',
    method: 'get',
    params: params,
  });
  return data;
}
// 查询人员体检数据
export async function archiveQueryHealthReportList(params) {
  const { data } = await request({
    url: '/person/archive/queryHealthReportList',
    method: 'get',
    params: params,
  });
  return data;
}
// 查询人员培训交底统计数据
export async function archiveQueryStatistics(params) {
  const { data } = await request({
    url: '/person/archive/educate/statistics',
    method: 'get',
    params: params,
  });
  return data;
}
// 查询人员培训交底列表
export async function archiveQueryTrainingList(params) {
  const { data } = await request({
    url: '/person/archive/educate/list',
    method: 'get',
    params: params,
  });
  return data;
}
// 查询人员隐患内部报告统计数据
export async function archiveQueryHiddenDangerStatistics(params) {
  const { data } = await request({
    url: '/system/pdAwardGrant/countTheNumberRewardsForPerson',
    method: 'get',
    params: params,
  });
  return data;
}

// 查询人员隐患内部报告列表
export async function archiveQueryHiddenDangerList(params) {
  const { data } = await request({
    url: '/system/report/log/listForPersonArchive',
    method: 'get',
    params,
  });
  return data;
}
