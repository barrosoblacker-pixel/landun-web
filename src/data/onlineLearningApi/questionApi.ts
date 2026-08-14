import type { AxiosPromise } from 'axios';
import type { QuestionVO, QuestionForm, QuestionQuery, moveForm } from './questionTypes';
import { request } from '@/utils/request';

/**
 * 查询题库目录
 * @param query
 * @returns {*}
 */

export const listQuestionBank = (query?: QuestionQuery): AxiosPromise<QuestionVO[]> => {
  return request({
    url: '/system/question/directory',
    method: 'get',
    params: query,
  });
};

/**
 * 查询【请填写功能名称】列表
 * @param query
 * @returns {*}
 */

export const listQuestion = (query?: QuestionQuery): AxiosPromise<QuestionVO[]> => {
  return request({
    url: '/system/question/list',
    method: 'get',
    params: query,
  });
};

/**
 * 查询【请填写功能名称】详细
 * @param id
 */
export const getQuestion = (id: string | number): AxiosPromise<QuestionVO> => {
  return request({
    url: '/system/question/' + id,
    method: 'get',
  });
};

/**
 * 新增【请填写功能名称】
 * @param data
 */
export const addQuestion = (data: QuestionForm) => {
  return request({
    url: '/system/question',
    method: 'post',
    data: data,
  });
};

/**
 * 修改【请填写功能名称】
 * @param data
 */
export const updateQuestion = (data: QuestionForm) => {
  return request({
    url: '/system/question',
    method: 'put',
    data: data,
  });
};

/**
 * 题库/问题迁移
 * @param data
 */
export const moveQuestion = (data: moveForm) => {
  return request({
    url: '/system/question/migrate',
    method: 'put',
    data: data,
  });
};

/**
 * 删除【请填写功能名称】
 * @param id
 */
export const delQuestion = (id: string | number | Array<string | number>) => {
  return request({
    url: '/system/question/' + id,
    method: 'delete',
  });
};

export const queryProjectTree = () => {
  return request({
    url: '/system/question/projectTree',
    method: 'get',
  });
};

export const queryBidSectionTree = () => {
  return request({
    url: '/system/question/bidSectionTree',
    method: 'get',
  });
};

export const queryImportData = (params: unknown) => {
  return request({
    url: '/system/question/importData',
    method: 'POST',
    data: params,
  });
};
// 获取题库维护人员列表
export const getQuestionMaintainersService = (params: unknown) => {
  return request({
    url: '/system/soQuestionMaintainer/list',
    method: 'post',
    data: params,
  });
};
// 新增题库维护人员列表
export const addQuestionMaintainersService = (params: unknown) => {
  return request({
    url: '/system/soQuestionMaintainer/add',
    method: 'post',
    data: params,
  });
};
// 删除题库维护人员列表
export const delQuestionMaintainersService = (ids: string[]) => {
  return request({
    url: '/system/soQuestionMaintainer/delete/' + ids,
    method: 'delete',
  });
};
// 获取当前标段问题规则配置信息
export const getQuestionConfigService = (params: unknown) => {
  return request({
    url: '/system/soRuleConfig/info',
    method: 'post',
    data: params,
  });
};

// 更新规则配置信息
export const updateQuestionConfigService = (params: unknown) => {
  return request({
    url: '/system/soRuleConfig/edit',
    method: 'post',
    data: params,
  });
};
