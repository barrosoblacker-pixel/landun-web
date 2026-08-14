import { request } from '@/utils/request';
import type { UseRequestOptions } from '@/types/vue-request';
import { useRequest } from 'vue-request';
import { enumToOptions } from '@/utils/enum';

export interface AddSectionParams {
  projectId?: string;
  logoFileId?: string;
  name?: string;
  code?: string;
  type?: string;
  childOrgIds?: string[];
  orgApplication?: boolean;
  sort: number;
}

export interface SectionItem {
  sort: number;
  id: string;
  name: string;
  code: string;
  logo: string;
  type: string;
  lng: number;
  lat: number;
  location: string;
  price: number;
  cost: number;
  mileageSegment: string;
  mileage: number;
  startDate: string;
  endDate: string;
  signDate: string;
  projectGeneralize: string;
  climate: string;
  hydrological: string;
  topography: string;
  remark: string;
  delFlag: boolean;
  createTime: string;
  updateTime: string;
  createBy: string;
  updateBy: string;
  projectName: string;
  roleId: string;
  logoFile: {
    id: string;
    projectId: string;
    orgId: string;
    createTime: string;
    updateTime: string;
    delFlag: boolean;
    createBy: string;
    updateBy: string;
    fileName: string;
    fileHash: string;
    fileSize: number;
    ext: string;
    fileUrl: string;
    filePath: string;
    storageType: string;
  };
  children?: SectionItem[];
  files: {
    INSURANCE_RESPONSIBILITY: [
      {
        id: string;
        projectId: string;
        orgId: string;
        createTime: string;
        updateTime: string;
        delFlag: boolean;
        createBy: string;
        updateBy: string;
        fileName: string;
        fileHash: string;
        fileSize: number;
        ext: string;
        fileUrl: string;
        filePath: string;
        storageType: string;
      },
    ];
    INSURANCE_CREDIT: [
      {
        id: string;
        projectId: string;
        orgId: string;
        createTime: string;
        updateTime: string;
        delFlag: boolean;
        createBy: string;
        updateBy: string;
        fileName: string;
        fileHash: string;
        fileSize: number;
        ext: string;
        fileUrl: string;
        filePath: string;
        storageType: string;
      },
    ];
  };
  members: {
    SECURITY_DIRECTOR: {
      id: string;
      orgId: string;
      identityId: string;
      fullName: string;
      cellphone: string;
      type: string;
      delFlag: boolean;
      createTime: string;
      updateTime: string;
      createBy: string;
      updateBy: string;
    };
    PROJECT_MANAGER: {
      id: string;
      orgId: string;
      identityId: string;
      fullName: string;
      cellphone: string;
      type: string;
      delFlag: boolean;
      createTime: string;
      updateTime: string;
      createBy: string;
      updateBy: string;
    };
  };
}

export async function addSection(params: AddSectionParams) {
  const url = '/org/add';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useAddSection(params?: UseRequestOptions<typeof addSection>) {
  const { data, error, loading, runAsync } = useRequest(addSection, {
    manual: true,
    ...params,
  });

  return {
    addSectionResult: data,
    addSectionError: error,
    addSectionLoading: loading,
    addSection: runAsync,
  };
}

export interface UpdateSectionParams {
  id?: string;
  projectId?: string;
  logoFileId?: string;
  name?: string;
  code?: string;
  type?: string;
  lng?: number;
  lat?: number;
  location?: string;
  price?: number;
  cost?: number;
  mileageSegment?: string;
  mileage?: number;
  startDate?: string;
  endDate?: string;
  signDate?: string;
  projectGeneralize?: string;
  climate?: string;
  hydrological?: string;
  topography?: string;
  remark?: string;
  orgApplication?: boolean;
  childOrgIds?: string[];
  attachments?: [{ category: string; type: string; fileIds: string[] }, { category: string; type: string; fileIds: string[] }];
  members?: [{ fullName: string; cellphone: string; type: string }, { fullName: string; cellphone: string; type: string }];
}

export async function updateSection(params: UpdateSectionParams) {
  const url = '/org/update';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useUpdateSection(params?: UseRequestOptions<typeof updateSection>) {
  const { data, error, loading, runAsync } = useRequest(updateSection, {
    manual: true,
    ...params,
  });

  return {
    updateSectionResult: data,
    updateSectionError: error,
    updateSectionLoading: loading,
    updateSection: runAsync,
  };
}

export async function deleteSection(params: { id: string }) {
  const url = '/org/delete';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'get',
    params,
  });

  return data;
}

