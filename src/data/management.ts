import type { UseRequestOptions } from '@/types/vue-request';
import { request } from '@/utils/request';
import { useRequest } from 'vue-request';

export interface GetProjectTypeListParams {
  managementDifferentiation: string;
  parentId?: string;
  status?: number | string | boolean;
  distinguishData?: string;
  managementTypeName?: string;
}

export interface ProjectTypeItem {
  parentId: string;
  orderNum: string;
  status: string;
  management_differentiation: string;
  managementTypeName: string;
  id: string;
  createTime: string;
  distinguishData: string;
  managementDifferentiation: string;
}

export async function getProjectTypeList(params: GetProjectTypeListParams) {
  const { data } = await request<ApiResult<ProjectTypeItem[]>>({
    url: '/management/list',
    method: 'post',
    data: params,
  });
  return data;
}

export function useGetProjectTypeList(params?: UseRequestOptions<typeof getProjectTypeList>) {
  const { data, error, loading, runAsync } = useRequest(getProjectTypeList, {
    manual: true,
    ...params,
  });

  return {
    getProjectTypeListResult: data,
    getProjectTypeListError: error,
    getProjectTypeListLoading: loading,
    getProjectTypeList: runAsync,
  };
}

export async function getProjectTypeDetail(params: { id: string }) {
  const url = `/management/details/${params.id}`;

  const { data } = await request<ApiResult<ProjectTypeItem>>({
    url,
    method: 'get',
  });

  return data;
}

export function useGetProjectTypeDetail(params?: UseRequestOptions<typeof getProjectTypeDetail>) {
  const { data, error, loading, runAsync } = useRequest(getProjectTypeDetail, {
    manual: true,
    ...params,
  });

  return {
    getProjectTypeDetailResult: data,
    getProjectTypeDetailError: error,
    getProjectTypeDetailLoading: loading,
    getProjectTypeDetail: runAsync,
  };
}
