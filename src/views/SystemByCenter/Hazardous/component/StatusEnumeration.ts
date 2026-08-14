export const CHEMICALS_TYPE = [
  {
    label: '危化品',
    value: '1',
  },
  {
    label: '气瓶',
    value: '0',
  },
];

// 发布状态
export const AUDIT_STATUS = {
  WAIT_SUBMIT: {
    label: '待提交',
    style: {
      color: '#937bf8',
      backgroundColor: '#f3f0fe',
      border: '1px solid #937bf8',
    },
  },
  REVIEWING: {
    label: '审核中',
    style: {
      color: '#ff8726',
      backgroundColor: '#fff3ea',
      border: '1px solid #ff8726',
    },
  },
  APPROVED: {
    label: '已通过',
    style: {
      color: '#16c7a8',
      backgroundColor: '#e7f9f6',
      border: '1px solid #16c7a8',
    },
  },
  NOPASS: {
    label: '未通过',
    style: {
      color: '#ff4a4a',
      backgroundColor: '#fee9e9',
      border: '1px solid #ff4a4a',
    },
  },
  RETRACTED: {
    label: '已撤销',
    style: {
      color: '#a8a8a8',
      backgroundColor: '#f6f6f6',
      border: '1px solid #a8a8a8',
    },
  },
};
export const PUBLISH_ENUM = [
  {
    label: '待提交',
    value: 'TO_BE_SUBMITTED',
  },
  {
    label: '审核中',
    value: 'IN_REVIEW',
  },
  {
    label: '未通过',
    value: 'FAIL',
  },
  {
    label: '已通过',
    value: 'PASSED',
  },
  {
    label: '已撤销',
    value: 'REVOKED',
  },
];
