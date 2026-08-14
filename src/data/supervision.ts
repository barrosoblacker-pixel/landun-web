import type { SupervisionType } from '@/enums/auth';
import type { UseRequestOptions } from '@/types/vue-request';
import { request } from '@/utils/request';
import type { IdentityType } from '@/views/Authorization/components/AuthorizationTypes';
import { useRequest } from 'vue-request';

export interface SupervisionParams {
  likeName?: string;
  provincial?: string;
  city?: string;
  county?: string;
  type: SupervisionType;
  sortType?: string;
}

export interface SupervisionItem {
  count: number;
  provincialName: string;
  cityName: string;
  countyName: string;
  id: string;
  name: string;
  provincial: string;
  city: string;
  county: string;
  type: IdentityType;
  delFlag: boolean;
  createBy: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateBy: {
    userId: string;
    name: string;
    identityId: string;
  };
}

export async function getSupervisionList(params: SupervisionParams) {
  const url = '/supervision/queryList';

  const { data } = await request<ApiResult<SupervisionItem[]>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useGetSupervisionList(params?: UseRequestOptions<typeof getSupervisionList>) {
  const { data, error, loading, runAsync, refreshAsync } = useRequest(getSupervisionList, { manual: true, ...params });
  return {
    getSupervisionListResult: data,
    getSupervisionListError: error,
    getSupervisionListLoading: loading,
    getSupervisionList: runAsync,
    refreshSupervisionList: refreshAsync,
  };
}

export interface AddSupervisionParams {
  id: string;
  name: string;
  provincial: string;
  city: string;
  county: string;
  type: string;
}

export async function addSupervision(params: AddSupervisionParams) {
  const url = '/supervision/add';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useAddSupervision(params?: UseRequestOptions<typeof addSupervision>) {
  const { data, error, loading, runAsync } = useRequest(addSupervision, { manual: true, ...params });
  return {
    addSupervisionResult: data,
    addSupervisionError: error,
    addSupervisionLoading: loading,
    addSupervision: runAsync,
  };
}

export async function updateSupervision(params: AddSupervisionParams) {
  const url = '/supervision/update';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useUpdateSupervision(params?: UseRequestOptions<typeof updateSupervision>) {
  const { data, error, loading, runAsync } = useRequest(updateSupervision, { manual: true, ...params });
  return {
    updateSupervisionResult: data,
    updateSupervisionError: error,
    updateSupervisionLoading: loading,
    updateSupervision: runAsync,
  };
}

export async function getSupervisionDetail(params: { id: string }) {
  const url = '/supervision/getDetail';

  const { data } = await request<ApiResult<SupervisionItem>>({
    url,
    method: 'get',
    params,
  });

  return data;
}

export function useGetSupervisionDetail(params?: UseRequestOptions<typeof getSupervisionDetail>) {
  const { data, error, loading, runAsync } = useRequest(getSupervisionDetail, { manual: true, ...params });
  return {
    getSupervisionDetailResult: data,
    getSupervisionDetailError: error,
    getSupervisionDetailLoading: loading,
    getSupervisionDetail: runAsync,
  };
}

export async function deleteSupervision(params: { id: string }) {
  const url = '/supervision/delete';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'get',
    params,
  });

  return data;
}

export function useDeleteSupervision(params?: UseRequestOptions<typeof deleteSupervision>) {
  const { data, error, loading, runAsync } = useRequest(deleteSupervision, { manual: true, ...params });
  return {
    deleteSupervisionResult: data,
    deleteSupervisionError: error,
    deleteSupervisionLoading: loading,
    deleteSupervision: runAsync,
  };
}
