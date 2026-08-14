import { request } from '@/utils/request';

export interface PeopleItem {
  time: string;
  name: string;
  opt: string;
}

export interface PeopleDateGroup {
  date: string;
  items: PeopleItem[];
}

export interface PeopleTrendData {
  list: PeopleDateGroup[];
}

// 获取人员动态
export const getPeopleTrends = async (params?: { year?: string | number; date?: string }) => {
  const { data } = await request<ApiResult<PeopleTrendData>>({
    url: `/workbench/getPeopleTrends`,
    method: 'post',
    data: params || {},
  });
  return data;
};

export const getMeetingSchedule = async (params?: { orgId?: string; createDate?: string | number; startTime?: string; endTime: string }) => {
  const { data } = await request<ApiResult>({
    url: `/meeting/workbench/queryPage`,
    method: 'post',
    data: params || {},
  });
  return data;
};

// 参见三方工作台--待办事项
export async function getToDoList(params?: null) {
  const { data } = await request<ApiResult<null>>({
    url: 'processManagement/getProcessGztFlowVo',
    method: 'POST',
    data: params,
  });
  return data;
}
