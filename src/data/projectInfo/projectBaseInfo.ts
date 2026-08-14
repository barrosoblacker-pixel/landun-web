import { request } from '@/utils/request';
interface FileItem {
  id: string;
  projectId: string;
  orgId: string;
  createTime: string;
  updateTime: string | null;
  delFlag: boolean;
  createBy: string | null;
  updateBy: string | null;
  fileName: string;
  fileHash: string;
  fileSize: number;
  ext: string;
  fileUrl: string;
  filePath: string;
  storageType: string;
}
interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

interface FileList {
  SAFETY_MANAGEMENT_OBJECTIVES_SCREENSHOT: FileItem[];
  CONSTRUCT_LICENSE: FileItem[];
  APPROVAL_FILE: FileItem[];
  CONSTRUCT_DESIGN_APPROVAL: FileItem[];
  SAFETY_MANAGEMENT_STANDARD_SCREENSHOT: FileItem[];
  SAFETY_RESPONSIBILITY_SCREENSHOT: FileItem[];
  SAFETY_CONDITIONS_SCREENSHOT: FileItem[];
  SAFETY_CREDIT_SCREENSHOT: FileItem[];
  EFFECT_PIC: FileItem[];
  SAFETY_COST_SCREENSHOT: FileItem[];
}

interface User {
  id?: string;
  name?: string;
  role?: string;
}

export interface ProjectCompletenessItem {
  name: string;
  completedFields: number;
  totalFields: number;
  percentage: number;
}

export interface ProjectCompleteness {
  percentage: number;
  basicInfo: ProjectCompletenessItem;
  generalInfo: ProjectCompletenessItem;
  approvalRecords: ProjectCompletenessItem;
}

export interface ProjectStaticInfo {
  sgContract: number;
  sgContractCompareLastMonth: number;
  jlContract: number;
  jlContractCompareLastMonth: number;
  inPersonNum: number;
  inPersonNumCompareLastMonth: number;
  inDeviceNum: number;
  inDeviceNumCompareLastMonth: number;
}

export interface ProjectData {
  id: string;
  name: string;
  type: string;
  regulatoryUnitId: string;
  approvalDate: string;
  constructLicenseDate: string;
  constructDesignApprovalDate: string;
  intro: string;
  manageGoal: string;
  staffNorm: string;
  remark: string;
  stop: boolean;
  audited: boolean;
  delFlag: boolean;
  createTime: string;
  updateTime: string;
  createBy: User;
  updateBy: User;
  regulatoryUnit: string;
  fileList: FileList;
  zhbId?: string | number | null;
  staticInfo?: ProjectStaticInfo;
  dataCompleteness?: ProjectCompleteness;
}

// 查询项目信息集合
export async function getProjectList(params?: ProjectData) {
  const { data } = await request({
    url: '/project/queryList',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 新增项目信息
 */
export async function addProject(params?: ProjectData) {
  const { data } = await request({
    url: '/project/add',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 项目详情
 */
export async function getProjectDetail(id?: string | number): Promise<ApiResponse<ProjectData>> {
  const { data } = await request<ApiResponse<ProjectData>>({
    url: `/project/getDetail?id=${id}`,
    method: 'GET',
  });

  return data;
}

/**
 * 更新项目信息
 */
export async function updateProject(params?: ProjectData) {
  const { data } = await request({
    url: '/project/update',
    method: 'POST',
    data: params,
  });
  return data;
}

/**
 * 删除项目
 */
export async function deleteFireFacility(id?: string | number) {
  const { data } = await request({
    url: `/project/delete?id=${id}`,
    method: 'GET',
    data: id,
  });
  return data;
}

/**
 * 查询项目文件
 */
export async function queryProjectFiles(projectId?: string | number) {
  const { data } = await request({
    url: `/project/queryProjectFiles?projectId=${projectId}`,
    method: 'GET',
    data: projectId,
  });
  return data;
}

/**
 * 关联项目文件
 */
export async function relateProjectFiles(params?: ProjectData) {
  const { data } = await request({
    url: `/project/relateProjectFiles`,
    method: 'POST',
    data: params,
  });
  return data;
}
