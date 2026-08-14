export enum StatusEnum {
  WAITING = 'WAITING',
  APPROVAL = 'APPROVAL',
  FAILED = 'FAILED',
}

export const ProjectAuditStatus = [
  { value: StatusEnum.WAITING, label: '待审核' },
  { value: StatusEnum.APPROVAL, label: '已通过' },
  { value: StatusEnum.FAILED, label: '未通过' },
];

export interface UserInfo {
  id?: string; // 用户ID
  name?: string; // 用户名
  // 可以根据实际需要添加更多的用户信息字段
}

export interface RequestParams extends PageQuery {
  id?: string; // 主键id
  position?: string | null; // 地区
  industrySupervise?: string; // 行业监管单位id
  projectType?: string; // 项目类型
  projectSupervise?: string; // 项目监管单位id
  projectName?: string; // 项目名称
  status?: string; // 审核状态
  remark?: string; // 说明
  delFlag?: number; // 已删除 0否 1是
  createBy?: UserInfo; // 创建人信息
  createTime?: string; // 创建时间
  updateBy?: UserInfo; // 更新人信息
  updateTime?: string; // 更新时间
  auditStatus?: string;
  orgIds?: string[];
}
