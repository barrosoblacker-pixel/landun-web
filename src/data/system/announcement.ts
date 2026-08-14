import type { UseRequestOptions } from '@/types/vue-request';
import { enumToOptions } from '@/utils/enum';
import { request } from '@/utils/request';
import { useRequest } from 'vue-request';

export enum PushType {
  IMMEDIATELY = '0',
  LATER = '1',
}

export const pushTypeOptions = enumToOptions(PushType, {
  IMMEDIATELY: '立即推送',
  LATER: '定时推送',
});

export enum ByIdentityRange {
  INDUSTRY_SUPERVISION = 'INDUSTRY_SUPERVISION',
  ENTERPRISE_SUPERVISION = 'ENTERPRISE_SUPERVISION',
  PROJECT_SUPERVISION = 'PROJECT_SUPERVISION',
  PROJECT_MANAGER = 'PROJECT_MANAGER',
  ADMIN = 'ADMIN',
}

export const byIdentityRangeOptions = enumToOptions(ByIdentityRange, {
  INDUSTRY_SUPERVISION: '行业监管',
  ENTERPRISE_SUPERVISION: '企业监管',
  PROJECT_SUPERVISION: '项目监管',
  PROJECT_MANAGER: '项目管理',
  ADMIN: '系统管理',
});

export enum ByProjectRange {
  CONSTRUCTION_SECTION = 'CONSTRUCTION_SECTION',
  SUPERVISOR_SECTION = 'SUPERVISOR_SECTION',
  CONSTRUCTION_COMPANY_SECTION = 'CONSTRUCTION_COMPANY_SECTION',
}

export const byProjectRangeOptions = enumToOptions(ByProjectRange, {
  CONSTRUCTION_SECTION: '建设标段',
  SUPERVISOR_SECTION: '监理标段',
  CONSTRUCTION_COMPANY_SECTION: '施工标段',
});

export type PushRange = ByIdentityRange | ByProjectRange;
export type FileItem = {
  createBy: null;
  createTime: string;
  delFlag: boolean;
  ext: string;
  fileHash: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  fileUrl: string;
  id: string;
  orgId: string;
  projectId: string;
  storageType: string;
  updateBy: null;
  updateTime: string;
};
export interface GetAnnouncementListParams {
  /**
   * 推送内容
   */
  content?: string;
  /**
   * 创建人信息
   */
  createBy?: UserInfo;
  /**
   * 创建时间
   */
  createTime?: number;
  /**
   * 删除标识,true 删除，false 没有删除
   */
  delFlag?: boolean;
  /**
   * 结束日期
   */
  endDate?: string;
  /**
   * 档案编号
   */
  fileNo?: string;
  /**
   * 主键id
   */
  id?: string;
  ids?: string[];
  /**
   * 机构/标段id
   */
  orgId?: string;
  /**
   * 页码
   */
  pageNumber?: number;
  /**
   * 页大小
   */
  pageSize?: number;
  /**
   * 项目id
   */
  projectId?: string;
  /**
   * 推送方式（Y/N）
   */
  push?: PushType;
  pushList?: PushType[];

  /**
   * 推送日期
   */
  pushDate?: string;
  /**
   * 推送选择
   */
  pushRange?: PushRange | undefined;
  /**
   * 推送范围类型：GLOBAL, PUSH_IDENTITY, PUSH_PROJECT
   */
  rangeType?: RangeType;
  /**
   * 推送范围类型筛选集合
   */
  rangeTypes?: RangeType[];
  /**
   * 备注
   */
  remark?: string;
  /**
   * 开始日期
   */
  startDate?: string;
  /**
   * 状态：WAITING, RELEASED, DRAFT, RETRACTED
   */
  status?: AnnouncementStatus;
  /**
   * 状态集合
   */
  statuses?: AnnouncementStatus[];
  /**
   * 时效开关（1-开启，0-关闭）
   */
  switchFlag?: boolean;
  /**
   * 标题
   */
  title?: string;
  /**
   * 更新人信息
   */
  updateBy?: UserInfo;
  /**
   * 更新时间
   */
  updateTime?: number;
  keyWord?: string;
}

/**
 * 创建人信息
 *
 * UserInfo
 *
 * 更新人信息
 */
export interface UserInfo {
  /**
   * 身份id
   */
  identityId?: string;
  /**
   * 账号名称
   */
  name?: string;
  /**
   * 账号id
   */
  userId?: string;
}

/**
 * 推送范围类型：GLOBAL, PUSH_IDENTITY, PUSH_PROJECT
 */
export enum RangeType {
  Global = 'GLOBAL',
  PushIdentity = 'PUSH_IDENTITY',
  PushProject = 'PUSH_PROJECT',
}

export const rangeTypeOptions = enumToOptions(RangeType, {
  Global: '全局推送',
  PushIdentity: '按身份类型',
  PushProject: '按项目标段',
});

/**
 * 状态：WAITING, RELEASED, DRAFT, RETRACTED
 */
export enum AnnouncementStatus {
  Draft = 'DRAFT',
  Released = 'RELEASED',
  Retracted = 'RETRACTED',
  Waiting = 'WAITING',
}

