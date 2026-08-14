export interface OrderItem {
  column?: string; // 需要进行排序的字段
  asc?: boolean; // 是否正序排列，默认 true
}
export interface UserManage extends PageQuery {
  sex?: string; // 性别
  unionSupervisionId?: string;
  excludeIdentityTypes?: string[];
  orgIds?: string[];
  id?: string; // 用户审核id
  projectId?: string; // 项目id
  orgId?: string; // 组单位（标段）id
  accountId?: string; // 用户id
  status?: string; // 身份帐号状态
  name?: string; // 姓名
  phoneNumber?: string; // 手机号
  idNumber?: string; // 身份证号
  type?: string; // 用户类型
  departmentId?: string; // 部门id
  departmentName?: string; // 部门名称
  postId?: string; // 岗位id
  postName?: string; // 岗位名称
  roleId?: string; // 角色id
  roleName?: string; // 角色名称
  approveStatus?: string; // 审批状态
  approvePeopleId?: string; // 审核人员id
  approvePeopleName?: string; // 审核人员
  approveDate?: string; // 审核日期
  searchValue?: string; // 关键字
  approveInstructions?: string; // 审核说明
  leadGroup?: string; // 领导小组
  emergencyResponseGroup?: string; // 应急小组
  postResponsibilities?: string; // 岗位职责
  whetherSignLetter?: string; // 责任书是否签订
  signLetterDate?: string; // 签订日期
  responsibilityFileUrl?: string; // 责任书文件url
  responsibilityFileName?: string; // 责任书文件名称
  remark?: string; // 说明
  delFlag?: number; // 已删除 0否 1是
  createBy?: string; // 创建人信息
  createTime?: string; // 创建时间
  updateBy?: string; // 更新人信息
  updateTime?: string; // 更新时间
  total?: number; // 总数，默认 0
  orgCode?: string; // 组织机构编码
  size?: number; // 每页显示条数，默认 10
  current?: number; // 当前页，默认 1
  orders?: OrderItem[]; // 排序字段信息，默认 []
  optimizeCountSql?: boolean; // 自动优化 COUNT SQL，默认 true
  searchCount?: boolean; // 是否进行 count 查询，默认 true
  optimizeJoinOfCountSql?: boolean; // {@link #optimizeJoinOfCountSql()} 默认 true
  maxLimit?: number; // 单页分页条数限制
  countId?: string; // countId
  title?: string;
  sectionId?: string;
  specialty?: string;
  orgName?: string;
  allocationPermissions?: string; //分配权限
  authenticationTime?: string; //认证时间
  projectName?: string;
  supervisionId?: string; //监管单位 ID
  includeIdentityTypes?: string; //当前标段的管理人员
  major?: string; //专业
  profession?: string; // 职称
}

export interface GetIdentityListParams {
  statusList: string[];
  excludeIdentityTypes: string[];
  // 其他基础属性...
  projectId?: string; // 可选属性，加 ? 表示可能不存在
  orgId?: string;
  supervisionId?: string;
  // 还有分页、搜索相关的属性，也可以在这里补充
  [key: string]: unknown; // 允许动态添加其他属性（可选，根据实际需求决定是否保留）
}

export interface SearchParams {
  sort: string;
  statusList: string[]; // 改成合理的类型，比如 string[]，别用 never[]（never[] 基本用不上，除非明确要 “不可能有值的数组”）
  // 其他属性...
  name?: string;
  phoneNumber?: string;
}
