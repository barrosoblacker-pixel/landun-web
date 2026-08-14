// 发布状态
export const AUDIT_STATUS = {
  WAIT_REVIEW: {
    label: '待审核',
    style: {
      color: '#ff8726',
      backgroundColor: '#fff3ea',
      border: '1px solid #ff8726',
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
  NOPASS: {
    label: '未通过',
    style: {
      color: '#ff4a4a',
      backgroundColor: '#fee9e9',
      border: '1px solid #ff4a4a',
    },
  },
  WAIT_SUBMIT: {
    label: '待提交',
    style: {
      color: '#937bf8',
      backgroundColor: '#f3f0fe',
      border: '1px solid #937bf8',
    },
    elTagType: 'waiting',
    elTagClass: 'waiting',
  },
  PUBLISHED: {
    label: '已发布',
    style: {
      color: '#16c7a8',
      backgroundColor: '#e7f9f6',
      border: '1px solid #16c7a8',
    },
    elTagType: 'success',
    elTagClass: 'success',
  },
};
export const PUBLISH_ENUM = [
  {
    label: '待审核',
    value: 'WAIT_REVIEW',
    elTagType: 'warning',
    elTagClass: 'warning',
  },
  {
    label: '已撤销',
    value: 'RETRACTED',
    elTagType: 'info',
    elTagClass: 'info',
  },
  {
    label: '未通过',
    value: 'NOPASS',
    elTagType: 'danger',
    elTagClass: 'danger',
  },
  {
    label: '待提交',
    value: 'WAIT_SUBMIT',
    elTagType: 'waiting',
    elTagClass: 'waiting',
  },
  {
    label: '已发布',
    value: 'PUBLISHED',
    elTagType: 'success',
    elTagClass: 'success',
  },
];
// 教育视频发布状态
export const VIDEOS_STATUS_OPTS = [
  {
    label: '审核中',
    value: 'REVIEWING',
    elTagType: 'warning',
    elTagClass: 'warning',
  },
  {
    label: '已撤销',
    value: 'RETRACTED',
    elTagType: 'info',
    elTagClass: 'info',
  },
  {
    label: '未通过',
    value: 'NOPASS',
    elTagType: 'danger',
    elTagClass: 'danger',
  },
  {
    label: '已发布',
    value: 'PUBLISHED',
    elTagType: 'success',
    elTagClass: 'success',
  },
];
export const VIDEOS_STATUS = {
  REVIEWING: {
    label: '审核中',
    style: {
      color: '#ff8726',
      backgroundColor: '#fff3ea',
      border: '1px solid #ff8726',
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
  NOPASS: {
    label: '未通过',
    style: {
      color: '#ff4a4a',
      backgroundColor: '#fee9e9',
      border: '1px solid #ff4a4a',
    },
  },
  PUBLISHED: {
    label: '已发布',
    style: {
      color: '#16c7a8',
      backgroundColor: '#e7f9f6',
      border: '1px solid #16c7a8',
    },
  },
};
// 创建时间查询规则映射
export let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
// 审核结果
export const AUDIT_RESULT = [
  {
    label: '通过',
    value: true,
  },
  {
    label: '未通过',
    value: false,
  },
];
/**
 * 提取选中行不满足的数据名称
 * @param {*} label 校验属性
 * @param {*} valueArr 校验枚举数组
 * @param {*} selectedRow 选中行
 * @returns
 */
export function validateSelectedRow(label, valueArr, selectedRow) {
  let res = selectedRow.filter((item) => valueArr?.includes(item[label])).map((item) => item.name);
  return res[0] ? res.toString() : null;
}
