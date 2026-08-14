import type { ArgumentContentEnum, ExaminationStatus } from '@/enums/examination';
import type { IdentityTypeEnum } from '@/enums/global';

// 在线函审核表单实体类
export interface examinationFormVo extends examinationListVo {
  reviewName?: string;
  startTime?: string;
  endTime?: string;
  reviewPlans?: ArgumentContentVo[];
  experts?: examinationGroupVo[];
  expertMembers?: examinationGroupVo[];
}

// 专家组信息
export interface examinationGroupVo {
  id?: string;
  name?: string;
  major?: string;
}

// 在线函审核列表实体类
export interface examinationListVo {
  id?: string;
  projectId?: string;
  projectName?: string;
  orgId?: string;
  createTime?: number;
  updateTime?: number;
  delFlag?: boolean;
  opinionCount?: number;
  createBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  reviewName?: string;
  startTime?: string;
  endTime?: string;
  noticeFlag?: boolean;
  reviewPlans?: ArgumentContentVo[];
  experts?: examinationGroupVo[];
  expertMembers?: examinationGroupVo[];
  status?: keyof typeof ExaminationStatus;
  expertLeader?: string;
  expertMember?: string;
  statusName?: string[];
  pageNumber?: number;
  pageSize?: number;
  orgIds?: string[];
  keywords?: string;
  ids?: string[];
  sectionNo?: string;
  leaderConfirmFlag?: string;
  memberConfirmCount?: number;
  type?: keyof typeof IdentityTypeEnum;
}

export interface ArgumentContentVo {
  id: string;
  type: keyof typeof ArgumentContentEnum;
  name: string;
  content: string;
  time: string;
  url: string;
}

export interface StartExaminationVo {
  id?: string;
  type?: keyof typeof ArgumentContentEnum;
  annexList?: FileInfo[];
  annexNo?: string;
  conclusion?: string;
  delFlag?: boolean;
  expertId?: string;
  expertName?: string;
  generalConclusion?: string;
  generalList?: FileInfo[];
  generalNo?: string;
  generalOpinion?: string;
  leaderFlag?: boolean;
  name?: string;
  major?: string;
  opinion?: string;
  orgId?: string;
  planId?: string;
  confirmRemark?: boolean;
  planUrl?: string;
  projectId?: string;
  reviewExpertId?: string;
  reviewId?: string;
  score?: string;
  submitFlag?: boolean;
  confirmFlag?: boolean;
  endTime?: string;
  startTime?: string;
  leaderList?: InitiateListVo[];
}

export interface StartExaminationForm {
  score?: string;
  conclusion?: string;
  opinion?: string;
  annexList?: FileInfo[];
  annex?: string[];
  generalNo?: string;
  generalList?: FileInfo[];
  generalAnnex?: string[];
}

export interface allStartExaminationForm {
  score?: string;
  conclusion?: string;
  generalConclusion?: string;
  opinion?: string;
  generalOpinion?: string;
  generalList?: FileInfo[];
  generalAnnex?: string[];
}

export interface InitiateFormVo {
  /**
   * 意见id
   */
  opinionId?: string;

  /**
   * 确认说明
   */
  confirmIllustrate?: string;
  /**
   * 函审id
   */
  reviewId?: string;

  /**
   * 计划id
   */
  planId?: string;
  /**
   * 附件列表
   */
  confirmFiles?: string[];
}

export interface InitiateListVo {
  commitDate?: string;
  confirmDate?: string;
  confirmFileList?: ConfirmFileVo[];
  confirmIllustrate?: string;
  confirmNo?: string;
  confirmPersonId?: string;
  confirmPersonName?: string;
  createBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  createTime?: string;
  feedback?: string;
  feedbackFileList?: FileInfo[];
  feedbackNo?: string;
  id?: string;
  opinionId?: string;
  orgId?: string;
  orgName?: string;
  planId?: string;
  projectId?: string;
  projectName?: string;
  result?: boolean;
  reviewId?: string;
  sponsorId?: string;
  sponsorName?: string;
  submitFlag?: boolean;
  feedbackFiles?: string[];
  updateBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateTime?: string;
}

export interface ConfirmFileVo {
  createBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  createTime?: string;
  delFlag?: boolean;
  ext?: string;
  fileHash?: string;
  fileName?: string;
  filePath?: string;
  fileSize?: number;
  fileUrl?: string;
  id?: string;
  orgId?: string;
  projectId?: string;
  storageType?: string;
  updateBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateTime?: string;
}

export interface DisAgreeFormVo {
  feedback?: string;
  feedbackFiles?: string[];
}

// 人员列表----by身份类型返回实例
export interface PeopleListByTypeVo {
  id: string;
  projectId: string;
  orgId: string;
  createTime: number;
  updateTime: number;
  delFlag: boolean;
  createBy: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateBy: {
    userId: string;
    name: string;
    identityId: string;
  };
  accountId: string;
  status: string;
  name: string;
  phoneNumber: string;
  idNumber: string;
  type: keyof typeof IdentityTypeEnum;
  orgName: string;
  departmentId: string;
  departmentName: string;
  postId: string;
  postName: string;
  roleId: string;
  roleName: string;
  approveStatus: string;
  approvePeopleId: string;
  approvePeopleName: string;
  approveDate: string;
  approveInstructions: string;
  leadGroup: string;
  emergencyResponseGroup: string;
  postResponsibilities: string;
  whetherSignLetter: string;
  signLetterDate: string;
  responsibilityFileUrl: string;
  responsibilityFileName: string;
  projectName: string;
  sectionName: string;
  companyName: string;
  code: string;
  authenticationTime: string;
  allocationPermissions: string;
  supervisionId: string;
  supervisionName: string;
  major: string;
  profession: string;
}
