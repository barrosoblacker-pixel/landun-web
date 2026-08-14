//部门岗位-type
type Nullable<T> = T | null | undefined;
// 部门岗位基础
interface BaseType {
  id?: Nullable<string | number>;
  name?: Nullable<string>;
  codeId?: Nullable<string>;
  sort?: Nullable<string | number>;
  type?: Nullable<string | number>;
  status?: string | number;
  allowDel?: Nullable<string | number>;
  post?: Nullable<string | number | boolean>;
  children?: Nullable<BaseType[]>; // 递归定义子节点
}
//   岗位-type
export interface PostType extends BaseType {
  orgId?: string;
  postId?: Nullable<string | number>;
  postName?: Nullable<string>;
  postSort?: Nullable<string | number>;
  isPost?: Nullable<boolean>; // 明确布尔值类型
  departmentId?: Nullable<string | number>;
}
//   部门岗位-type
export interface DepartPositionType extends BaseType {
  orgId?: string;
  departmentId?: Nullable<string | number>;
  departmentName?: Nullable<string>;
  isPost?: Nullable<boolean>; // 可选布尔值
  posts?: Nullable<PostType[]>; // 关联的岗位列表
}
