import type { SortType } from '@/enums/common';
import type { globalAuditStatusEnum } from '@/enums/global';

export interface ManagementSystemListVo {
  auditStatus?: keyof typeof globalAuditStatusEnum;
  createBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  createTime?: string;
  files?: FileInfo[];
  type?: string;
  makeFiles?: FileInfo[];
  fileCount?: string;
  id?: string;
  orgCode?: string;
  orgId?: string;
  orgName?: string;
  projectId?: string;
  projectName?: string;
  publishTime?: string;
  systemName?: string;
  updateBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateTime?: string;
}

export interface ManagementSystemParams {
  auditStatus?: keyof typeof globalAuditStatusEnum;
  createBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  createTime?: string;
  fileCount?: string;
  id?: string;
  orgCode?: string;
  orgId?: string;
  orgName?: string;
  projectId?: string;
  projectName?: string;
  publishTime?: string;
  systemName?: string;
  updateBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateTime?: string;
  pageNumber?: number;
  pageSize?: number;
  orders?: [
    {
      field: string;
      direction: keyof typeof SortType;
    },
  ];
  orgIds?: string[];
  sort?: string;
  ids?: string[];
  keywords?: string;
  fileIds?: string[];
  auditStatusList?: Array<keyof typeof globalAuditStatusEnum>;
}
