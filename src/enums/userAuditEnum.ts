import { enumToOptions } from '@/utils/enum';

// 审核状态枚举
export enum ApproveStatusEnum {
  PENDING_REVIEW = 'PENDING_REVIEW',
  APPROVAL = 'APPROVAL',
  FAILED = 'FAILED',
}

export enum ApproveStatusWithDescription {
  PENDING_REVIEW = 'PENDING_REVIEW',
  APPROVAL = 'APPROVAL',
  FAILED = 'FAILED',
}

export enum HistoryApplicationStatusEnum {
  WAITING = 'WAITING',
  APPROVAL = 'APPROVAL',
  FAILED = 'FAILED',
}

export enum HistoryApplicationStatus {
  WAITING = '审核中',
  APPROVAL = '已通过',
  FAILED = '未通过',
}

export const ApproveStatusOptions: Record<
  string,
  {
    type: CustomTagType;
    label: string;
    class?: string;
  }
> = {
  PENDING_REVIEW: { type: 'warning', label: '审核中', class: 'customClass' },
  APPROVAL: { type: 'success', label: '已通过', class: 'customClass' },
  FAILED: { type: 'danger', label: '未通过', class: 'customClass' },
};

export const ApproveStatusWithOptions = enumToOptions(ApproveStatusWithDescription, {
  PENDING_REVIEW: '审核中',
  APPROVAL: '已通过',
  FAILED: '未通过',
});

export const HistoryApplicationStatusOptions: Record<
  string,
  {
    type: CustomTagType;
    label: string;
    class?: string;
  }
> = {
  WAITING: { type: 'warning', label: '审核中', class: 'customClass' },
  APPROVAL: { type: 'success', label: '已通过', class: 'customClass' },
  FAILED: { type: 'danger', label: '未通过', class: 'customClass' },
};

export const HistoryApplicationStatusWithOptions = enumToOptions(HistoryApplicationStatusEnum, {
  WAITING: '审核中',
  APPROVAL: '已通过',
  FAILED: '未通过',
});
