import { enumToOptions } from '@/utils/enum';
import { IdentityTypeEnum } from '@/enums/global';

export enum Professional {
  'STUDY' = 'STUDY',
  'WORK' = 'WORK',
  'TEACH' = 'TEACH',
}
export enum IdentityStatus {
  'ACTIVE' = 'ACTIVE',
  'DISABLED' = 'DISABLED',
  'CANCELLED' = 'CANCELLED',
}
export const IdentityStatusOpt = enumToOptions(IdentityStatus, {
  ACTIVE: ' 正常',
  DISABLED: '停用',
  CANCELLED: '注销',
});

export const professionalOptions = enumToOptions(Professional, {
  STUDY: ' 研高',
  WORK: '高工',
  TEACH: '教授',
});

// 身份类型枚举
export const IdentityType: Record<string, string> = {
  ADMIN: '系统管理',
  INDUSTRY_SUPERVISION: '行业监管',
  // ENTERPRISE_SUPERVISION: '企业监管',
  // PROJECT_SUPERVISION: '项目监管',
  INDUSTRY_EXPERT: '行业专家',
  PROJECT_MANAGER: '项目管理',
  // CONSTRUCTION: '参建三方-建设',
  // SUPERVISOR_UNIT: '参建三方-监理',
  // CONSTRUCTION_COMPANY: '参建三方-施工',
  // WORKER: '施工工人',
};

// ApiResult 接口定义
export interface ApiResults<T = null> {
  code: number;
  msg: string;
  total: number; // 总记录数
  rows: T; // 列表数据
  data?: T; // 导入数据
}

export interface UserAudit extends PageQuery {
  excludeIdentityTypes?: string[];
  id?: string; // 用户审核id
  projectId?: string; // 项目id
  orgId?: string; // 组单位（标段）id
  accountId?: string; // 用户id
  status?: string; // 身份帐号状态
  name?: string; // 姓名
  sex?: string; // 性别
  idNumber?: string; // 身份证号
  type?: string; // 用户类型
  departmentId?: string; // 部门id
  postId?: string; // 岗位id
  roleId?: string; // 角色id
  approveStatus?: string; // 审批状态
  approvePeopleId?: string; // 审核人员id
  approvePeopleName?: string; // 审核人员
  approveDate?: string; // 审核日期
  approveInstructions?: string; // 审核说明
  remark?: string; // 说明
  delFlag?: number; // 已删除 0否 1是
  createBy?: string; // 创建人信息
  createTime?: string; // 创建时间
  updateBy?: string; // 更新人信息
  updateTime?: string; // 更新时间
  orgIds?: string[];
  applyType?: string;
  identityId?: string;
  supervisionId?: string; // 监管单位id
}

export interface AuditInfo {
  type?: string;
  name?: string;
  deptName?: string;
  departmentName?: string;
  approveStatus: string;
  roleName?: string;
  roleId?: string;
  remark?: string;
  approvePeopleName?: string;
  id?: string;
  applyType?: string;
  identityId?: string;
}

const filteredEntries = Object.entries(IdentityTypeEnum)
  .filter(([key]) => key !== 'WORKER')
  .map(([key, value]) => {
    if (['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(key)) {
      return ['PROJECT_MANAGER', value];
    }
    return [key, value];
  });

const uniqueMap: Record<string, string> = {};

filteredEntries.forEach(([key, val]) => {
  if (!uniqueMap[key]) {
    uniqueMap[key] = val;
  }
});

const newIdentityTypeEnum = Object.fromEntries(Object.entries(uniqueMap));
export const IdentityTypeOptions = enumToOptions(newIdentityTypeEnum, {
  ADMIN: '系统管理',
  INDUSTRY_SUPERVISION: '行业监管',
  ENTERPRISE_SUPERVISION: '企业监管',
  PROJECT_SUPERVISION: '项目监管',
  PROJECT_MANAGER: '项目管理',
  INDUSTRY_EXPERT: '行业专家',
});
