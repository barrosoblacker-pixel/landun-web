import type { UserInfo } from '@/data/projectAudit/projectAudit';
export interface FireProtectionPlan extends PageQuery {
  /**
   * 文件名称
   */
  planFileName: string;

  /**
   * 档案号
   */
  recordNo: string;

  /**
   * 审核状态
   */
  status: string;

  /**
   * 主键id
   */
  id: string;

  /**
   * 项目id
   */
  projectId: string;

  /**
   * 项目名称
   */
  projectName: string;

  /**
   * 机构/标段id
   */
  orgId: string;

  /**
   * org名称
   */
  orgName: string;

  /**
   * 创建时间
   */
  createTime: Date;

  /**
   * 更新时间
   */
  updateTime: Date;

  /**
   * 创建人信息
   */
  createBy: UserInfo;

  /**
   * 更新人信息
   */
  updateBy: UserInfo;

  /**
   * 文件信息
   */
  files: [];

  fileId?: string[];

  otherFileId?: string[];

  otherFileNo?: string | null;
  otherFiles?: string;
}
