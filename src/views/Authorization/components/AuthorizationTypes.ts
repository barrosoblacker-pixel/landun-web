// 定义身份类型和权限项的类型
export interface IdentityType {
  id: string;
  name: string;
}

export interface PermissionItem {
  id?: string;
  name?: string;
  menuId?: string;
  menuName?: string;
  roleId?: string;
  used?: string;
  stopped?: boolean;
  identityId?: string;
}
export interface PermissionRoseate {
  label: string;
  value: string;
}
// 定义应用项的类型
export interface AppItem {
  menuId: string;
  selected: boolean;
  menuName: string;
  children?: SubAppItem[];
}

export interface SubAppItem {
  menuId: string;
  selected: boolean;
  menuName: string;
  children?: SubSubAppItem[];
}

export interface SubSubAppItem {
  menuId: string;
  selected: boolean;
  menuName: string;
}
// 定义权限项的类型
export interface PermissionRole {
  name?: string | undefined;
  orgId?: string | undefined;
  isDefault?: string | number | null;
  projectId?: string | undefined;
  id?: string | undefined | null;
}
