import type { IdentityTypeEnum } from '@/enums/global';
import type { MenuType } from '@/enums/menu';
import type { UseRequestOptions } from '@/types/vue-request';
import { request } from '@/utils/request';
import { useRequest } from 'vue-request';

export type RoleMenuQueryParams =
  | {
      projectId?: string;
      orgId?: string;
      roleId: string;
      roleName?: string;
      menuId?: string;
      menuCode?: string;
      appId?: string;
      isManage: string;
      identity?: IdentityTypeEnum;
      menuType?: MenuType | string;
      identityId?: string;
    }
  | {
      supervisionId?: string;
      roleId: string;
      roleName?: string;
      menuId?: string;
      menuCode?: string;
      appId?: string;
      isManage: string;
      identity?: IdentityTypeEnum;
      menuType?: MenuType | string;
      identityId?: string;
    };

export interface MenuItem {
  menuId: string;
  parentId: string;
  menuName: string;
  menuCode: string;
  path: string;
  component: string | null;
  queryParam: string | null;
  menuType: string;
  visible: boolean;
  status: boolean;
  perms: string;
  icon: string;
  selected: string;
  children: MenuItem[] | null;
  cache: boolean;
  frame: boolean;
  orderNum: number;
}

export async function queryRoleMenuList(params: RoleMenuQueryParams) {
  // const url = '/roleMenu/queryList';
  const url = '/roleMenu/queryRelationList';

  const { data } = await request<ApiResult<MenuItem[]>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useQueryRoleMenuList(params?: UseRequestOptions<typeof queryRoleMenuList>) {
  const { data, error, loading, runAsync } = useRequest(queryRoleMenuList, {
    manual: true,
    ...params,
  });

  return {
    menuListResult: data,
    menuListError: error,
    menuListLoading: loading,
    queryRoleMenuList: runAsync,
  };
}

export async function queryRoleMenuTree(params: RoleMenuQueryParams) {
  const url = '/roleMenu/queryList/tree';

  const { data } = await request<ApiResult<MenuItem[]>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useQueryRoleMenuTree(params?: UseRequestOptions<typeof queryRoleMenuTree>) {
  const { data, error, loading, runAsync } = useRequest(queryRoleMenuTree, {
    manual: true,
    ...params,
  });

  return {
    menuTreeResult: data,
    menuTreeError: error,
    menuTreeLoading: loading,
    queryRoleMenuTree: runAsync,
  };
}

export async function queryRoleAppMenuTree(params: RoleMenuQueryParams) {
  const url = '/roleMenu/queryAppTree';

  const { data } = await request<ApiResult<MenuItem[]>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useQueryRoleAppMenuTree(params?: UseRequestOptions<typeof queryRoleAppMenuTree>) {
  const { data, error, loading, runAsync } = useRequest(queryRoleAppMenuTree, {
    manual: true,
    ...params,
  });

  return {
    appMenuTreeResult: data,
    appMenuTreeError: error,
    appMenuTreeLoading: loading,
    queryRoleAppMenuTree: runAsync,
  };
}
