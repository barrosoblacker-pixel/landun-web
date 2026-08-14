import type { UserInfo } from '@/data/projectAudit/projectAudit';
export interface HazardousChemicalsRegistration extends PageQuery {
  chemicalsType?: '0' | '1'; // 危化品类型：0 气瓶，1 危化品
  chemicalsName?: string; // 危化品名称
  unit?: string; // 计量单位
  id?: string; // 主键ID
  projectId?: string; // 项目ID
  projectName?: string; // 项目名称
  orgId?: string; // 机构/标段ID
  orgName?: string; // 标段名称
  createTime?: number; // 创建时间（时间戳）
  updateTime?: number; // 更新时间（时间戳）
  createBy?: UserInfo; // 创建人信息
  updateBy?: UserInfo; // 更新人信息
  registrationCount?: number; // 登记次数
  registrationNumber?: number; // 登记数量
  userCount?: number; // 使用记录次数
  userNumber?: number; // 使用数量
  remainderNumber?: number; // 剩余数量
}

// 使用记录
export interface HazardousChemicalsUsageLog {
  id?: string; // 主键ID
  hcId?: string; // 危化品ID
  gridAreaId?: string; // 网格区域ID
  workId?: string; // 施工队伍ID
  crewId?: string; // 班组ID
  usageNumber?: number; // 使用数量
  usageDate?: string; // 使用日期（格式如：YYYY-MM-DD）
  specificUses?: string; // 具体用途
  usagePerson?: UserInfo[]; // 使用人列表
  projectId?: string; // 项目ID
  orgId?: string; // 机构/标段ID
  usageLogName?: string; // 记录名称
}

// 登记次数
export interface HazardousChemicalLog {
  field?: string;
  direction?: 'ASC' | 'DESC';
  id?: string;
  orgIds?: string[];
  sort?: string;
  projectId?: string;
  orgId?: string;
  ids?: string[];
  hcId?: string;
  registrationName?: string;
  code?: string;
  validityDate?: string;
  transportation?: string;
  packagingComplete?: string;
  accessoriesComplete?: string;
  number?: number;
  checkPerson?: UserInfo[];
  checkDate?: string;
  qualifiedQuality?: string;
  verificationPerson?: UserInfo[];
  verificationDate?: string;
  conformsRequirement?: string;
  remark?: string;
  keepPerson?: UserInfo[];
  warehouseDate?: string;
}
