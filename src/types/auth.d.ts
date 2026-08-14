export interface LoginForm {
  password: string;
  tenantId: string;
  username: string;
  rememberMe: boolean;
  code: string;
  uuid: string;
  phoneNumber?: string;
  smsCode: string;
  grantType: string;
}

declare interface IdentityListItem {
  approveDate: string;
  approveInstructions: null;
  approvePeopleId: number;
  approvePeopleName: string;
  approveStatus: string;
  bidSectionType: string;
  createBy: string;
  createDept: number;
  createTime: string;
  delFlag: string;
  departmentId: string;
  departmentName: string;
  deptId: string;
  deptName: string;
  emergencyResponseGroup: null;
  id: string;
  idNumber: string;
  isPerfectInfo: string;
  jobTitle: null;
  leadGroup: null;
  nickName: string;
  phoneNumber: string;
  postId: string;
  postName: string;
  postResponsibilities: null;
  regIstDate: string;
  remark: null;
  roleId: string;
  roleName: string;
  sectionDeptName: string;
  sectionId: string;
  sectionName: string;
  sex: string;
  signLetterDate: null;
  signature: null;
  status: string;
  submitApproveDate: string;
  tenantId: string;
  type: number;
  updateBy: string;
  updateTime: string;
  userId: string;
  whetherSignLetter: string;
}

declare interface RegisterForm {
  tenantId: string;
  phoneNumber: string;
  smsCode: string;
  password: string;
  confirmPassword: string;
  code: string;
  uuid: string;
  userType: 'sys_user';
  confirmType: string;
  name: string;
  sex: string;
  idNumber: null;
}
