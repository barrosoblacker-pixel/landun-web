import { enumToOptions } from '@/utils/enum';
// 标段类型
enum SectionTypeEnum {
  'CONSTRUCTION_SECTION' = 'CONSTRUCTION_SECTION',
  'SUPERVISOR_SECTION' = 'SUPERVISOR_SECTION',
  'CONSTRUCTION_COMPANY_SECTION' = 'CONSTRUCTION_COMPANY_SECTION',
}

export const SectionOptions = enumToOptions(SectionTypeEnum, {
  CONSTRUCTION_SECTION: '建设标段',
  SUPERVISOR_SECTION: '监理标段',
  CONSTRUCTION_COMPANY_SECTION: '施工标段',
});

export const SectionType = [
  { value: SectionTypeEnum.CONSTRUCTION_SECTION, label: '建设标段' },
  { value: SectionTypeEnum.SUPERVISOR_SECTION, label: '监理标段' },
  { value: SectionTypeEnum.CONSTRUCTION_COMPANY_SECTION, label: '施工标段' },
];

export enum StatusEnum {
  'WAITING' = 'WAITING',
  'APPROVAL' = 'APPROVAL',
  'FAILED' = 'FAILED',
}

export const SectionStatusOptions = enumToOptions(StatusEnum, {
  WAITING: '待审核',
  APPROVAL: '已通过',
  FAILED: '未通过',
});

export const SectionAuditStatus = [
  { value: StatusEnum.WAITING, label: '待审核' },
  { value: StatusEnum.APPROVAL, label: '已通过' },
  { value: StatusEnum.FAILED, label: '未通过' },
];

export interface UserInfo {
  identityId?: string; // 用户ID
  name?: string; // 用户名
  userId?: string;
  // 可以根据实际需要添加更多的用户信息字段
}

export interface OrgLogo {
  id: string;
  projectId: string;
  orgId: string;
  createBy: null | string; // 根据实际值可能是 string 类型
  createTime: string; // 日期时间格式字符串
  delFlag: boolean;
  ext: string; // 文件扩展名
  fileHash: string;
  fileName: string;
  filePath: string;
  fileSize: number; // 文件大小（字节）
  fileUrl: string;
  storageType: string; // 可以是枚举类型，如果已知具体取值范围
}

export interface RequestParams extends PageQuery {
  id?: string; // 主键id
  projectId?: string; // 项目id
  type?: SectionTypeEnum | string; // 类型
  code?: string; // 标段号
  name?: string; // 单位名称
  childOrgIds?: string; // 监理下属施工单位id集合
  logoFileId?: string; // logo图片id
  status?: StatusEnum | string; // 审核状态
  remark?: string; // 说明
  createBy?: UserInfo; // 创建人信息
  createTime?: string; // 创建时间
  updateBy?: UserInfo; // 更新人信息
  updateTime?: string; // 更新时间
  auditStatus?: string;
  projectName?: string;
  orgLogo?: OrgLogo;
  childOrgList?: [] | string[];
}
