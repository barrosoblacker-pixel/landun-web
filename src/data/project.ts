import type { UseRequestOptions } from '@/types/vue-request';
import { request } from '@/utils/request';
import { useRequest } from 'vue-request';

export interface AddProjectParams {
  regulatoryUnit?: string;
  name: string;
  supervisionId?: string;
  type?: string;
  projectApplication?: boolean;
  sort: number;
}

export async function addProject(params: AddProjectParams) {
  const url = '/project/add';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useAddProject(params?: UseRequestOptions<typeof addProject>) {
  const { data, error, loading, runAsync } = useRequest(addProject, {
    manual: true,
    ...params,
  });

  return {
    addProjectResult: data,
    addProjectError: error,
    addProjectLoading: loading,
    addProject: runAsync,
  };
}

export interface UpdateProjectParams {
  id?: string;
  regulatoryUnit?: string;
  name?: string;
  supervisionId?: string;
  type?: string;
  approvalDate?: string;
  constructLicenseDate?: string;
  constructDesignApprovalDate?: string;
  intro?: string;
  manageGoal?: string;
  staffNorm?: string;
  remark?: string;
  attachments?: {
    EFFECT_PIC: string[];
    APPROVAL_FILE: string[];
  };
}

export async function updateProject(params: UpdateProjectParams) {
  const url = '/project/update';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useUpdateProject(params?: UseRequestOptions<typeof updateProject>) {
  const { data, error, loading, runAsync } = useRequest(updateProject, {
    manual: true,
    ...params,
  });

  return {
    updateProjectResult: data,
    updateProjectError: error,
    updateProjectLoading: loading,
    updateProject: runAsync,
  };
}

export interface GetProjectListParams {
  name?: string;
  supervisionName?: string;
  regulatoryUnitName?: string;
  supervisionId?: string;
  type?: string;
  regulatoryUnitId?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  type: string;
  regulatoryUnitId: string;
  regulatoryUnit: string;
  approvalDate: string;
  constructLicenseDate: string;
  constructDesignApprovalDate: string;
  intro: string;
  manageGoal: string;
  staffNorm: string;
  remark: string;
  stop: boolean;
  delFlag: boolean;
  createTime: string;
  updateTime: string;
  createBy: string;
  updateBy: string;
  fileList: [];
  sort: number;
}

export async function getProjectList(params: GetProjectListParams) {
  const url = '/project/queryList';

  const { data } = await request<ApiResult<ProjectItem[]>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useGetProjectList(params?: UseRequestOptions<typeof getProjectList>) {
  const { data, error, loading, runAsync, refreshAsync } = useRequest(getProjectList, {
    manual: true,
    ...params,
  });

  return {
    getProjectListResult: data,
    getProjectListError: error,
    getProjectListLoading: loading,
    getProjectList: runAsync,
    refreshProjectList: refreshAsync,
  };
}

export async function getProjectDetail(params: { id: string }) {
  const url = '/project/getDetail';

  const { data } = await request<ApiResult<ProjectItem>>({
    url,
    method: 'get',
    params,
  });

  return data;
}

export function useGetProjectDetail(params?: UseRequestOptions<typeof getProjectDetail>) {
  const { data, error, loading, runAsync } = useRequest(getProjectDetail, {
    manual: true,
    ...params,
  });

  return {
    getProjectDetailResult: data,
    getProjectDetailError: error,
    getProjectDetailLoading: loading,
    getProjectDetail: runAsync,
  };
}

export async function deleteProject(params: { id: string }) {
  const url = '/project/delete';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'get',
    params,
  });

  return data;
}

export function useDeleteProject(params?: UseRequestOptions<typeof deleteProject>) {
  const { data, error, loading, runAsync } = useRequest(deleteProject, {
    manual: true,
    ...params,
  });

  return {
    deleteProjectResult: data,
    deleteProjectError: error,
    deleteProjectLoading: loading,
    deleteProject: runAsync,
  };
}
