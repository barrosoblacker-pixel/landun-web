import { request } from '@/utils/request';

export interface MenuManagementDto {
  path?: string;
  menuId?: string;
  parentId?: string;
  menuName?: string;
  icon?: string;
  menuType?: string;
  orderNum?: number;
  isFrame?: string;
  isCache?: string;
  visible?: boolean;
  status?: boolean;
  // "权限字符串"
  perms?: string;
  queryParam?: string;
  component?: string;
  menuCode?: string;
  id?: string;
}

export interface MenuVO extends BaseEntity {
  parentName?: string;
  parentId?: string | number;
  children?: MenuVO[];
  menuId?: string | number;
  menuName?: string;
  orderNum?: number;
  path?: string;
  component?: string;
  queryParam?: string;
  isFrame?: string;
  isCache?: string;
  menuType?: string;
  visible?: boolean;
  status?: boolean;
  icon?: string;
  remark?: string;
}

export interface MenuTreeVO extends BaseEntity {
  // "菜单名称"
  menuName?: string;
  // "菜单编号(唯一标识)"
  menuCode?: string;
  // "父及菜单id"
  parentId?: string;
  // "显示顺序"
  orderNum?: number;
  // "路由地址"
  path?: string;
  // "组件路径"
  component?: string;
  // "路由参数"
  queryParam?: string;
  // "是否为外链（0是 否）")
  isFrame?: boolean;
  // "是否缓存（0缓存 不缓存）")
  isCache?: boolean;
  // "类型"
  menuType?: string;
  // "显示状态（0显示 隐藏）")
  visible?: string;
  // "菜单状态（0正常 停用）")
  status?: boolean;
  // "权限字符串"
  perms?: string;
  // "菜单图标"
  icon?: string;
  // "子集菜单"
  childrenMenu?: MenuTreeVO[];
  // "备注"
  remark?: string;
  // "父级菜单名称"
  parentName?: string;
  // "菜单id"
  menuId?: string;
  // "账号id"
  userId?: string;
  // "账号名称"
  name?: string;
  //  "身份id"
  identityId?: string;
  // 主键id
  id?: string;
}

export async function getMenuTreeData(params?: MenuManagementDto) {
  const { data } = await request<ApiResult<MenuTreeVO[]>>({
    url: '/menu/list',
    method: 'post',
    data: params ?? {},
  });
  return data;
}

export async function addMenuTreeData(params: MenuManagementDto) {
  // 发起请求，获取菜单树数据
  const { data } = await request<ApiResult<MenuTreeVO[]>>({
    url: '/menu/add',
    method: 'post',
    data: params ?? {},
  });
  return data;
}

export async function deleteMenuTreeData(id: string[]) {
  // 发起请求，获取菜单树数据
  const { data } = await request<ApiResult<MenuTreeVO[]>>({
    url: '/menu/delete',
    method: 'post',
    data: id,
  });
  return data;
}

export async function getMenuTreeDetail(menuId: string) {
  // 发起请求，获取菜单树数据
  const { data } = await request<ApiResult<MenuTreeVO[]>>({
    url: `/menu/detail/${menuId}`,
    method: 'get',
  });
  return data;
}

export async function updateMenuTreeData(params: MenuManagementDto) {
  // 发起请求，获取菜单树数据
  const { data } = await request<ApiResult<MenuTreeVO[]>>({
    url: '/menu/edit',
    method: 'put',
    data: params ?? {},
  });
  return data;
}
