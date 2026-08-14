import { ClientType, type AccountStatus } from '@/enums/auth';
import type { Sex } from '@/enums/person';
import type { UseRequestOptions } from '@/types/vue-request';
import { request } from '@/utils/request';
import { useRequest } from 'vue-request';
import type { ApproveStatusEnum } from '@/enums/userAuditEnum';
import { type IdentityTypeEnum, ProblemType } from '@/enums/global';
import { type Professional } from './IdentityApplication/IdentityApplication';
export interface RegisterParams {
  userName: string;
  idNumber: string;
  sex: Sex;
  password: string;
  phoneNumber: string;
  verificationCode: string;
}

export async function register(params: RegisterParams) {
  const url = '/account/register';

  const { data } = await request<ApiResult<object>>({
    url,
    method: 'post',
    data: params,
    headers: {
      Token: null,
    },
  });

  return data;
}

// 获取个人信息----账号信息
export const getAccountInfo = async (params?: unknown) => {
  const { data } = await request<ApiResult<null>>({
    url: '/account/selectSysAccout',
    method: 'get',
    data: params,
  });
  return data;
};
// 记录喜好
export const recordPageView = async (params?: AccountHabit) => {
  const { data } = await request({
    url: '/account/habit/save',
    method: 'post',
    data: params,
  });
  return data;
};
//获取个人喜好
export const getAccountHabit = async (params?: AccountHabit) => {
  const { data } = await request({
    url: '/account/habit/getHabit',
    method: 'get',
    data: params,
  });
  return data;
};
export function useRegister(params?: UseRequestOptions<typeof register>) {
  const { data, error, loading, runAsync } = useRequest(register, { manual: true, ...params });

  return {
    registerResult: data,
    registerError: error,
    registerLoading: loading,
    register: runAsync,
  };
}

export type LoginParams =
  | {
      loginAccount: string;
      password: string; // 账号密码登录
      clientType: ClientType;
    }
  | {
      loginAccount: string;
      verificationCode: string; // 手机号验证码登录
      clientType: ClientType;
    };

export interface IdentityInfo {
  id: string;
  projectId: string;
  orgId: string;
  createTime: string;
  updateTime: string;
  delFlag: boolean;
  createBy: string;
  updateBy: string;
  accountId: string;
  status: AccountStatus;
  name: string;
  phoneNumber: string;
  idNumber: string;
  type: IdentityTypeEnum;
  userType: string;
  departmentId: string;
  departmentName: string;
  applyType: string;
  postId: string;
  postName: string;
  roleId: string;
  roleName: string;
  approveStatus: ApproveStatusEnum;
  approvePeopleId: string;
  approvePeopleName: string;
  approveDate: string;
  approveInstructions: string;
  leadGroup: string;
  emergencyResponseGroup: string;
  postResponsibilities: string;
  whetherSignLetter: string;
  major?: string;
  signLetterDate: string;
  responsibilityFileUrl: string;
  responsibilityFileName: string;
  orgName?: string;
  orgCode?: string;
  supervisionId?: string;
  projectName?: string;
  code?: string;
  supervisionName?: string;
  identityType?: IdentityTypeEnum;
  profession?: Professional;
  city?: string | null;
  county?: string | null;
}

export interface AccountHabit {
  pageSize?: number;
  [key: string]: unknown;
}

export interface AccountInfo {
  accountHabit?: AccountHabit; //用户习惯
  id: string;
  projectId: string;
  orgId: string;
  createTime: string;
  updateTime: string;
  delFlag: boolean;
  createBy: string;
  updateBy: string;
  loginAccount: string;
  userName: string;
  idNumber: string;
  sex: Sex;
  status: AccountStatus;
  type: IdentityTypeEnum;
  password: string;
  email: string;
  avatar: string;
  phoneNumber: string;
  loginIp: string;
  login_date: string;
  idCardFront: string;
  idCardBack: string;
  isPerfectInfo: boolean;
  backgroundFileId: string | null;
  backgroundRecordNo: string | null;
  sysFiles: bgListVo[];
  accountName: string;
  identityType?: IdentityTypeEnum;
  approvalGuidance?: boolean;
}

