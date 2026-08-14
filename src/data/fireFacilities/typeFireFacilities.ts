import type { UserInfo } from '@/data/projectAudit/projectAudit';

export interface BscFireEquipmentVo extends PageQuery {
  id?: string;
  fireFacilityId?: string;
  code?: string;
  equipmentName?: string;
  unit?: string;
  equipmentNumber?: number;
  projectId?: string;
  orgId?: string;
  createTime?: number;
  updateTime?: number;
  createBy?: UserInfo;
  updateBy?: UserInfo;
  equipments: [];
}

export interface BscFireEquipmentQueryParams {
  orders?: Array<{ field: string; direction: 'ASC' | 'DESC' }>;
  gridAreaId?: string;
  createName?: string;
  remark?: string;
  orgIds?: string[];
  sort?: 'asc' | 'desc';
  projectId?: string;
  orgId?: string;
  equipments: [];
}

export interface BscFireEquipmentSaveParams {
  id?: string;
  fireFacilityId?: string;
  code?: string;
  equipmentName?: string;
  unit?: string;
  equipmentNumber?: number;
  projectId?: string;
  orgId?: string;
}

// 检查表单核心数据接口
export interface FireFacilityCheck {
  fireFacilityId?: string; // 消防设施ID
  checkName?: string; // 检查名称
  checkPerson?: UserInfo[]; // 检查人列表
  checkDate?: string; // 检查日期
  checkResult?: string; // 检查结果
  qualifiedNumber?: number; // 合格数量
  unqualifiedNumber?: number; // 不合格数量
  remark?: string; // 备注
  checkContent?: string; // 检查内容
  relationNo?: string; // 文件编号
  fileIds?: []; // 文件列表
  id?: string; // 主键ID
  projectId?: string; // 项目ID
  projectName?: string; // 项目名称
  orgId?: string; // 机构/标段ID
  orgName?: string; // 标段名称
  createTime?: number; // 创建时间（时间戳）
  updateTime?: number; // 更新时间（时间戳）
  createBy?: UserInfo; // 创建人信息
  updateBy?: UserInfo; // 更新人信息
  exportName?: string; // 导出文件名称
}
