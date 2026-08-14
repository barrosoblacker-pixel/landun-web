//账号-type
export interface AccountType {
  accountId?: string;
  id?: string;
  accountName?: string;
  loginAccount?: string;
  accountStatus?: string;
  sex?: string;
  rgTime?: string | string[];
  identitys?: string;
  specialized?: string;
  phoneNumber?: string;
  idNumber?: string;
  userName?: string;
  dateStr?: string;
}
// 账号统计
export interface AccountStaticsType {
  adminCount?: number; //管理员账号
  activeCount?: number; //活跃账号
  todayActiveCount?: number; //今日活跃账号
  noLoginCount?: number; //七近日未登录账号
  cancelCount?: number; //已注销账号
}
// 账号管理筛选
export interface AccountSearchType {
  keyWord?: string;
  userName?: string;
  loginAccount?: string;
  statusList?: string[];
  rgTime?: string;
  identityList?: string[];
  startDate?: string;
  endDate?: string;
  dateStr?: string;
}
// 账号身份信息
export interface IdentityInfoType {
  id?: string;
  status?: string;
  type?: string;
  projectName?: string;
  sectionName?: string;
  companyName?: string;
  departmentName?: string;
  postName?: string;
  authenticationTime?: string;
  allocationPermissions?: string;
  approveDate?: string;
  checked?: boolean;
}
export interface PhoneType {
  phoneNumber?: string | number;
  createTime?: string;
}
// 账号详情
export interface AccountDetailType extends IdentityInfoType {
  phoneHistory?: PhoneType[];
  identityCards?: IdentityInfoType[];
}
// 登录日志
export interface LoginLogType {
  id?: string;
  userId?: string;
  keyWord?: string;
  operTime?: string | string[];
  loginAccount?: string;
  operIp?: string;
  operLocation?: string;
  startDate?: string;
  endDate?: string;
  os?: string;
  browser?: string;
  operateTypeList?: string[];
  dateStr?: string;
  businessType?: string;
}
// 操作日志
export interface ActionLogType {
  keyWord?: string;
  date?: string | string[];
  sectionName?: string;
  projectName?: string;
  loginAccount?: string;
  actionContent?: string;
  dateStr?: string;
  startDate?: string;
  endDate?: string;
}
// 账号冻结
export interface FreezeType {
  freezeType?: string;
  freezeTime?: string;
  freezeReason?: string;
  accountStr?: string;
  accountIds?: (string | undefined)[];
  operateFlag?: string; //操作标识
}
export interface loginCountType {
  loginCount: number;
  loginDate: string;
}
// 账号个人统计
export interface PersonalStaticsType {
  loginAbnormalCount?: number; //异常登录
  projectCount?: number; //参与项目
  identityCount?: number; //历史认证身份
  thirtyDayLoginCount?: loginCountType[]; //近30日登录次数
}
// 身份证号验证码信息
export interface IdNumberCodeMsgType {
  idNumber: string;
  enableFlag: number;
}
