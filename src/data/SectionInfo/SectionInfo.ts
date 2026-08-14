import { request } from '@/utils/request';
// 附件接口
interface Attachment {
  category: string;
  type: string;
  fileIds: string[]; // 文件ID列表
}
interface ProjectDTO {
  id: string;
  projectId: string;
  logoFileId: string;
  name: string;
  code: string;
  certification: string;
  type: string; // 可以进一步细化为枚举，如：type: ProjectType;

  lng: number;
  lat: number;
  location: string;

  price: number;
  cost: number;

  mileageSegment: string;
  mileage: number;

  startDate: string; // ISO 8601 date-time 格式："2025-06-17 14:30:25"
  endDate: string;
  signDate: string;

  projectGeneralize: string;
  climate: string;
  hydrological: string;
  topography: string;
  intro: string;
  safetyManage: string;
  remark: string;

  childOrgIds: string[]; // 假设是字符串 ID 列表

  attachments: Attachment[];
  orgApplication: boolean;
  audited: boolean;
}
/**
 * 查询标段信息详情
 */
export async function getSectionDetail(id?: string | number) {
  const { data } = await request({
    url: `/org/getDetail?id=${id}`,
    method: 'GET',
  });
  return data;
}

/**
 * 更新标段信息
 */
export async function updateSection(params?: ProjectDTO) {
  const { data } = await request({
    url: '/org/update',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 查询标段信息组
 */
export async function queryGroupList(params?: ProjectDTO) {
  const { data } = await request({
    url: '/org/queryGroupList',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 新增保险附件信息

 */
export async function addInsuranceFile(params?: ProjectDTO) {
  const { data } = await request({
    url: '/orgInsurance/add',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 查询单位保险附件信息
 */
export async function queryInsuranceFile(id?: ProjectDTO) {
  const { data } = await request({
    url: `/orgInsurance/queryList?orgId=${id}`,
    method: 'GET',
  });
  return data;
}

/**
 * 删除保险附件信息
 */
export async function delInsuranceFile(id?: ProjectDTO) {
  const { data } = await request({
    url: `/orgInsurance/delete?id=${id}`,
    method: 'GET',
  });
  return data;
}
