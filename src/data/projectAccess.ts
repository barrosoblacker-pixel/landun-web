import type { HistoryApplicationStatus } from '@/enums/userAuditEnum';
import { request } from '@/utils/request';
export interface ProjectApplicationVo {
  id?: string;
  name?: string; // 项目名称
  provincial?: string; // 省
  city?: string; // 市
  county?: string; // 区/县
  supervisionId?: string;
  type?: string;
  regulatoryUnit?: string;
  projectApplication?: boolean;
}

export interface BidSectionApplicationVo {
  projectId?: string; //项目id
  logoFileId?: UploadList[]; //logo图片id
  name?: string; //名称
  code?: string; //标段号
  type?: string; //类型
  childOrgIds?: string[]; //下属机构id
}

export interface HistoryApplicationVo {
  childOrgList?: string[];
  createTime?: string;
  id?: string;
  industrySupervise?: string;
  orgCode?: string;
  orgLogo?: UploadList;
  orgName?: string;
  orgType?: string;
  position?: string;
  projectName?: string;
  projectSupervise?: string;
  projectType?: string;
  status?: keyof typeof HistoryApplicationStatus;
  type?: string;
  createBy?: {
    identityId: string;
    name: string;
    userId: string;
  };
}

export interface HistoryApplyDetailVo {
  createTime?: string;
  id?: string;
  industrySupervise?: string;
  position?: string;
  projectName?: string;
  projectSupervise?: string;
  projectType?: string;
  remark?: string;
  status?: keyof typeof HistoryApplicationStatus;
  updateBy?: { identityId: string; name: string; userId: string };
  updateTime?: string;
  createBy?: { identityId: string; name: string; userId: string };
  childOrgList?: string[];
  code?: string;
  orgLogo?: UploadList;
  name?: string;
  projectId?: string;
  type?: string;
}

// 行政区划信息管理
export interface RegionVo {
  id: string; // 主键
  name?: string; // 地区名称
  parentId?: string; // 上级ID
  type: string; //类型（0国家 1省直辖市 2市 3区/县）
  children?: RegionVo[]; // 子级列表
}

interface queryListParams {
  likeName?: string; // 行业监管名称/监管项目名称
  provincial?: string; // 省份
  city?: string; // 城市
  county?: string; // 区/县
  type?: 'INDUSTRY_SUPERVISION'; // 类型（枚举值类型--> @/enums/global.ts）
  sortType?: string;
  isSubset?: boolean; // 是否查询子集
}

interface applyBidSectionParams {
  projectId?: string; //项目id
  logoFileId?: string; //logo图片id
  name?: string; //名称
  code?: string; //标段号
  type?: string; //类型
  childOrgIds?: string[];
  orgApplication?: boolean;
}

export interface supervisionVo {
  city: string;
  cityName: string;
  count: number;
  county: string;
  countyName: string;
  createBy: string;
  createTime: string;
  delFlag: boolean;
  id: string;
  name: string;
  provincial: string;
  provincialName: string;
  type: string;
  updateBy: string;
  updateTime: string;
}

export interface projectListVo {
  id: string; //主键id
  name: string; //名称
  type: string; //类型 1：新建高速公路 2：改扩建高速公路...
  regulatoryUnitId: string; //项目监管单位id
  approvalDate: string; //项目批文日期
  constructLicenseDate: string; //施工许可证号日期
  constructDesignApprovalDate: string; //施工图批复日期
  intro: string; //简介
  manageGoal: string; //安全管理目标
  staffNorm: string; //安全生产管理人员配备标准
  remark: string; //备注
  stop: boolean; //停工,true 是，false 否
  delFlag: boolean; //删除标识,true 删除，false 没有删除
  createTime: string; //创建时间
  updateTime: string; //更新时间
  createBy: string; //创建人信息
  updateBy: string; //更新人信息
  fileList: string; //项目文件信息
}