export interface bgListVo {
  createBy?: {
    identityId: string;
    name: string;
    userId: string;
  };
  createTime: string;
  delFlag: boolean;
  ext: string;
  fileHash: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  fileUrl: string;
  id: string;
  orgId: string;
  projectId: string;
  storageType: {
    identityId: string;
    name: string;
    userId: string;
  };
  updateBy: {
    identityId: string;
    name: string;
    userId: string;
  };
  updateTime: string;
}

export interface LoginData {
  accessToken: string;
  identityList: IdentityInfo[];
  account: AccountInfo;
}

export async function login(params: LoginParams) {
  const url = '/account/login';

  const { data } = await request<ApiResult<LoginData>>({
    url,
    method: 'post',
    data: params,
    headers: {
      Token: null,
    },
  });

  return data;
}

export function useLogin(params?: UseRequestOptions<typeof login>) {
  const { data, error, loading, runAsync } = useRequest(login, { manual: true, ...params });
  return {
    loginResult: data,
    loginError: error,
    loginLoading: loading,
    login: runAsync,
  };
}

export async function resetPassPerson(params: ResetPassParams) {
  const url = '/account/password/reset';

  const { data } = await request<ApiResult<object>>({
    url,
    method: 'post',
    data: params,
    headers: {
      Token: null,
    },
  });

  return data;
}

export function useResetPassPerson(params?: UseRequestOptions<typeof resetPass>) {
  const { data, error, loading, runAsync } = useRequest(resetPassPerson, { manual: true, ...params });

  return {
    resetPassPersonResult: data,
    resetPassPersonError: error,
    resetPassPersonLoading: loading,
    resetPassPerson: runAsync,
  };
}

export interface ResetPassParams {
  loginAccount: string;
  oldPassword?: string;
  newPassword: string;
  verificationCode: string;
}

export async function resetPass(params: ResetPassParams) {
  const url = '/account/password/reset';

  const { data } = await request<ApiResult<object>>({
    url,
    method: 'post',
    data: params,
    headers: {
      Token: null,
    },
  });

  return data;
}

export function useResetPass(params?: UseRequestOptions<typeof resetPass>) {
  const { data, error, loading, runAsync } = useRequest(resetPass, { manual: true, ...params });

  return {
    resetPassResult: data,
    resetPassError: error,
    resetPassLoading: loading,
    resetPass: runAsync,
  };
}

