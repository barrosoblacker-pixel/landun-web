// 问题类型枚举
export const QUESTION_CONFIG_TYPE: Record<string, string> = {
  SINGLE: '单选题',
  MULTIPLE: '多选题',
  JUDGE: '判断题',
  RESOURCE: '看图/视频答题',
  CASE_STUDY_QUESTION: '案例题',
};

export const QUESTION_UPLOAD_TYPE = ['SINGLE', 'MULTIPLE', 'JUDGE', 'RESOURCE', 'CASE_STUDY_QUESTION', 'INDETERMINATE_QUESTIONS'];

export const QUESTION_UPLOAD_REQUIRED_TYPE = ['RESOURCE'];

export const QUESTION_ITEM_TYPE: Record<string, string> = {
  SINGLE: '单选题',
  MULTIPLE: '多选题',
  JUDGE: '判断题',
  RESOURCE: '看图/视频答题',
  SUBJECTIVE_QUESTIONS: '主观题',
  INDETERMINATE_QUESTIONS: '不定项选择题',
};

export const ANSWER_QUESTION_TYPE: Record<string, string> = {
  SINGLE: '单选题',
  MULTIPLE: '多选题',
  JUDGE: '判断题',
  RESOURCE: '看图/视频答题',
  CASE_STUDY_QUESTION: '案例题',
  INDETERMINATE_QUESTIONS: '不定项选择题',
};

export enum ANSWER_QUESTION_ENUM {
  single = 'single',
  multiple = 'multiple',
  judge = 'judge',
  resource = 'resource',
}

export enum ANSWER_QUESTION_OPTION {
  single = '单选题',
  multiple = '多选题',
  judge = '判断题',
  resource = '看图/视频答题',
}
