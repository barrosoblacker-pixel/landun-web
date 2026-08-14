import { request } from '@/utils/request';
import type { InitDataForm, RoutineInspectionForm, RoutineInspectionVO, UserList } from './routineInspectionTypes';
import { enumToOptions } from '@/utils/enum';
/**
 * 查询日常巡查列表
 * @param query
 * @returns {*}
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const listRoutineInspection = async (query?: any) => {
  const { data } = await request<ApiResult<RoutineInspectionVO, 'rows'>>({
    url: '/system/Routine/list',
    method: 'post',
    data: query,
  });
  return data;
};

export enum RoutineInspectionType {
  SUPERVISIONLOG = 'SUPERVISIONLOG',
  SECURITYLOG = 'SECURITYLOG',
}

export const RoutineInspectionTypeOptions = enumToOptions(RoutineInspectionType, {
  SUPERVISIONLOG: '巡查日志',
  SECURITYLOG: '安全日志',
});
/**
 * 查询日常巡查详细
 * @param id
 */
export const getRoutineInspection = async (id: string | number) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await request<ApiResult<any>>({
    url: '/system/Routine/info/' + id,
    method: 'get',
  });
  return data;
};

/**
 * 新增日常巡查
 * @param data
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const addRoutineInspection = (data: any) => {
  return request({
    url: '/system/Routine/page',
    method: 'post',
    data: data,
  });
};

/**
 * 修改日常巡查
 * @param data
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const updateRoutineInspection = (data: any) => {
  return request({
    url: '/system/Routine/put',
    method: 'put',
    data: data,
  });
};

/**
 * 删除日常巡查
 * @param id
 */
export const delRoutineInspection = (id: string | number | Array<string | number>) => {
  return request({
    url: '/system/Routine/delete/' + id,
    method: 'delete',
  });
};

/**
 * 新增问题记录
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const addTroubleRecord = (data: any) => {
  return request({
    url: '/system/routineInspection/addTroubleRecordjl',
    method: 'post',
    data: data,
  });
};

// 查询参会人员-新
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const queryUserAotList = async (params: any) => {
  const { data } = await request<ApiResult<UserList[]>>({
    url: '/system/supervisionDisclosure/queryuseraotList',
    method: 'get',
    params,
  });
  return data;
};

/**
 * 获取问题描述/依据数据
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const queryBasisProblem = (type: any, parentType: any) => {
  return request({
    url: '/system/personalInspection/queryBasisProblem?type=' + type + '&parentType=' + parentType,
    method: 'get',
  });
};

/**
 * 获取整改部门数据
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const queryRectifyDepartment = (deptId: any) => {
  return request({
    url: '/system/department/queryAllList?deptId=' + deptId,
    method: 'get',
  });
};
/**
 * 获取整改部门数据-新
 */
export const queryDepartment = (deptId: string | number) => {
  return request({
    url: '/system/department/departPlus/' + deptId,
    method: 'get',
  });
};

/**
 * 获取整改人员数据
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const queryRectifyPerson = (deptId: any) => {
  return request({
    url: '/system/user/list/dept/' + deptId,
    method: 'get',
  });
};

/**
 * 获取部门下的人员数据-新
 */
export const queryPerson = (departMentId: string | number) => {
  return request({
    url: '/system/department/depart/' + departMentId,
    method: 'get',
  });
};

/**
 * 查询外部检查问题
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const queryExternalProblem = (query: any) => {
  return request({
    url: '/system/routineInspection/queryExternalProblem',
    method: 'get',
    params: query,
  });
};

/**
 * 整改回复
 */
export const addExternalRecord = (data: RoutineInspectionForm) => {
  return request({
    url: '/system/routineInspection/addExternalRecord',
    method: 'put',
    data: data,
  });
};

/**
 * 详情
 */
export const queryExternalRecordInfo = (id: string | number) => {
  return request({
    url: '/system/routineInspection/queryExternalInfo/' + id,
    method: 'get',
  });
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const queryNumInfo = async (params: any) => {
  const { data } = await request<ApiResult<InitDataForm>>({
    url: '/system/Routine/generalQuery',
    method: 'POST',
    data: params,
  });
  return data;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const querySupervisionInfo = async (params: any) => {
  const { data } = await request<ApiResult<InitDataForm>>({
    url: '/system/Routine/selectGeneralQueryJl',
    method: 'POST',
    data: params,
  });
  return data;
};

// 新增详情---网格作业内容数据
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const addRoutineHomework = (data: any) => {
  return request({
    url: `/system/routineHomework`,
    method: 'POST',
    data: data,
  });
};

// 新增详情---网格作业内容数据
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const updateRoutineHomework = (data: any) => {
  return request({
    url: `/system/routineHomework`,
    method: 'PUT',
    data: data,
  });
};

// 删除详情中---网格作业内容
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const deleteRoutineHomework = (params: any) => {
  return request({
    url: `/system/routineHomework/${params}`,
    method: 'DELETE',
  });
};
