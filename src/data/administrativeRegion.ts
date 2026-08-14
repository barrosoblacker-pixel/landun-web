import type { UseRequestOptions } from '@/types/vue-request';
import { request } from '@/utils/request';
import { useRequest } from 'vue-request';

export interface RegionItem {
  id: string;
  parentId: string;
  name: string;
  type: string;
}

export interface RegionItemWithChildren extends RegionItem {
  children: RegionItemWithChildren[];
}

export async function getRegionTree() {
  const url = '/administrativeRegion/queryRegionTree';

  const { data } = await request<ApiResult<RegionItemWithChildren[]>>({
    url,
    method: 'get',
  });

  return data;
}

export function useGetRegionTree(params?: UseRequestOptions<typeof getRegionTree>) {
  const { data, error, loading, runAsync } = useRequest(getRegionTree, { manual: true, ...params });
  return {
    getRegionTreeResult: data,
    getRegionTreeError: error,
    getRegionTreeLoading: loading,
    getRegionTree: runAsync,
  };
}

export interface GetRegionListFlatParams {
  name?: string;
  parentId?: string;
  type?: string;
}

export async function getRegionListFlat(params: GetRegionListFlatParams) {
  const url = '/administrativeRegion/queryRegion/params';

  const { data } = await request<ApiResult<RegionItem[]>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useGetRegionListFlat(params?: UseRequestOptions<typeof getRegionListFlat>) {
  const { data, error, loading, runAsync } = useRequest(getRegionListFlat, { manual: true, ...params });
  return {
    getRegionListFlatResult: data,
    getRegionListFlatError: error,
    getRegionListFlatLoading: loading,
    getRegionListFlat: runAsync,
  };
}
