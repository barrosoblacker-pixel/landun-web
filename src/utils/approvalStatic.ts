/*
 * @Date: 2023-03-29 15:25:37
 * @LastEditors: StavinLi 495727881@qq.com
 * @LastEditTime: 2023-03-29 15:52:38
 * @FilePath: /Workflow-Vue3/src/utils/const.js
 */

// export let bgColors = ['87, 106, 149', '255, 148, 62', '50, 150, 250']
export const bgColors: Record<string, string> = {
  '0': '255,151,83',
  '1': '144,144,144',
  '2': '118,124,255',
  '3': '197,121,255',
  '4': '37,195,169',
};
// export let placeholderList = ['应用范围', '发起人', '审核人', '条件', '抄送人'];
export const placeholderList: Record<number, string> = {
  0: '应用范围',
  1: '发起人',
  2: '审核人',
  4: '抄送人',
  3: '条件',
};

export const setTypes = [
  { value: 1, label: '内部审批' },
  { value: 2, label: '监理审批' },
  { value: 3, label: '建设审批' },
  // { value: 4, label: '企业监管审批' },
  // { value: 5, label: '项目监管审批' }
];

export const selectModes = [
  { value: 1, label: '选一个人' },
  { value: 2, label: '选多个人' },
];

export const selectRanges = [
  { value: 1, label: '全公司' },
  { value: 2, label: '指定成员' },
  { value: 3, label: '指定角色' },
];

export const optTypes = [
  { value: '1', label: '小于' },
  { value: '2', label: '大于' },
  { value: '3', label: '小于等于' },
  { value: '4', label: '等于' },
  { value: '5', label: '大于等于' },
  { value: '6', label: '介于两个数之间' },
];

export const opt1s = [
  { value: '<', label: '<' },
  { value: '≤', label: '≤' },
];
