export let TABS = [
  {
    label: '部门职责',
    value: 1,
    permission: 'DepartmentResponsibility_show',
  },
  {
    label: '岗位责任制',
    value: 2,
    permission: 'postResponsibilityShow',
  },
  {
    label: '工种责任制',
    value: 3,
    permission: 'workResponsibility_Show',
  },
  {
    label: '管理人员花名册',
    value: 4,
    permission: 'managerUserTab_Show',
  },
  {
    label: '责任考核',
    value: 5,
    permission: 'dutyCheckTab_Show',
  },
  {
    label: '持证管理',
    value: 6,
    permission: 'CertificateManage_show',
  },
  {
    label: '人员变更',
    value: 7,
    permission: 'PersonnelChanges_Show',
  },
];
export function getCurTabs(permissions) {
  let res = TABS.filter((item) => permissions.includes(item.permission));
  return res;
}
export let SORT = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
export let SIGN_STATUS = [
  {
    label: '签订中',
    value: 'SIGNING',
    elTagType: 'warning',
    elTagClass: 'warning',
  },
  {
    label: '已签',
    value: 'SIGNED',
    elTagType: 'success',
    elTagClass: 'success',
  },
  {
    label: '未签',
    value: 'NO_SIGN',
    elTagType: 'waiting',
    elTagClass: 'waiting',
  },
];
export let SIGN_STATUS_MAP = {
  SIGNING: {
    label: '签订中',
    color: '',
  },
  SIGNED: {
    label: '已签',
    color: '',
  },
  NO_SIGN: {
    label: '未签',
    color: '',
  },
};
export let POLITICAL_STATUS_MAP = {
    '0': '党员',
    '1': '群众',
    '2': '团员',
};
export let POLITICAL_STATUS = [
  {
    label: '党员',
    value: '0',
  },
  {
    label: '群众',
    value: '1',
  },
  {
    label: '团员',
    value: '2',
  },
];
export let FREQUENCY_CYCLE_MAP = {
  '0': '月度',
  '1': '季度',
  '2': '半年度',
  '3': '年度',
}
export let FREQUENCY_CYCLE = [
  {
    label: '月度',
    value: '0',
  },
  {
    label: '季度',
    value: '1',
  },
  {
    label: '半年度',
    value: '2',
  },
  {
    label: '年度',
    value: '3',
  },
]
