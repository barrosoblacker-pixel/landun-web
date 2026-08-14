import { enumToOptions } from '@/utils/enum';

export enum ANSWER_QUESTION_ENUM {
  single = 'single',
  multiple = 'multiple',
  judge = 'judge',
  resource = 'resource',
}

export const ProblemTypeOptions = enumToOptions(ANSWER_QUESTION_ENUM, {
  single: '单选题',
  multiple: '多选题',
  judge: '判断题',
  resource: '看图/视频答题',
});
