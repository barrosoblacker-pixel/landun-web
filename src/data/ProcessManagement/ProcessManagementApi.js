import { request } from '@/utils/request';

/**
 * 获取应用范围
 */
export const getApplicationListByRole = async () => {
  const { data } = await request({
    url: '/processManagement/processModePermission',
    method: 'get',
  });
  return data;
};

/**
 * 查询应用范围下审批流程列表
 * @param query
 * @returns {*}
 */

export const listApprovalManagement = async (query) => {
  const { data } = await request({
    url: '/processManagement/processManagementList',
    method: 'post',
    data: query,
  });
  return data;
};
// 审批流程添加
export const processAdd = async (params) => {
  const { data } = await request({
    url: '/processManagement/processManagementAdd',
    method: 'post',
    data: params,
  });
  return data;
};
// 审批流程修改
export const processPut = async (params) => {
  const { data } = await request({
    url: '/processManagement/processManagementUpdate',
    method: 'put',
    data: params,
  });
  return data;
};

// 审批流程详情
export const getProcessDetailApi = async (id) => {
  const { data } = await request({
    url: '/processManagement/processManagementDetails/' + id,
    method: 'get',
  });
  return data;
};

// 审批流程删除
export const processDel = async (id) => {
  const { data } = await request({
    url: '/processManagement/processManagementDelete/' + id,
    method: 'delete',
  });
  return data;
};

// 流程配置保存
export const examineSave = async (params) => {
  const { data } = await request({
    url: '/processManagement/processExamine',
    method: 'post',
    data: params,
  });
  return data;
};

// 修改流程配置
export const examinePut = async (params) => {
  const { data } = await request({
    url: '/processManagement/processManagementUpdate',
    method: 'put',
    data: params,
  });
  return data;
};

// 修改流程配置
export const examineDetail = async (id) => {
  const { data } = await request({
    url: '/processManagement/getApprovalManagementList/' + id,
    method: 'get',
  });
  return data;
};

// 获取施工对应的监理单位
export const getParentOrgList = async (params) => {
  const { data } = await request({
    url: '/org/queryParentList',
    method: 'get',
    params,
  });
  return data;
};

// 获取施工对应的建设单位
export async function getBuildOrgListApi(params) {
  const { data } = await request({
    url: '/org/queryList',
    method: 'post',
    data: params,
  });
  return data;
}

// 选择角色
export const getAuditRoleList = async (query) => {
  const { data } = await request({
    url: '/processManagement/processManagementRoleVo',
    method: 'post',
    data: query,
  });
  return data;
};
// 选择岗位
export const getSysPostList = async (query) => {
  const { data } = await request({
    url: '/processManagement/processManagementPostVo',
    method: 'post',
    data: query,
  });
  return data;
};
// 选择部门
export const getDeptList = async (query) => {
  const { data } = await request({
    url: '/processManagement/processManagementDepartmentVo',
    method: 'post',
    data: query,
  });
  return data;
};

// 监理为2，施工为3
export const getProjectGeneral = async (type, deptId, query) => {
  const { data } = await request({
    url: '/system/approvalManagement/projectgeneral/' + type + '/' + deptId,
    method: 'get',
    params: query,
  });
  return data;
};

// 查询施工人员列表
export const queryConstructionPeople = async (params) => {
  const { data } = await request({
    url: '/system/approvalManagement/getsysUserAuditsg',
    method: 'get',
    params: params,
  });
  return data;
};

// 查询施工作业人员列表
export const queryConstructionWorkPeople = async (params) => {
  const { data } = await request({
    url: '/system/approvalManagement/getsysUserAuditzy',
    method: 'get',
    params: params,
  });
  return data;
};

// 查询监理人员列表
export const querySupervisorPeople = async (params) => {
  const { data } = await request({
    url: '/system/approvalManagement//getsysUserAuditjl',
    method: 'get',
    params: params,
  });
  return data;
};

// 查询建设人员列表
export const queryBuildPeople = async (params) => {
  const { data } = await request({
    url: '/system/approvalManagement/getsysUserAuditjs',
    method: 'get',
    params: params,
  });
  return data;
};
// 建设单位
export const getSysPeopleList = async (deptId, query) => {
  const { data } = await request({
    url: '/system/approvalManagement/getSysPeopleVo/' + deptId,
    method: 'get',
    params: query,
  });
  return data;
};
// 监理审批
export const getSysBidSection = async (deptId, query) => {
  const { data } = await request({
    url: '/system/approvalManagement/getsysBidSection/' + deptId,
    method: 'get',
    params: query,
  });
  return data;
};
// 监理审批
export const getListPreparationPlanVo = async (query) => {
  const { data } = await request({
    url: '/system/approvalManagement/listPreparationPlanVo',
    method: 'get',
    params: query,
  });
  return data;
};

/**
 * 查询应用范围详细
 * @param id
 */
export const getApprovalManagement = async (id) => {
  const { data } = await request({
    url: '/system/approvalManagement/' + id,
    method: 'get',
  });
  return data;
};

/**
 * 查询修改记录
 * @param id
 */
