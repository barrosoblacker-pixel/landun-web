// 审核状态
export const AUDIT_STATUS = {
  TO_BE_SUBMITTED: {
    label: '待提交',
    style: {
      color: '#937bf8',
      backgroundColor: '#f3f0fe',
      border: '1px solid #937bf8',
    },
  },
  IN_REVIEW: {
    label: '审核中',
    style: {
      color: '#ff8726',
      backgroundColor: '#fff3ea',
      border: '1px solid #ff8726',
    },
  },
  PASSED: {
    label: '已通过',
    style: {
      color: '#16c7a8',
      backgroundColor: '#e7f9f6',
      border: '1px solid #16c7a8',
    },
  },
  FAIL: {
    label: '未通过',
    style: {
      color: '#ff4a4a',
      backgroundColor: '#fee9e9',
      border: '1px solid #ff4a4a',
    },
  },
  REVOKED: {
    label: '已撤销',
    style: {
      color: '#a8a8a8',
      backgroundColor: '#f6f6f6',
      border: '1px solid #a8a8a8',
    },
  },
  PUBLISHED: {
    label: '已发布',
    style: {
      color: '#a8a8a8',
      backgroundColor: '#f6f6f6',
      border: '1px solid #a8a8a8',
    },
  },
  DRAFT: {
    label: '草稿',
    style: {
      color: '#a8a8a8',
      backgroundColor: '#f6f6f6',
      border: '1px solid #a8a8a8',
    },
  },
  NOT_COMPILED: {
    label: '未编',
    style: {
      color: '#a8a8a8',
      backgroundColor: '#f6f6f6',
      border: '1px solid #a8a8a8',
    },
  },
};

//评审结论
export const REVIEW_CONCLUSION = [
  {
    label: '通过',
    value: 'ALREADY_PASSED',
    type: 'success',
  },
  {
    label: '不通过',
    value: 'NOT_PASSED',
    type: 'danger',
  },
  {
    label: '修改后通过',
    value: 'AMENDMENT_AFTER_PASSED',
    type: 'warning',
  },
];

export const STATUS_TYPE = [
  {
    label: '待提交',
    value: 'TO_BE_SUBMITTED',
  },
  {
    label: '审核中',
    value: 'IN_REVIEW',
  },
  {
    label: '已通过',
    value: 'PASSED',
  },
  {
    label: '未通过',
    value: 'FAIL',
  },
  {
    label: '已撤销',
    value: 'REVOKED',
  },
];