export function useDeleteSection(params?: UseRequestOptions<typeof deleteSection>) {
  const { data, error, loading, runAsync } = useRequest(deleteSection, {
    manual: true,
    ...params,
  });

  return {
    deleteSectionResult: data,
    deleteSectionError: error,
    deleteSectionLoading: loading,
    deleteSection: runAsync,
  };
}

export async function getSectionDetail(params: { id: string }) {
  const url = '/org/getDetail';

  const { data } = await request<ApiResult<SectionItem>>({
    url,
    method: 'get',
    params,
  });

  return data;
}

export function useGetSectionDetail(params?: UseRequestOptions<typeof getSectionDetail>) {
  const { data, error, loading, runAsync } = useRequest(getSectionDetail, {
    manual: true,
    ...params,
  });

  return {
    getSectionDetailResult: data,
    getSectionDetailError: error,
    getSectionDetailLoading: loading,
    getSectionDetail: runAsync,
  };
}

export interface GetSectionListParams {
  name?: string;
  code?: string;
  projectId?: string;
  type?: string;
}

export async function getSectionList(params: GetSectionListParams) {
  const url = '/org/queryList';

  const { data } = await request<ApiResult<SectionItem[]>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useGetSectionList(params?: UseRequestOptions<typeof getSectionList>) {
  const { data, error, loading, runAsync, refreshAsync } = useRequest(getSectionList, {
    manual: true,
    ...params,
  });

  return {
    getSectionListResult: data,
    getSectionListError: error,
    getSectionListLoading: loading,
    getSectionList: runAsync,
    refreshSectionList: refreshAsync,
  };
}

export enum SectionType {
  /**建设标段 */
  CONSTRUCTION_SECTION = 'CONSTRUCTION_SECTION',
  /**监理标段 */
  SUPERVISOR_SECTION = 'SUPERVISOR_SECTION',
  /**施工标段 */
  CONSTRUCTION_COMPANY_SECTION = 'CONSTRUCTION_COMPANY_SECTION',
}

export const sectionTypeOptions = enumToOptions(SectionType, {
  CONSTRUCTION_SECTION: '建设单位/现场管理机构',
  SUPERVISOR_SECTION: '监理标段',
  CONSTRUCTION_COMPANY_SECTION: '施工标段',
});

export interface SectionListItem {
  id: string;
  name: string;
  code: string;
  fullName: string | null;
  cellphone: string | null;
  createTime: string;
}

export interface SectionGroupItem {
  parentList: SectionListItem[];
  childList: SectionListItem[];
}

export interface GetSectionGroupListParams {
  name?: string;
  code?: string;
  projectId?: string;
  type?: SectionType;
}

export async function getSectionGroupList(params: GetSectionGroupListParams) {
  const url = '/org/queryGroupList';

  const { data } = await request<ApiResult<SectionGroupItem[]>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useGetSectionGroupList(params?: UseRequestOptions<typeof getSectionGroupList>) {
  const { data, error, loading, runAsync } = useRequest(getSectionGroupList, {
    manual: true,
    ...params,
  });

  return {
    getSectionGroupListResult: data,
    getSectionGroupListError: error,
    getSectionGroupListLoading: loading,
    getSectionGroupList: runAsync,
  };
}
