import { request } from '@/utils/request';
//获取证件列表
export async function getCertificateListService(params) {
  const { data } = await request({
    url: '/system/bscCertificate/page',
    method: 'post',
    data: params,
  });
  return data;
}
//证件-详情
export async function detailCertificateService(params) {
  const { data } = await request({
    url: '/system/bscCertificate/info',
    method: 'get',
    params,
  })||{};
  return data;
}
//证件-新增
export async function addCertificateService(params) {
  const { data } = await request({
    url: '/system/bscCertificate/add',
    method: 'post',
    data: params,
  });
  return data;
}
//证件-编辑
export async function editCertificateService(params) {
  const { data } = await request({
    url: '/system/bscCertificate/edit',
    method: 'post',
    data: params,
  });
  return data;
}
//证件-删除
export async function delCertificateService(id) {
  const { data } = await request({
    url: `/system/bscCertificate/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}
