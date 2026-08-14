// 答题时长
export const ANSWERING_TIME: Record<string, string> = {
  '15': '15分钟',
  '30': '30分钟',
  '45': '45分钟',
  '60': '60分钟',
  '90': '90分钟',
  '120': '120分钟',
};
// 超时答题--设定时长
export const TIMEOUT_OPTS: Record<string, string> = {
  '0': '系统自动交卷',
  '1': '用户答题完成后自行交卷',
};

// 超时答题--最长超出时长
export const TIMEOUT_DURATION: Record<string, string> = {
  '10': '10分钟',
  '15': '15分钟',
  '30': '30分钟',
};
// 分支设置多选题漏选
export const SCORE_SETTING: Record<string, string> = {
  '0': '全部扣除',
  '1': '部分扣除(答对一项得0.5)',
};
// 分支设置不定项选择题
export const INDETERMINATE_QUESTION_SCORE_SETTING: Record<string, string> = {
  '0': '不得分',
  '0.5': '0.5',
};
// 答题次数限制
export const ANSWER_LIMIT: Record<string, string> = {
  '0': '无限制',
  '1': '1次',
  '2': '2次',
  '3': '3次',
};
// 答题多次取值
export const ANSWER_MULTIPLE: Record<string, string> = {
  '0': '答题平均分',
  '1': '答题分数最高值',
};

// 竞赛类型 competitionTypeOpts
export const COMPETITION_TYPE_MAP: Record<string, string> = {
  '0': '项目管理竞赛',
  '1': '行业监管竞赛',
};

// 分值
export const SCORE_MAP: Record<string, string> = {
  '1': '1分',
  '2': '2分',
  '3': '3分',
  '4': '4分',
  '5': '5分',
};