export interface supervisionsBidVo {
  projectName: string; //项目名称
  roleId: string; //标段类型对应的内置角色成员信息
  id: string; //主键id
  name: string; //名称
  code: string; //标段号
  logo: string; //logo图片档案编号
  type: string; //类型
  lng: number; //坐标经度
  lat: number; //坐标纬度
  location: string; //定位地点
  price: number; //合同价（万元）
  cost: number; //安全生产费用（万元）
  mileageSegment: string; //里程段
  mileage: number; //里程（公里）
  startDate: string; //开工日期
  endDate: string; //交工日期
  signDate: string; //合同签订日期
  projectGeneralize: string; //工程概况
  climate: string; //气候条件
  hydrological: string; //水文条件
  topography: string; //地形地貌
  remark: string; //备注
  delFlag: boolean; //删除标识,true 删除，false 没有删除
}

// 获取审核记录列表
export async function applicationProject(params?: ProjectApplicationVo) {
  const { data } = await request<ApiResult<unknown>>({
    url: '',
    method: 'post',
    data: params,
  });
  return data;
}

export async function applicationBidSection(params?: BidSectionApplicationVo) {
  const { data } = await request<ApiResult<unknown>>({
    url: '',
    method: 'post',
    data: params,
  });
  return data;
}

export async function getApplicationList() {
  const { data } = await request<ApiResult<unknown>>({
    url: '',
    method: 'get',
  });
  return data;
}

// 查询行政区域信息管理树结构
export async function getDistrictTree() {
  const { data } = await request<ApiResult<RegionVo[]>>({
    url: '/administrativeRegion/queryRegionTree',
    method: 'get',
  });
  return data;
}

// 查询监管单位集合
export async function getSupervisionList(params: queryListParams) {
  const { data } = await request<ApiResult<supervisionVo[]>>({
    url: '/supervision/queryList',
    method: 'post',
    data: params,
  });
  return data;
}

// 提交项目申请
export async function submitProjectApply(params: ProjectApplicationVo) {
  const { data } = await request<ApiResult<null>>({
    url: '/project/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 项目列表查询
export async function getProjectList() {
  const { data } = await request<ApiResult<projectListVo[]>>({
    url: '/project/queryList',
    method: 'post',
    data: {},
  });
  return data;
}

// 监理的施工标段列表查询
export async function getSupervisionBidList(params: { projectId: string; type: string }) {
  const { data } = await request<ApiResult<supervisionsBidVo[]>>({
    url: '/org/queryList',
    method: 'post',
    data: params,
  });
  return data;
}

// 提交标段申请
export async function submitBidSectionApply(params: applyBidSectionParams) {
  const { data } = await request<ApiResult<null>>({
    url: '/org/add',
    method: 'post',
    data: params,
  });
  return data;
}

// 获取是否有审核中记录
export async function getApplicationStatus(status: string) {
  const { data } = await request<ApiResult<number>>({
    url: `/projectLog/allHistoryCount`,
    method: 'post',
    data: { status: status },
  });
  return data;
}

// 项目接入--申请历史list
export async function getProjectHistoryList(params: PageQuery) {
  const { data } = await request<ApiResult<HistoryApplicationVo[]>>({
    url: '/projectLog/allHistory',
    method: 'get',
    params,
  });
  return data;
}

// 项目接入--申请历史详情--项目
export async function getProjectHistoryDetail(params: { id: string }) {
  const { data } = await request<ApiResult<HistoryApplicationVo>>({
    url: '/projectLog/info',
    method: 'get',
    params,
  });
  return data;
}

// 项目接入--申请历史详情--标段
export async function getBidHistoryDetail(params: { id: string }) {
  const { data } = await request<ApiResult<HistoryApplicationVo>>({
    url: '/orgLog/info',
    method: 'get',
    params,
  });
  return data;
}

// 项目接入--申请历史删除--项目
export async function delProjectHistoryDetail(params: { id: string }) {
  const { data } = await request<ApiResult<null>>({
    url: '/projectLog/delete',
    method: 'delete',
    params,
  });
  return data;
}

// 项目接入--申请历史删除--标段
export async function delBidHistoryDetail(params: { id: string }) {
  const { data } = await request<ApiResult<null>>({
    url: '/orgLog/delete',
    method: 'delete',
    params,
  });
  return data;
}

// 获取项目和标段树
export async function getProjectTree(params: { supervisionId: string }) {
  const { data } = await request({
    url: '/project/queryList/tree',
    method: 'post',
    data: params,
  });
  return data;
}
