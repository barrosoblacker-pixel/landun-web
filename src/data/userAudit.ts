import { request } from '@/utils/request';
export interface UserAuditInfo {
  id?: string; // 用户审核id
  projectId?: string; // 项目id
  orgId?: string; // 组单位（标段）id
  accountId?: string; // 用户id
  status?: string; // 身份帐号状态
  name?: string; // 姓名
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
  delFlag?: number; // 已删除 0否 1是
  createBy?: string; // 创建人信息
  createTime?: string; // 创建时间
  updateBy?: string; // 更新人信息
  updateTime?: string; // 更新时间
  userType?: string; // 用户类型
  major?: string;
}

// 获取审核记录列表
export function getUserAuditList(query?: UserAuditInfo) {
  return request({
    url: '/identity/getAuthLogList',
    method: 'get',
    params: query,
  });
}