export const announcementStatusOptions = enumToOptions(AnnouncementStatus, {
  Draft: '草稿',
  Released: '已发布',
  Retracted: '已撤销',
  Waiting: '等待中',
});

export interface AnnouncementItem {
  /**
   * 推送内容
   */
  content?: string;
  /**
   * 创建人信息
   */
  createBy?: UserInfo;
  /**
   * 创建时间
   */
  createTime?: number;
  /**
   * 删除标识,true 删除，false 没有删除
   */
  delFlag?: boolean;
  /**
   * 档案编号
   */
  fileNo?: string;
  file?: FileItem[];
  fileUrl?: string;
  /**
   * 主键id
   */
  id?: string;
  /**
   * 机构/标段id
   */
  orgId?: string;
  /**
   * 项目id
   */
  projectId?: string;
  /**
   * 推送方式（Y/N）
   */
  push?: PushType;
  /**
   * 推送日期
   */
  pushDate?: string;
  /**
   * 推送选择
   */
  pushRange?: PushRange;
  /**
   * 推送范围类型：GLOBAL, PUSH_IDENTITY, PUSH_PROJECT
   */
  rangeType?: RangeType;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 状态：WAITING, RELEASED, DRAFT, RETRACTED
   */
  status?: AnnouncementStatus;
  /**
   * 时效开关（1-开启，0-关闭）
   */
  switchFlag?: boolean;
  /**
   * 标题
   */
  title?: string;
  /**
   * 更新人信息
   */
  updateBy?: UserInfo;
  /**
   * 更新时间
   */
  updateTime?: number;
}

export async function getAnnouncementList(params: GetAnnouncementListParams) {
  const url = '/system/announcement/list';

  const { data } = await request<ApiResult<AnnouncementItem[], 'rows'>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useGetAnnouncementList(params?: UseRequestOptions<typeof getAnnouncementList>) {
  const { data, error, loading, runAsync, refreshAsync } = useRequest(getAnnouncementList, { manual: true, ...params });

  return {
    getAnnouncementListResult: data,
    getAnnouncementListError: error,
    getAnnouncementListLoading: loading,
    getAnnouncementList: runAsync,
    refreshAnnouncementList: refreshAsync,
  };
}

export async function addAnnouncement(params: GetAnnouncementListParams) {
  const url = '/system/announcement/add';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useAddAnnouncement(params?: UseRequestOptions<typeof addAnnouncement>) {
  const { data, error, loading, runAsync } = useRequest(addAnnouncement, { manual: true, ...params });

  return {
    addAnnouncementResult: data,
    addAnnouncementError: error,
    addAnnouncementLoading: loading,
    addAnnouncement: runAsync,
  };
}

export async function updateAnnouncement(params: GetAnnouncementListParams) {
  const url = '/system/announcement/edit';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useUpdateAnnouncement(params?: UseRequestOptions<typeof updateAnnouncement>) {
  const { data, error, loading, runAsync } = useRequest(updateAnnouncement, { manual: true, ...params });

  return {
    updateAnnouncementResult: data,
    updateAnnouncementError: error,
    updateAnnouncementLoading: loading,
    updateAnnouncement: runAsync,
  };
}

export async function deleteAnnouncementBatch(params: { ids: string[] }) {
  const url = '/system/announcement/delete/' + params.ids;

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'delete',
  });

  return data;
}

export function useDeleteAnnouncementBatch(params?: UseRequestOptions<typeof deleteAnnouncementBatch>) {
  const { data, error, loading, runAsync } = useRequest(deleteAnnouncementBatch, { manual: true, ...params });

  return {
    deleteAnnouncementBatchResult: data,
    deleteAnnouncementBatchError: error,
    deleteAnnouncementBatchLoading: loading,
    deleteAnnouncementBatch: runAsync,
  };
}

export async function getAnnouncementDetail(params: { id: string }) {
  const url = '/system/announcement/query/' + params.id;

  const { data } = await request<ApiResult<AnnouncementItem>>({
    url,
    method: 'get',
  });

  return data;
}

export function useGetAnnouncementDetail(params?: UseRequestOptions<typeof getAnnouncementDetail>) {
  const { data, error, loading, runAsync } = useRequest(getAnnouncementDetail, { manual: true, ...params });

  return {
    getAnnouncementDetailResult: data,
    getAnnouncementDetailError: error,
    getAnnouncementDetailLoading: loading,
    getAnnouncementDetail: runAsync,
  };
}

export async function getUserAnnouncementList(params: GetAnnouncementListParams) {
  const url = '/system/announcement/indexList';

  const { data } = await request<ApiResult<AnnouncementItem[]>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useGetUserAnnouncementList(params?: UseRequestOptions<typeof getUserAnnouncementList>) {
  const { data, error, loading, runAsync } = useRequest(getUserAnnouncementList, { manual: true, ...params });

  return {
    getUserAnnouncementListResult: data,
    getUserAnnouncementListError: error,
    getUserAnnouncementListLoading: loading,
    getUserAnnouncementList: runAsync,
  };
}
