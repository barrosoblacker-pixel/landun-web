import { request } from '@/utils/request';
interface CreateBy {
  userId: string;
  name: string;
  identityId: string;
}

interface UpdateBy {
  userId: string;
  name: string;
  identityId: string;
}

interface FieldsItem {
  name: string;
  data: string;
}

interface DataItem {
  id: string;
  projectId: string;
  projectName: string;
  orgId: string;
  orgName: string;
  orgCode: string;
  createTime: number;
  updateTime: number;
  createBy: CreateBy;
  updateBy: UpdateBy;
  type: string;
  model: string;
  title: string;
  name: string;
  remark: string;
  content: string;
  link: string;
  fields: FieldsItem[];
}

interface ApiResponse {
  code: number;
  msg: string;
  data: DataItem[];
}

/**
 * 获取通知模板模块列表
 */
export async function getModelList(params?: DataItem) {
  const { data } = await request({
    url: '/system/sysNoticeTemplate/getModelList',
    method: 'GET',
    data: params,
  });
  return data;
}

/**
 * 获取通知模板标题列表
 */
export async function getTitleList(model?: string) {
  const { data } = await request({
    url: `/system/sysNoticeTemplate/getTitleList?model=${model}`,
    method: 'GET',
  });
  return data;
}

/**
 * 获取通知模板列表
 */
export async function getNoticeTemplateList(params?: ApiResponse) {
  const { data } = await request({
    url: `/system/sysNoticeTemplate/getList`,
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 获取通知模板详情
 */
export async function getNoticeTemplateInfo(params?: ApiResponse) {
  const { data } = await request({
    url: `/system/sysNoticeTemplate/info`,
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 编辑通知模板
 */
export async function editNoticeTemplate(params?: ApiResponse) {
  const { data } = await request({
    url: `/system/sysNoticeTemplate/edit`,
    method: 'POST',
    data: params,
  });
  return data;
}
