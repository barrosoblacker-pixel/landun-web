import { request } from '@/utils/request';

// 全局模糊搜索参数类型
interface GlobalSearchParams {
  supervisionId?: string;
  projectId?: string;
  orgId?: string;
  identityId?: string;
  keyword?: string;
  timeFrame?: string;
  sortType?: string;
  parentMenu?: string[];
  childMenu?: string[];
  roleQuery?: {
    supervisionId?: string;
    projectId?: string;
    orgId?: string;
    appId?: string;
    roleId?: string;
    roleName?: string;
    menuId?: string;
    menuCode?: string;
    menuType?: string;
    isManage?: number;
    identity?: string;
  };
}

// 搜索结果类型
interface SearchResult {
  url?: string;
  name: string;
  content?: string;
  moduleName: string;
  projectName: string;
  orgCode: string;
  id: string;
  jumpPath: string;
  orgName: string;
  dataType: string;
}

// 模块配置类型
export interface ModuleConfig {
  moduleCode: string;
  moduleName: string;
  num: number;
  children?: ModuleConfig[];
  id: string;
}

// 全局搜索结果类型
interface GlobalSearchResult {
  configs: ModuleConfig[];
  items: SearchResult[];
}

// 搜索历史结果类型
interface SearchHistoryItem {
  keyword: string;
}

// 全局模糊搜索
export async function globalSearchQueryVague(params?: GlobalSearchParams) {
  const { data } = await request<ApiResult<GlobalSearchResult>>({
    url: `globalSearch/queryVague`,
    method: 'post',
    data: params,
  });
  return data;
}

// 搜索历史
export async function globalSearchQueryHistory(params?: { identityId?: string }) {
  const { data } = await request<ApiResult<SearchHistoryItem[]>>({
    url: `globalSearch/queryHistory`,
    method: 'get',
    params: params,
  });
  return data;
}

// 删除搜索历史
export async function globalSearchClearHistory(params?: { identityId?: string }) {
  const { data } = await request<ApiResult<null>>({
    url: `globalSearch/clearHistory`,
    method: 'get',
    params: params,
  });
  return data;
}
