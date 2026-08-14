import type { UserInfo } from '@/data/projectAudit/projectAudit';
export interface SysWorkCrewVo extends PageQuery {
  id?: string;
  projectId?: string;
  orgId?: string | null;
  parentId?: string;
  crewName?: string;
  status?: boolean;
  sort?: number;
  children?: SysWorkCrewVo[];
  createBy?: UserInfo;
  ids?: string[];
}
