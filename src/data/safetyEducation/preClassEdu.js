import { request } from '@/utils/request';
//班前教育-list
export async function getPreClassEduService(params) {
  const { data } = await request({
    url: '/system/bscBeforeEducation/getPage',
    method: 'post',
    data: params,
  });
  return data;
}
//班前教育-详情
export async function detailPreClassEduService(params) {
  const { data } =
    (await request({
      url: '/system/bscBeforeEducation/info',
      method: 'get',
      params,
    })) || {};
  return data;
}
//班前教育-新增
export async function addPreClassEduService(params) {
  const { data } = await request({
    url: '/system/bscBeforeEducation/add',
    method: 'post',
    data: params,
  });
  return data;
}
//班前教育-编辑
export async function editPreClassEduService(params) {
  const { data } = await request({
    url: '/system/bscBeforeEducation/edit',
    method: 'post',
    data: params,
  });
  return data;
}
//班前教育-删除
export async function delPreClassEduService(id) {
  const { data } = await request({
    url: `/system/bscBeforeEducation/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}
//班前教育-今日发布
export async function getTodayPublishEduService(params) {
  const { data } = await request({
    url: '/system/bscBeforeEducation/getTodayTask',
    method: 'post',
    data: params,
  });
  return data;
}
//班前教育-发布统计
export async function getAllPublishEduService(params) {
  const { data } = await request({
    url: '/system/bscBeforeEducation/getStatistics',
    method: 'post',
    data: params,
  });
  return data;
}