export const getProcessJsonLogs = async (id) => {
  const { data } = await request({
    url: `/processManagement/processJsonLogs/${id}`,
    method: 'get',
  });
  return data;
};

/**
 * 删除审批记录
 * @param id
 */
export const delApprovalManagement = async (id) => {
  const { data } = await request({
    url: '/system/approvalManagement/' + id,
    method: 'delete',
  });
  return data;
};

/**
 * 修改审批启用状态
 * @param id
 */
export const updateApproverStatus = async (params) => {
  const { data } = await request({
    url: '/system/approvalManagement',
    method: 'PUT',
    data: params,
  });
  return data;
};

/**
 * 删除审批记录
 * @param id
 */
export const delApprovalList = async (id) => {
  const { data } = await request({
    url: '/processManagement/deleteProcessAuditFlow/' + id,
    method: 'delete',
  });
  return data;
};

/**
 * 批量审核
 * @param id
 */
export const auditGroup = async (ids) => {
  const { data } = await request({
    url: `/system/processAuditflowdetail/updateListUser/${ids}`,
    method: 'post',
  });
  return data;
};

/**
 *审批移交
 * @param
 */
export const putUserAReplace = async (replaceUserAId, beEmplacedUserAId) => {
  const { data } = await request({
    url: `/processManagement/revokeAuditFlow/${beEmplacedUserAId}/${replaceUserAId}`,
    method: 'get',
  });
  return data;
};

// 获取类型审核详情数据
export async function queryAuditDetailType(params) {
  const { data } = await request({
    url: `/processManagement/userListAuditFlowVo`,
    method: 'post',
    data: params,
  });
  return data;
}

// 获取待审核详情数据
export async function queryAuditRevoke(ids) {
  const { data } = await request({
    url: `/system/processAuditflowdetail/deleUserIdAuditFlowVo/${ids}`,
    method: 'get',
  });
  return data;
}
/**
 * 查询附件列表
 * @param query
 * @returns {*}
 */

export const getFileList = async (id) => {
  const { data } = await request({
    url: `/system/SysFileController/file/queryFiles/${id}`,
    method: 'get',
  });
  return data;
};

export const spcQueryList = async (params) => {
  const { data } = await request({
    url: '/system/spc/queryList',
    method: 'post',
    data: params,
  });
  return data;
};

/**
 * 查询开工核查列表
 */
export const getStartWorkCheckChange = async (query) => {
  const { data } = await request({
    url: '/system/startWorkCheck ',
    method: 'put',
    data: query,
  });
  return data;
};

// 获取人员下拉框数据
export const getPeople = async (params) => {
  const { data } = await request({
    url: '/system/emergencyResourcesPersonnel/selectUserList',
    method: 'post',
    data: params,
  });
  return data;
};

// 校验审批权限
export const validateApproval = async (id) => {
  const { data } = await request({
    url: `/processManagement/processManagementVoList/${id}`,
    method: 'get',
  });
  return data;
};

// 发起审批
export const submitApproval = async (params) => {
  const { data } = await request({
    url: `/processManagement/saveManagement`,
    method: 'post',
    data: params,
  });
  return data;
};

// 撤销审批
export const revokeApproval = async (params) => {
  const { data } = await request({
    url: `/processManagement/revokeAuditFlow`,
    method: 'post',
    data: params,
  });
  return data;
};

export const revokeApprovalMultiple = async (params) => {
  const { data } = await request({
    url: `/processManagement/revokeAuditFlowMultiple`,
    method: 'post',
    data: params,
  });
  return data;
};

// 获取审核详情
export const getApprovalInfo = async (id) => {
  const { data } = await request({
    url: `/processManagement/queryProcessAuditFlowById/${id}`,
    method: 'get',
  });
  return data;
};

// 审核结果提交
export const submitApprovalResult = async (params) => {
  const { data } = await request({
    url: `/processManagement/updateDetail`,
    method: 'post',
    data: params,
  });
  return data;
};

// 工作台审核结果提交
export const workSubmitApprovalResult = async (params) => {
  const { data } = await request({
    url: `/processManagement/identityAuditFlowVo/batchReview`,
    method: 'post',
    data: params,
  });
  return data;
};

/**
 * 查询部门/岗位下人员列表
 * @param query
 * @returns {*}
 */

export const getUserListByPostOrDepartment = async (type, orgId, postOrDepartment) => {
  const { data } = await request({
    url: `/processManagement/revokeAuditFlow/postOrDepartmentList/${type}/${orgId}/${postOrDepartment}`,
    method: 'get',
  });
  return data;
};

// 审批数据量
export const getIdentityAuditFlowVo = async (type) => {
  const { data } = await request({
    url: `/processManagement/identityAuditFlowVo/${type}`,
    method: 'get',
  });
  return data;
};

// 审批管理列表(不分页) 下拉选择模板
export const getNoPageList = async (query) => {
  const { data } = await request({
    url: '/processManagement/noPageList',
    method: 'post',
    data: query,
  });
  return data;
};

// 气泡提示 - 确定
export const processManagementApprovalGuidance = async () => {
  const { data } = await request({
    url: `/processManagement/approvalGuidance`,
    method: 'get',
  });
  return data;
};
