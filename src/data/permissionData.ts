import type { UseRequestOptions } from '@/types/vue-request';
import { request } from '@/utils/request';
import { useRequest } from 'vue-request';

export interface SysOrgVO {
  id: string;
  projectId: string;
  logoFileId: string;
  name: string;
  code: string;
  type: string;
  lng: string;
  lat: string;
  location: string;
  price: string;
  cost: string;
  mileageSegment: string;
  mileage: string;
  startDate: string;
  endDate: string;
  signDate: string;
  projectGeneralize: string;
  climate: string;
  hydrological: string;
  topography: string;
  remark: string;
  childOrgIds: string;
  attachments: unknown;
  members: unknown;
  orgApplication: unknown;
  audited: boolean;
}

export interface SysProjectVO {
  id: string;
  regulatoryUnit: string;
  name: string;
  supervisionId: string;
  supervisionIds?: string[];
  type: string;
  approvalDate: string;
  constructLicenseDate: string;
  constructDesignApprovalDate: string;
  intro: string;
  manageGoal: string;
  staffNorm: string;
  remark: string;
  attachments: unknown;
  projectApplication: unknown;
  audited: boolean;
}

export interface SysSupervisionBO {
  id: string;
  name: string;
  provincial: string;
  city: string;
  county: string;
  type: string;
  createTime: string;
  updateTime: string;
  delFlag: boolean;
  createBy: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateBy: unknown;
  count: number;
  provincialName: string;
  cityName: string;
  countyName: string;
  roleId: string;
  stopped: boolean;
  areaId: string;
}

export interface AreaInfo {
  sysAdministrativeRegion: string;
  sysAdministrativeRegionId: string;
  children?: AreaInfo[];
}

// 定义请求参数类型
interface GetSectionFilterConfigParams {
  type: string;
}

export interface SectionFilterConfig {
  sysOrgVOList: SysOrgVO[];
  sysProjectVOList: SysProjectVO[];
  sysSupervisionBOList: SysSupervisionBO[];
  areaList: AreaInfo[];
}

export async function getSectionFilterConfig(params?: GetSectionFilterConfigParams) {
  const url = 'permissionData/permissions';

  const { data } = await request<ApiResult<SectionFilterConfig>>({
    url,
    method: 'post',
    data: params, // 将参数通过 POST body 发送
  });

  return data;
}

export function useGetSectionFilterConfig(params?: UseRequestOptions<typeof getSectionFilterConfig>) {
  const { data, error, loading, runAsync } = useRequest(getSectionFilterConfig, {
    manual: true,
    ...params,
  });

  return {
    getSectionFilterConfigResult: data,
    getSectionFilterConfigError: error,
    getSectionFilterConfigLoading: loading,
    getSectionFilterConfig: runAsync,
  };
}
