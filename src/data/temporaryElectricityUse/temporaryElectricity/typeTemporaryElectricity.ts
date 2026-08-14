export interface YourInterfaceName {
  // 可选字段
  field?: string;
  direction?: 'ASC' | 'DESC';
  id?: string;
  orgIds?: string[];
  sort?: string;
  projectId?: string;
  orgId?: string;
  ids?: string[];
  type?: '0' | '1'; // 0 代表临时用电组织设计，1 代表防雷检测报告
  fileName?: string;
  recordNo?: string;
  reviewStatus?: 'NOT_COMPILED' | 'PUBLISHED' | 'RETURNED' | 'PASSED' | 'DRAFT' | 'IN_REVIEW' | 'FAIL' | 'TO_BE_SUBMITTED' | 'REVOKED';
  status?: 'ALREADY_PASSED' | 'NOT_PASSED' | 'AMENDMENT_AFTER_PASSED';
  fileIds?: string[];
  reviewStatusList?: 'NOT_COMPILED' | 'PUBLISHED' | 'RETURNED' | 'PASSED' | 'DRAFT' | 'IN_REVIEW' | 'FAIL' | 'TO_BE_SUBMITTED' | 'REVOKED'[];
  statusList?: 'ALREADY_PASSED' | 'NOT_PASSED' | 'AMENDMENT_AFTER_PASSED'[];
}
