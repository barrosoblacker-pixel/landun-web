import { request } from '@/utils/request';
//自主学习-资料配置
//资料配置列表
export const getDataConfigListApi = async (params) => {
  let { data } = await request({
    url: '/learning/config/queryList',
    method: 'post',
    data: params,
  });
  return data;
};
// 新增
export const addDataConfigApi = (params) => {
  return request({
    url: '/learning/config/add',
    method: 'post',
    data: params,
  });
};
// 编辑
export const editDataConfigApi = (params) => {
  return request({
    url: '/learning/config/update',
    method: 'post',
    data: params,
  });
};
//撤销发布
export const cancelDataConfigApi = (params) => {
  return request({
    url: '/learning/config/revokeBatch',
    method: 'post',
    data: params,
  });
};
//删除
export const deleteDataConfigApi = (id) => {
  return request({
    url: `/learning/config/delete?id=${id}`,
    method: 'get',
  });
};
// 资料配置-基础配置
export const getBasicConfigApi = async(params) => {
  let { data } = await request({
    url: '/learning/config/getInfoTb1',
    method: 'post',
    data: params,
  });
  return data;
};
//更新基础配置
export const updateBasicConfigApi = (params) => {
  return request({
    url: '/learning/config/updateInfoTb1',
    method: 'post',
    data: params,
  });
};
//资料配置-资料目录
export const getStudyDataDirectoryApi = async(params) => {
  let { data } = await request({
    url: '/learning/config/queryTab2List',
    method: 'post',
    data: params,
  });
  return data;
};
//资料配置-新增资料目录
export const addStudyDataDirectoryApi = (params) => {
  return request({
    url: '/learning/config/addTab2Date',
    method: 'post',
    data: params,
  });
};
//资料配置-编辑资料目录
export const editStudyDataDirectoryApi = (params) => {
  return request({
    url: '/learning/config/updateTab2Date',
    method: 'post',
    data: params,
  });
};
//资料配置-删除资料章节/目录
export const delStudyDataDirectoryApi = (id) => {
  return request({
    url: `/learning/config/deleteTab2Date?id=${id}`,
    method: 'get',
  });
};
//资料配置-删除资料章节/目录附件
export const delStudyDataDirectoryFileApi = (id) => {
  return request({
    url: `/learning/config/deleteTab2File?id=${id}`,
    method: 'get',
  });
};
// 测试配置-查询题干
export const getTestQuestionApi = async (params) => {
  let { data } = await request({
    url: '/learning/config/queryQuestionList',
    method: 'post',
    data: params,
  });
  return data;
};
// 测试配置-新增题干
export const addTestQuestionApi = (params) => {
  return request({
    url: '/learning/config/addTab2Question',
    method: 'post',
    data: params,
  });
};
// 测试配置-编辑题干
export const editTestQuestionApi = (params) => {
  return request({
    url: '/learning/config/updateTab2Question',
    method: 'post',
    data: params,
  });
};
//测试配置-批量删除
export const delTestQuestionApi = (params) => {
  return request({
    url: `/learning/config/deleteBatchQuestion`,
    method: 'post',
    data: params,
  });
};
//测试配置-题干统计
export const staticTestQuestionApi = async (params) => {
  let { data } = await request({
    url: `/learning/config/queryQuestionTj`,
    method: 'post',
    data: params,
  });
  return data;
};
//测试配置-题干导入
export const importTestQuestionApi = (params) => {
  return request({
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    url: `/learning/config/importData`,
    method: 'post',
    data: params,
  });
};
//测试配置-题干详情
export const detailTestQuestionApi = async (params) => {
  let { data } = await request({
    url: `/learning/config/getQuestionInfo`,
    method: 'post',
    data: params,
  });
  return data;
};
//测试配置-题型/考试设置详情
export const detailTestAndTypeApi = async (params) => {
  let { data } = await request({
    url: `/learning/config/getInfoTb3Class`,
    method: 'post',
    data: params,
  });
  return data;
};
//测试配置-题型/考试设更新
export const editTestAndTypeApi = (params) => {
  return request({
    url: `/learning/config/updateInfoTb3Class`,
    method: 'post',
    data: params,
  });
};
//测试配置-查询发布范围设置
export const getTestPubScopeApi = async (params) => {
  let { data } = await request({
    url: `/learning/config/getInfoTb4`,
    method: 'post',
    data: params,
  });
  return data;
};
//测试配置-更新发布范围设置
export const editTestPubScopeApi = (params) => {
  return request({
    url: `/learning/config/updateInfoTb4`,
    method: 'post',
    data: params,
  });
};
//测试配置-根据范围查询可学习标段及人员
export const getStudySectionByScopeApi = async (params) => {
  let { data } =await request({
    url: `/system/ActivityEventManagement/activity/directedLearning`,
    method: 'post',
    data: params,
  });
  return data;
};
//查询学习人数
export const getStudyPersonalApi = async (params) => {
  let { data } = await request({
    url: `/learning/config/queryLearnConfigStudy`,
    method: 'post',
    data: params,
  });
  return data;
};
//查询学习人数-答题详情列表
export const getStudyPersonalAnswerListApi = async (params) => {
  let { data } = await request({
    url: `/learning/config/queryLearningCourseDetailPageList`,
    method: 'post',
    data: params,
  });
  return data;
};
//学时统计-分页列表
export const getStudyTimeStaticsApi = async (params) => {
  let { data } = await request({
    url: `/learning/config/queryPageCoursesTimeRecord`,
    method: 'post',
    data: params,
  });
  return data;
};
//学时统计-图表
export const getStudyTimeChartApi = async (params) => {
  let { data } = await request({
    url: `/learning/config/queryCoursesTimeRecordZXT`,
    method: 'post',
    data: params,
  });
  return data;
};
//根据身份查询标段
export const getSectionByIdentityApi = async () => {
  let { data } = await request({
    url: `/org/queryByIdentityType`,
    method: 'get',
  });
  return data;
};
// 获取蓝盾币配置信息
export const getRewardConfigService = async(params) => {
 const {data} = await request({
    url: '/system/blueCoin/config/info',
    method: 'post',
    data: params,
  });
  return data
};

// 更新蓝盾币配置信息
export const updateRewardConfigService =async  (params) => {
    const {data} = await  request({
    url: '/system/blueCoin/config/edit',
    method: 'post',
    data: params,
  });
  return data
};
// 获取是否有权限配置蓝盾币
export const getRewardPerByIdentityService = async(params) => {
   const {data} = await request({
    url: '/system/blueCoin/config/tryAuthority',
    method: 'get',
    params: params,
  });
  return data
};