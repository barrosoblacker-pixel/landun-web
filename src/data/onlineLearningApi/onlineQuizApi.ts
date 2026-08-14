import { request } from '@/utils/request';
import type { answerQuestionListItem, QuestionNumEnum } from './eventManagementType';

// 查询答题量排名列表
export const queryQuestionRanking = async (queryType: string | null) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await request<any>({
    url: '/system/soPractice/ranking',
    method: 'post',
    data: { queryType },
  });
  return data;
};

// 查询练习记录列表
export const queryQuestionPracticeList = async (params: unknown) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await request<ApiResult<any, 'rows'>>({
    url: '/system/soPractice/page',
    method: 'post',
    data: params,
  });
  return data;
};

// 查询答题详情
export const queryQuestionPracticeDetail = async (id: string) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await request<ApiResult<any>>({
    url: '/system/soPractice/info',
    method: 'get',
    params: { id: id },
  });
  return data;
};

// 查询题库题量
export const queryQuestionNum = async (params: unknown) => {
  const { data } = await request<ApiResult<QuestionNumEnum>>({
    url: '/system/soPractice/questionNum',
    method: 'post',
    data: params,
  });
  return data;
};

// 生成测验题目
export const queryQuestionGenerate = async (params: unknown) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await request<ApiResult<any>>({
    url: '/system/soPractice/add',
    method: 'POST',
    data: params,
  });
  return data;
};

// 查询题库类型枚举
export const queryQuestionDirectory = (params: { isTree: unknown }) => {
  return request({
    url: '/system/question/directory',
    method: 'get',
    params,
  });
};

// 查询错题本列表
export const queryWrongQuestionBook = async (params: unknown) => {
  const { data } = await request<ApiResult<answerQuestionListItem, 'rows'>>({
    url: '/system/soQuestionMistake/page',
    method: 'post',
    data: params,
  });
  return data;
};

// 在线答题提交
export const queryAnswerSubmit = async (params: unknown) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await request<ApiResult<any>>({
    url: `/system/soPractice/submit`,
    method: 'post',
    data: params,
  });
  return data;
  // return request({
  //   url: '/system/soPractice/submit',
  //   method: 'post',
  //   data: params,
  // });
};

// 在线答题删除
export const queryAnswerDel = (id: unknown) => {
  return request({
    url: `/system/soPractice/delete/${id}`,
    method: 'delete',
  });
};

// 在线答题导出
export const queryAnswerExport = (params: unknown) => {
  return request({
    url: `/system/soPractice/export`,
    method: 'post',
    params,
  });
};

// 再次答题
export const queryAnswerAgain = async (params: unknown) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await request<ApiResult<any>>({
    url: `/system/soPractice/answer`,
    method: 'post',
    data: params,
  });
  return data;
};

// 快速练习
export const quicklyPractice = async () => {
  const { data } = await request<ApiResult<answerQuestionListItem[]>>({
    url: `/system/soPractice/nextQuick`,
    method: 'post',
    data: { practiceType: 'QUICK' },
  });
  return data;
};

// 自由练习错误入错题本
export const freePracticeErrorApi = async (params: unknown) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await request<ApiResult<any>>({
    url: `/system/soPractice/freePracticeError`,
    method: 'post',
    data: params,
  });
  return data;
};
