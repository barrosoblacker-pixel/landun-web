// 答题时长
export let ANSWERING_TIME = [
  // {
  //   label: '1分钟',
  //   value: 1,
  // },
  {
    label: '15分钟',
    value: '15',
  },
  {
    label: '30分钟',
    value: '30',
  },
  {
    label: '45分钟',
    value: '45',
  },
  {
    label: '60分钟',
    value: '60',
  },
  {
    label: '90分钟',
    value: '90',
  },
  {
    label: '120分钟',
    value: '120',
  },
];
// 分支设置不定项选择题
export const INDETERMINATE_QUESTION_SCORE_SETTING = {
  0: '不得分',
  0.5: '0.5',
};
// 超时设置
export let TIMEOUT_OPTS = [
  {
    label: '系统自动交卷',
    value: '0',
  },
  {
    label: '用户答题完成后自行交卷',
    value: '1',
  },
];
// 超时时长
export let TIMEOUT_DURATION = [
  {
    label: '10分钟',
    value: '10',
  },
  {
    label: '15分钟',
    value: '15',
  },
  {
    label: '30分钟',
    value: '30',
  },
];
export let SCORE_SETTING = [
  {
    label: '全部扣除',
    value: '0',
  },
  {
    label: '部分扣除(答对一项得0.5)',
    value: '1',
  },
];
