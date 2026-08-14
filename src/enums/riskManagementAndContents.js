export const resultContents = {
  PASS: '通过',
  MODIFY_PASS: '修改后通过',
  NO_PASS: '不通过',
};
export const riskLevel = [
  { label: '通过', value: 'PASS' },
  { label: '修改后通过', value: 'MODIFY_PASS' },
  { label: '不通过', value: 'NO_PASS' },
];
export const resultColors = {
  PASS: '#3FB79A',
  MODIFY_PASS: '#F68339',
  NO_PASS: '#F2483c',
};

// 审核状态
// export const auditStatus = {
//   WAIT_COMMIT: {
//     label: '待提交',
//     style: {
//       color: '#573FF5',
//       backgroundColor: '#EEECFE',
//       border: '1px solid #573FF5',
//     },
//   },
//   AUDITING: {
//     label: '审核中',
//     style: {
//       color: '#F68C47',
//       backgroundColor: '#FEF3EB',
//       border: '1px solid #F68C47',
//     },
//   },
//   PASS: {
//     label: '已通过',
//     style: {
//       color: '#3FB79A',
//       backgroundColor: '#ECF8F5',
//       border: '1px solid #3FB79A',
//     },
//   },
//   NO_PASS: {
//     label: '未通过',
//     style: {
//       color: '#F35E55',
//       backgroundColor: '#FCEBEA',
//       border: '1px solid #F35E55',
//     },
//   },
// };

// 干管线交底
export const pipeLineContents = [
  { label: '待记录', value: false },
  { label: '已记录', value: true },
];
// 干管线交底通知
export const pipeLineNoticeContents = [
  { label: '待通知', value: 'WAIT' },
  { label: '已通知', value: 'NOTIFIED' },
  { label: '已取消', value: 'CANCEL' },
];

export const pipeLineNoticeColors = {
  WAIT: {
    label: '待通知',
    style: {
      color: '#F68339',
      backgroundColor: '#FEF3EB',
      border: '1px solid #F68C47',
    },
  },
  NOTIFIED: {
    label: '已通知',
    style: {
      color: '#42B99C',
      backgroundColor: '#ECF8F5',
      border: '1px solid #3FB79A',
    },
  },
  CANCEL: {
    label: '已取消',
    style: {
      color: '#F2483C',
      backgroundColor: '#FCEBEA',
      border: '1px solid #F35E55',
    },
  },
};
