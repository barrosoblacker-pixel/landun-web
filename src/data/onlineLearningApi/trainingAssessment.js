import { request } from '@/utils/request';
// 新增培训考核
export async function addTraining(params) {
  const { data } = await request({
    url: `/training/add`,
    method: 'post',
    data: params,
  });
  return data;
}
// 编辑培训考核
export async function editTraining(params) {
  const { data } = await request({
    url: `/training/update`,
    method: 'post',
    data: params,
  });
  return data;
}
// 查询外层资料配置
export async function queryTraining(params) {
  const { data } = await request({
    url: `/training/queryList`,
    method: 'post',
    data: params,
  });
  return data;
}
// 删除培训考核
export async function deleteTraining(id) {
  const { data } = await request({
    url: `/training/delete?id=${id}`,
    method: 'get',
  });
  return data;
}

// 批量撤销发布
export async function revokeBatch(params) {
  const { data } = await request({
    url: `/training/revokeBatch`,
    method: 'post',
    data: params,
  });
  return data;
}

// 关联题库
export async function bindQuestion(params) {
  const { data } = await request({
    url: `/training/bindQuestion`,
    method: 'post',
    data: params,
  });
  return data;
}

//查询关联的题库列表
export async function queryBindQuestionList(params) {
  const { data } = await request({
    url: `/training/queryBindQuestionList`,
    method: 'post',
    data: params,
  });
  return data;
}

// 查询培训详情
export async function getTrainingInfo(id) {
  const { data } = await request({
    url: `/training/getInfo?id=${id}`,
    method: 'get',
  });
  return data;
}

// ---------------------考核记录--------------------------------

// 分页查询培训考核记录列表
export async function queryQuestionRecordPage(params) {
  const { data } = await request({
    url: `/training/queryQuestionRecordPage`,
    method: 'post',
    data: params,
  });
  return data;
}

// 查询切换后台记录列表
export async function queryRecordCutList(params) {
  const { data } = await request({
    url: `/training/queryRecordCutList`,
    method: 'post',
    data: params,
  });
  return data;
}

// 考核成绩导出excel
export async function exportRecord(params) {
  const { data } = await request({
    url: `/training/exportRecord`,
    method: 'post',
    data: params,
  });
  return data;
}

// 提交答案
export async function submitAnswer(params) {
  const { data } = await request({
    url: `/training/submitAnswer`,
    method: 'post',
    data: params,
  });
  return data;
}

// 查询可参加的培训列表
export async function queryTrainingActive(params) {
  const { data } = await request({
    url: `/training/queryTrainingActive`,
    method: 'post',
    data: params,
  });
  return data;
}

// 查询下一题
export async function getNextQuestion(params) {
  const { data } = await request({
    url: `/training/getNextQuestion`,
    method: 'post',
    data: params,
  });
  return data;
}

// 查询培训考核记录错题集
export async function getQuestionCardCollection(params) {
  const { data } = await request({
    url: `/training/getQuestionCardCollection`,
    method: 'post',
    data: params,
  });
  return data;
}

// 新增切换后台记录
export async function addQuestRecordCut(params) {
  const { data } = await request({
    url: `/training/addQuestRecordCut`,
    method: 'post',
    data: params,
  });
  return data;
}

// 奖励发放
export async function rewardBlueCoin(params) {
  const { data } = await request({
    url: `/training/queryQuestionIssue`,
    method: 'post',
    data: params,
  });
  return data;
}

// 培训考核记录详情
export async function getQuestionCardCollectionByRecordId(params) {
  const { data } = await request({
    url: `/training/getQuestionCardCollectionByRecordId`,
    method: 'post',
    data: params,
  });
  return data;
}