export interface ResetPhoneParams {
  loginAccount: string;
  verificationCode: string;
}
// 换绑手机号
export async function resetPhone(params: ResetPhoneParams) {
  const url = '/account/change/phoneNumber';
  const { data } = await request<ApiResult<object>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useResetPhone(params?: UseRequestOptions<typeof resetPhone>) {
  const { data, error, loading, runAsync } = useRequest(resetPhone, { manual: true, ...params });

  return {
    resetPhoneResult: data,
    resetPhoneError: error,
    resetPhoneLoading: loading,
    resetPhone: runAsync,
  };
}

export async function loginIdentity(params: { identity: string }) {
  const url = '/account/loginIdentity';

  const { data } = await request<ApiResult<LoginData>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useLoginIdentity(params?: UseRequestOptions<typeof loginIdentity>) {
  const { data, error, loading, runAsync } = useRequest(loginIdentity, { manual: true, ...params });

  return {
    loginIdentityResult: data,
    loginIdentityError: error,
    loginIdentityLoading: loading,
    loginIdentity: runAsync,
  };
}

interface LogoutParams {
  clientType: ClientType;
  /** 有身份时必传，无身份时不传 */
  id?: string;
}

export async function logout(params: LogoutParams) {
  const url = '/account/logout';

  const { data } = await request<ApiResult<null>>({
    url,
    method: 'post',
    data: params,
  });

  return data;
}

export function useLogout(params?: UseRequestOptions<typeof logout>) {
  const { runAsync } = useRequest(logout, { manual: true, ...params });

  return {
    logout: runAsync,
  };
}
// 注销账号参数
export interface DestroyAccountParams {
  accountId: string;
}

// 账号注销api
export async function destroyAccount(params: DestroyAccountParams) {
  const { data } = await request<ApiResult<null>>({
    url: '/account/cancelImmediately',
    method: 'post',
    data: params,
  });
  return data;
}

// 修改头像api
export async function updateAccountAvatarApi(params: object) {
  const { data } = await request<ApiResult<null>>({
    url: '/account/updateAccountAvatar',
    method: 'put',
    data: params,
  });
  return data;
}

export function useDestroyAccount(params?: UseRequestOptions<typeof destroyAccount>) {
  const { runAsync } = useRequest(destroyAccount, { manual: true, ...params });

  return {
    destroyAccount: runAsync,
  };
}

export async function getIdentityList(params: { accountId: string }) {
  const url = '/account/identity/list';

  const { data } = await request<ApiResult<IdentityInfo[]>>({
    url,
    method: 'get',
    params,
  });

  return data;
}

export function useGetIdentityList(params?: UseRequestOptions<typeof getIdentityList>) {
  const { data, error, loading, runAsync } = useRequest(getIdentityList, { manual: true, ...params });

  return {
    getIdentityListResult: data,
    getIdentityListError: error,
    getIdentityListLoading: loading,
    getIdentityList: runAsync,
  };
}

export interface FeedbackVo {
  createBy?: {
    identityId: string;
    name: string;
    userId: string;
  };
  questionType?: keyof typeof ProblemType; // 问题类型
  issueDesc?: string; // 问题描述
  fileId?: string[]; // 文件id fileId;
  projectName?: string; // 项目名称
  bidSection?: string; // 标段号
  startDate?: string; // 开始时间
  endDate?: string; // 结束时间
  phoneNumber?: string; // 联系方式
  sort?: string; // 排序方式 （升序、DESC（降序）
  pageNumber?: number; // 页码
  pageSize?: number; // 每页条数
  createTime?: string | string[]; // 创建时间
  recordId?: string;
  id?: string; // 主键id
  keyword?: string; // 关键字
}

export interface FeedbackDetailVo {
  createBy?: {
    identityId: string;
    name: string;
    userId: string;
  };
  identityId?: string;
  name?: string;
  userId?: string;
  createTime?: string;
  files?: UploadList[];
  id?: string;
  issueDesc?: string;
  orgName?: string;
  phoneNumber?: string;
  projectName?: string;
  questionType?: keyof typeof ProblemType;
  recordId?: string;
  updateBy?: {
    identityId: string;
    name: string;
    userId: string;
  };
  updateTime?: string;
}

//查询问题反馈列表
export const getFeedbackList = async (params?: Record<string, FormValueType>) => {
  const { data } = await request<ApiResult<FeedbackVo, 'rows'>>({
    url: '/system/feedBack/page',
    method: 'post',
    data: params,
  });
  return data;
};

export interface FeedbackParams {
  issueDesc: string;
  questionType: string;
  fileId: string[];
  accountId: string;
}
//新增问题反馈
export const addFeedback = async (params: FeedbackParams) => {
  const { data } = await request<ApiResult<null>>({
    url: '/system/feedBack',
    method: 'post',
    data: params,
  });
  return data;
};

//删除问题反馈
export const delFeedback = async (ids?: Array<string | undefined>) => {
  const { data } = await request<ApiResult<null>>({
    url: `/system/feedBack/delete/batch`,
    method: 'post',
    data: ids,
  });
  return data;
};

//问题反馈详情
export const getFeedbackDetail = async (feedBackId: string | number) => {
  const { data } = await request<ApiResult<FeedbackDetailVo>>({
    url: `/system/feedBack/${feedBackId}`,
    method: 'get',
  });
  return data;
};

export interface UpdateBgListParams {
  fileIds: string[];
  backgroundRecordNo: string;
  backgroundFileId: string | null;
  accountIds: string[];
}

export const updateBgList = async (params: UpdateBgListParams) => {
  const { data } = await request<ApiResult<null>>({
    url: '/account/operate',
    method: 'put',
    data: params,
  });
  return data;
};
