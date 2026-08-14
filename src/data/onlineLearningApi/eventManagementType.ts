import type { ANSWER_QUESTION_ENUM } from '@/enums/onlineLearn';

export interface RankingList {
  /**
   * 答题量
   */
  solve?: string;

  /**
   * 答题量
   */
  quantityAnswers?: string;

  /**
   * 正确率
   */
  accuracy?: string;

  /**
   * 错题率
   */
  errorRate?: string;

  /**
   * 头像
   */
  avatar?: string;

  /**
   * 姓名
   */
  userName?: string;

  /**
   * 答题量排名
   */
  rankingAnswerQuantity?: Array<rankingAnswerQuantityItem>;
  errorsNumber?: string | number;
  activityNumber?: number;
}

export interface rankingAnswerQuantityItem {
  name?: string;
  userName?: string;
  answerQuantity?: string;
  solve?: string | number;
  correctNum?: string | number;
  ranking?: string | number;
  errorRate?: string | number;
  isOneself?: boolean;
  latestCreateTime?: string;
  accuracy?: string | number;
  avatar?: string;
  sort?: number | undefined;
  orgCode?: string;
}

export interface questionConfig {
  id?: string | number;
  type?: keyof typeof ANSWER_QUESTION_ENUM;
  count?: number;
}

export interface queryTextListParams {
  practiceType?: string;
  searchValue?: string;
  pageNumber: number;
  pageSize: number;
  queryType?: number | string;
  projectSection?: string;
  name?: string;
  projectName?: string;
}

export interface QuestionNumEnum {
  judge?: number;
  multiple?: number;
  resource?: number;
  single?: number;
  all?: number;
}

export interface wrongQuestionBookParams {
  answerUserId?: string | number;
  describe?: string | number;
  page: number;
  pageSize: number;
}

export interface answerQuestionListItem {
  isRight?: boolean;
  answer?: Array<QuestionListAnswerItem>;
  answerContent?: string;
  createBy?: string;
  createByName?: string;
  createTime?: string;
  dataType?: string;
  deptId?: string;
  describetion?: string;
  activityAnswerDetailsId?: string;
  num?: number;
  fileName?: string;
  id?: string;
  identityId?: string;
  parentFileId?: string;
  parse?: string;
  projectId?: string;
  questionState?: string;
  questionType?: string;
  fileFlag?: boolean;
  score?: number;
  remarkScore?: string;
  sectionId?: string;
  storeType?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  questions?: any[];
  maxDuration?: number;
  trueName?: string;
  updateTime?: string;
  remark?: string;
  url?: string;
  urlId?: string;
  userId?: string;
  correct?: Array<string>;
  selected?: Array<string>;
  finish?: boolean;
  key?: string;
  sysFiles?: FileInfo[]; // 附件信息
  parseFiles?: FileInfo[]; // 答案解析图片信息
  recordNo?: string;
  fileList?: string[]; // 默认头像id
  sysActivityStudyQuestionBos?: answerQuestionListItem[];
  questionStudyQuestionBos?: answerQuestionListItem[]; // 小测/练习接口返回的案例题子题列表
  files?: FileInfo[];
  questionFile?: {
    fileName?: string;
    fileUrl?: string;
    filePath?: string;
    ossId?: string;
    id?: string | number;
  }[];
  description?: string;
}

export interface QuestionListAnswerItem {
  content?: string;
  correct?: boolean;
  number?: string;
  selected?: boolean;
  id: number;
}

export interface answerObj {
  correct?: Array<string>;
  selected?: Array<string>;
}
